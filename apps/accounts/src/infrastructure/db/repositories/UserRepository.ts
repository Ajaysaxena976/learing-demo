import { BaseRepository } from './BaseRepository';
import { OutboxRepository } from './OutboxRepository';
import { KycStatus, DifficultyPreference } from '../prisma/generated';
import { User } from '../../../domain/entities/User';

export class UserRepository extends BaseRepository {
    constructor(private readonly outboxRepository: OutboxRepository) {
        super();
    }

    async findById(id: string): Promise<any | null> {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                studentProfile: true, // Complete Student Profile
                wallet: true,         // Financial data (if enabled)
                subscription: true    // Subscription/Payment logic
            }
        });
    }

    async findByEmail(email: string): Promise<any | null> {
        return this.prisma.user.findUnique({
            where: { email },
            include: {
                studentProfile: true,
                wallet: true,
                subscription: true
            }
        });
    }

    async findByWalletAddress(walletAddress: string): Promise<any | null> {
        const wallet = await this.prisma.userWallet.findFirst({
            where: { walletAddress },
            include: {
                user: {
                    include: {
                        studentProfile: true,
                        wallet: true,
                        subscription: true
                    }
                }
            }
        });
        return wallet ? wallet.user : null;
    }

    async findByKey(key: string): Promise<any | null> {
        return this.prisma.user.findUnique({
            where: { id: key },
            include: {
                studentProfile: true,
                wallet: true,
                subscription: true
            }
        });
    }

    async save(domainEntity: any): Promise<void> {
        const id = domainEntity.id?.value || domainEntity.id || domainEntity.key;

        await this.executeInTransaction(async (tx) => {
            // 1. Persist Domain State (User Table)
            // Note: This only saves User table fields. 
            // If domainEntity has profile fields, they should be handled separately or here if we expand logic.
            // For now assuming 'save' is mostly for creation/auth updates.
            await tx.user.upsert({
                where: { id },
                update: this.mapToDb(domainEntity),
                create: { id, ...this.mapToDb(domainEntity) }
            });

            // 2. Persist Outbox Event
            await this.outboxRepository.save({
                aggregateType: 'User',
                aggregateId: id,
                eventType: 'UserRegistered',
                payload: this.mapToEvent(domainEntity)
            }, tx);
        });
    }

    async update(userId: string, data: Partial<{
        // User Table Fields
        name: string;
        kycStatus: KycStatus | string;

        // Student Profile Fields
        studentImgUrl: string;
        firstName: string;
        lastName: string;
        email: string;
        countryCode: string;
        mobileNumber: string;
        address: string;
        areaAddress: string;
        accessGeoLocation: boolean;
        latitude: number;
        longitude: number;

        // Localization
        timeZone: string;
        languages: string[];

        // Education
        lastEducation: string;
        schoolOrCollegeName: string;
        boardOrUniversityName: string;

        // Learning Preferences
        learningGoals: string[];
        preferredLearningMode: string[];
        learningPace: string[];
        difficultyPreference: DifficultyPreference;
        skills: string[];

        // Common/Legacy
        preferences: any;

        // Expanded Fields (Objects)
        gamification: any;
        wallet: any;
        subscription: any;
        account: any;
    }>): Promise<void> {

        // Split data into table-specific parts
        const {
            // Profile specific
            studentImgUrl, firstName, lastName, email,
            countryCode, mobileNumber, address, areaAddress, accessGeoLocation, latitude, longitude,
            timeZone, languages,
            lastEducation, schoolOrCollegeName, boardOrUniversityName,
            learningGoals, preferredLearningMode, learningPace, difficultyPreference, skills,
            preferences,
            gamification, // Goes to profile

            // Other models
            wallet,
            subscription,
            account,

            // User specific
            ...userData // Remainder goes to User (name, kycStatus)
        } = data;

        const studentProfileData: any = {};
        if (studentImgUrl !== undefined) studentProfileData.studentImgUrl = studentImgUrl;
        if (firstName !== undefined) studentProfileData.firstName = firstName;
        if (lastName !== undefined) studentProfileData.lastName = lastName;
        if (email !== undefined) studentProfileData.email = email;
        if (countryCode !== undefined) studentProfileData.countryCode = countryCode;
        if (mobileNumber !== undefined) studentProfileData.mobileNumber = mobileNumber;
        if (address !== undefined) studentProfileData.address = address;
        if (areaAddress !== undefined) studentProfileData.areaAddress = areaAddress;
        if (accessGeoLocation !== undefined) studentProfileData.accessGeoLocation = accessGeoLocation;
        if (latitude !== undefined) studentProfileData.latitude = latitude;
        if (longitude !== undefined) studentProfileData.longitude = longitude;

        if (timeZone !== undefined) studentProfileData.timeZone = timeZone;
        if (languages !== undefined) studentProfileData.languages = languages;

        if (lastEducation !== undefined) studentProfileData.lastEducation = lastEducation;
        if (schoolOrCollegeName !== undefined) studentProfileData.schoolOrCollegeName = schoolOrCollegeName;
        if (boardOrUniversityName !== undefined) studentProfileData.boardOrUniversityName = boardOrUniversityName;

        if (learningGoals !== undefined) studentProfileData.learningGoals = learningGoals;
        if (preferredLearningMode !== undefined) studentProfileData.preferredLearningMode = preferredLearningMode;
        if (learningPace !== undefined) studentProfileData.learningPace = learningPace;
        if (difficultyPreference !== undefined) studentProfileData.difficultyPreference = difficultyPreference;
        if (skills !== undefined) studentProfileData.skills = skills;

        if (preferences !== undefined) studentProfileData.preferences = preferences;



        // Gamification (Merge into profile columns if they exist, or JSON)
        if (gamification !== undefined) {
            // Map gamification fields to profile columns if needed
            if (gamification.badges) studentProfileData.badges = gamification.badges;
            if (gamification.currentLevel) studentProfileData.currentLevel = gamification.currentLevel;
            // Add more if schema supports
        }

        // Account Settings (User Table)
        const userUpdateData: any = { ...userData };
        if (account) {
            // if (account.email) ... (Updating email usually requires verification flow, enabling simple update here per request)
            if (account.emailVerified !== undefined) userUpdateData.emailVerified = account.emailVerified;
            if (account.status !== undefined) userUpdateData.status = account.status;
        }

        // Transactional update
        await this.executeInTransaction(async (tx) => {
            // 1. Update User
            if (Object.keys(userUpdateData).length > 0) {
                await tx.user.update({
                    where: { id: userId },
                    data: {
                        ...userUpdateData,
                        kycStatus: userUpdateData.kycStatus ? userUpdateData.kycStatus as KycStatus : undefined
                    }
                });
            }

            // 2. Upsert Student Profile
            if (Object.keys(studentProfileData).length > 0) {
                await tx.studentProfile.upsert({
                    where: { userId },
                    create: {
                        userId,
                        ...studentProfileData
                    },
                    update: studentProfileData
                });
            }

            // 3. Upsert Wallet
            if (wallet) {
                await tx.userWallet.upsert({
                    where: { userId },
                    create: {
                        userId,
                        balance: wallet.balance, // Optional, might be undefined check needed?
                        rewardPoints: wallet.rewardPoints,
                        walletAddress: wallet.walletAddress,
                        walletType: wallet.walletType
                    },
                    update: {
                        ...wallet
                    }
                });
            }

            // 4. Upsert Subscription
            if (subscription) {
                await tx.userSubscription.upsert({
                    where: { userId },
                    create: {
                        userId,
                        planName: subscription.planName,
                        isActive: subscription.isActive,
                        startDate: subscription.startDate,
                        expiryDate: subscription.expiryDate
                    },
                    update: {
                        ...subscription
                    }
                });
            }
            // 5. Check for Onboarding Completion & Emit Event
            // (Removed Onboarding Event logic here as flow is reverted to single step)
        });
    }

    private mapToDb(user: User): any {
        return {
            email: user.email,
            name: user.name,
            password: user.password,
            role: user.role,
            instituteId: user.instituteId,
            assignedRoleId: user.assignedRoleId,
            kycStatus: user.kycStatus as any,
            emailVerified: user.emailVerified,
            status: user.status,
            registrationDate: user.createdAt
        };
    }

    private mapToEvent(entity: any) {
        return {
            ...this.mapToDb(entity),
            // Include profile fields in event payload for downstream consumers if needed?
            studentImgUrl: entity.studentImgUrl,
            timeZone: entity.timeZone,
            firstName: entity.firstName,
            lastName: entity.lastName,

            id: entity.id?.value || entity.id || entity.key,
            occurredAt: new Date().toISOString()
        };
    }


    async updateAssignedRole(userId: string, assignedRoleId: string): Promise<void> {
        await this.prisma.user.update({
            where: { id: userId },
            data: { assignedRoleId }
        });
    }
}
