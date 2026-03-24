import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';

export class UpdateProfileHandler {
    constructor(private readonly userRepository: UserRepository) { }

    async execute(params: {
        userId: string;
        // User fields
        name?: string;
        kycStatus?: string;

        // Student Profile / Common fields
        studentImgUrl?: string;
        firstName?: string;
        lastName?: string;
        email?: string;
        countryCode?: string;
        mobileNumber?: string;
        address?: string;
        areaAddress?: string;
        accessGeoLocation?: boolean;
        latitude?: number;
        longitude?: number;

        timeZone?: string;
        languages?: string[];

        lastEducation?: string;
        schoolOrCollegeName?: string;
        boardOrUniversityName?: string;

        learningGoals?: string[];
        preferredLearningMode?: string[];
        learningPace?: string[];
        difficultyPreference?: any; // Use any or Import DifficultyPreference if needed
        skills?: string[];

        preferences?: any;

        // Expanded Categories
        gamification?: any;
        wallet?: any;
        subscription?: any;
        account?: any;
        social?: any;
    }) {

        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.userId);

        let user;
        if (isUuid) {
            user = await this.userRepository.findById(params.userId);
        } else {
            user = await this.userRepository.findByEmail(params.userId);
        }

        if (!user) {
            throw new Error('User not found');
        }

        // Use the resolved local ID for the update
        await this.userRepository.update(user.id, {
            name: params.name,
            studentImgUrl: params.studentImgUrl,
            firstName: params.firstName,
            lastName: params.lastName,
            email: params.email,
            countryCode: params.countryCode,
            mobileNumber: params.mobileNumber,
            address: params.address,
            areaAddress: params.areaAddress,
            accessGeoLocation: params.accessGeoLocation,
            latitude: params.latitude,
            longitude: params.longitude,

            timeZone: params.timeZone,
            languages: params.languages,

            lastEducation: params.lastEducation,
            schoolOrCollegeName: params.schoolOrCollegeName,
            boardOrUniversityName: params.boardOrUniversityName,

            learningGoals: params.learningGoals,
            preferredLearningMode: params.preferredLearningMode,
            learningPace: params.learningPace,
            difficultyPreference: params.difficultyPreference,
            skills: params.skills,

            kycStatus: params.kycStatus,
            preferences: params.preferences,

            // Pass through expanded objects
            gamification: params.gamification,
            wallet: params.wallet,
            subscription: params.subscription,
            account: params.account
        });



        // Return updated user
        return await this.userRepository.findById(user.id);
    }
}
