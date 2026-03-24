import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';

export class GetProfileHandler {
    constructor(private readonly userRepository: UserRepository) { }

    async execute(identifier: string) {
        console.log(`[GetProfileHandler] Executing for: ${identifier}`);
        // identifier can be UUID (local ID) or Email (from token)
        // We try to find by ID first, then Email

        // Simple check: is it a valid UUID?
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);

        let user;
        if (isUuid) {
            console.log(`[GetProfileHandler] Treating as UUID`);
            user = await this.userRepository.findById(identifier);
        } else {
            console.log(`[GetProfileHandler] Treating as Email`);
            // Assume it's an email or Keycloak ID (which we don't index yet, so assume email)
            // If it looks like an email...
            user = await this.userRepository.findByEmail(identifier);
        }

        if (!user) {
            console.error(`[GetProfileHandler] User not found for: ${identifier}`);
            throw new Error('User not found');
        }

        // STRIP SENSITIVE FIELDS
        const { password, studentProfile, wallet, subscription, ...safeUser } = user;

        // Ensure Admin fields are not leaked
        // @ts-ignore
        delete safeUser.adminMeta;

        // Construct Default Responses if relations are missing
        const finalProfile = {
            ...safeUser,
            studentProfile: studentProfile || {
                // Default Profile Structure matching the requested field list
                userId: safeUser.id,
                firstName: null,
                lastName: null,
                email: null,
                studentImgUrl: null,
                countryCode: null,
                mobileNumber: null,
                address: null,
                areaAddress: null,
                accessGeoLocation: false,
                latitude: null,
                longitude: null,
                timeZone: null,
                languages: [],

                // Education Defaults
                lastEducation: null,
                schoolOrCollegeName: null,
                boardOrUniversityName: null,

                // Learning Preferences
                learningGoals: [],
                preferredLearningMode: [],
                learningPace: [],
                difficultyPreference: null,
                skills: [],

                // Gamification Defaults
                currentLevel: 1,
                badges: [],
                referralCode: null,

                // Preferences Defaults
                preferences: {
                    notifications: {
                        email: true,
                        push: true,
                        sms: false
                    },
                    privacySettings: {},
                    marketingOptIn: false,
                    theme: 'light'
                }
            },


            // Financial Defaults
            wallet: wallet || {
                balance: 0,
                rewardPoints: 0,
                totalSpent: 0,
                totalEarned: 0,
                couponUsage: 0,
                refundBalance: 0,
                walletAddress: null,
                walletType: null,
                nftOwnership: false
            },

            // Subscription Defaults
            subscription: subscription || {
                isActive: false,
                planName: null,
                startDate: null,
                expiryDate: null,
                paymentMethod: null,
                invoices: [],
                transactionHistory: []
            }
        };

        return finalProfile;
    }
}
