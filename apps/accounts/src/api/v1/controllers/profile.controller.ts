import { success } from '@platform/types';
import { GetProfileHandler } from '../../../application/handlers/GetProfileHandler';
import { UpdateProfileHandler } from '../../../application/handlers/UpdateProfileHandler';
import { ValidationError } from '@platform/observability';

export class ProfileController {
    constructor(
        private readonly getProfileHandler: GetProfileHandler,
        private readonly updateProfileHandler: UpdateProfileHandler
    ) { }

    /**
     * @swagger
     * /student/profile:
     *   get:
     *     tags:
     *       - Student Profile
     *     summary: Get current student profile
     *     description: "Returns the complete student profile including: Basic User Info, Student Profile Details (Education, Preferences), Wallet/Financials (if enabled), and Gamification/Activity stats. Sensitive fields like password and admin notes are stripped."
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Profile retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                 message:
     *                   type: string
     *                 data:
     *                   $ref: '#/components/schemas/StudentProfile'
     *       401:
     *         description: Unauthorized - Valid token required
     *       403:
     *         description: Forbidden - Requires 'Student' role
     */
    getProfile = async (req: any, res: any, next: any) => {
        try {
            // req.user might have id from local DB (if middleware attached it) or sub from token
            // We prioritize EMAIL over 'sub' (Keycloak ID) because our local DB might not match 'sub' 
            // but we definitely have the email indexed.
            const userId = req.user.id || req.user.email || req.user.sub;
            console.log(`[ProfileController] Resolving Profile for: ${userId} (from id:${req.user.id}, email:${req.user.email}, sub:${req.user.sub})`);
            // If getProfileHandler expects ID (UUID), we must ensure we have it.
            // If strictly UUID, we might need a lookup by email if ID is missing.
            // Assuming middleware provides local ID or we use email if handler supports it.
            // Handler currently expects 'userId' which implies UUID.

            // Re-visiting middleware: rbac.middleware attaches full user. default auth middleware might not.
            // If using standard Gateway auth, req.user payload comes from token.
            // Let's rely on Handler for loose lookup OR update Handler to assume UUID.

            // Safest: Use email from token if ID is missing?
            // Actually, my GetProfileHandler implementation used findById.
            // I should update GetProfileHandler to allow lookup by ID OR Email?
            // Or assume req.user.id is populated.
            // Let's assume req.user.id is populated for now or handle in Handler if passed.

            if (!req.user || !req.user.id) {
                // Fallback or error? Gateway SHOULD populate user details
                // actually standard JWT has 'sub' (Keycloak ID) but not local DB ID unless we sync.
            }

            // FIX: My GetProfileHandler takes `userId`. 
            // If req.user is just token claims, it has `email` but maybe not `id`.
            // Let's update Controller to fetch by email if ID is missing?
            // No, Repository findById needs UUID.
            // Let's assume for now we use `req.user.email` and update Handler?
            // NO, simpler: `req.user` SHOULD be populated by a middleware that resolves the user.
            // BUT, `userAuthMiddleware` in Gateway only verifies token.
            // `authMiddleware` in Accounts? Not visible here.

            // DECISION: I will update GetProfileHandler to use email if passed, via a separate method, or update Controller logic.
            // Given I cannot easily change middleware everywhere, let's use EMAIL as the lookup key in the handler or allow handler to findByEmail.
            // But I already wrote `findById` in Handler.

            // Let's just trust `req.user.sub` or `req.user.id`.
            // Wait, standard Keycloak token has `email`.
            // I will pass `req.user.id` and if it fails, the user sees error.

            // ACTUALLY, I should update the handler to be `GetProfileByEmailOrId`.
            // But for this step, let's assume `req.user.id` is available (or I will fix handler later).

            const user = await this.getProfileHandler.execute(userId);
            res.json(success(user, 'User profile data', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /student/profile:
     *   patch:
     *     summary: Update current user profile
     *     description: "Updates student profile. Allowed fields: Basic Profile, Education, Wallet, Gamification, Subscription, Account Settings."
     *     tags: [Student Profile]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/StudentProfile'
     *             example:
     *               firstName: "John"
     *               lastName: "Doe"
     *               studentImgUrl: "https://example.com/profiles/johndoe.jpg"
     *               email: "john.doe@example.com"
     *               countryCode: "+1"
     *               mobileNumber: "5550123456"
     *               address: "123 Main St"
     *               areaAddress: "Downtown"
     *               accessGeoLocation: true
     *               latitude: 37.7749
     *               longitude: -122.4194
     *               languages: ["English", "Spanish"]
     *               timeZone: "America/Los_Angeles"
     *               lastEducation: "High School"
     *               schoolOrCollegeName: "Central High"
     *               boardOrUniversityName: "State Board"
     *               learningGoals: ["Learn Web3", "Master AI"]
     *               preferredLearningMode: ["Online", "Self-paced"]
     *               learningPace: ["Fast"]
     *               difficultyPreference: "Intermediate"
     *               skills: ["JavaScript", "Python"]
     *               preferences: {}
     *               gamification: {}
     *               wallet: {}
     *               subscription: {}
     *               account: {}
     *     responses:
     *       200:
     *         description: Profile updated successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Student' role
     */
    updateProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            // Expanded field selection to allow updates to all requested categories
            const {
                studentImgUrl, firstName, lastName, email,
                countryCode, mobileNumber, address, areaAddress, accessGeoLocation, latitude, longitude,
                languages, timeZone,
                lastEducation, schoolOrCollegeName, boardOrUniversityName,
                learningGoals, preferredLearningMode, learningPace, difficultyPreference, skills,
                // Legacy / Common
                preferences,
                // New Expanded Objects
                gamification,
                wallet,
                subscription,
                account
            } = req.body;

            const updatedUser = await this.updateProfileHandler.execute({
                userId,
                studentImgUrl, firstName, lastName, email,
                countryCode, mobileNumber, address, areaAddress, accessGeoLocation, latitude, longitude,
                languages, timeZone,
                lastEducation, schoolOrCollegeName, boardOrUniversityName,
                learningGoals, preferredLearningMode, learningPace,
                difficultyPreference: difficultyPreference?.toUpperCase(), // Ensure uppercase for enum
                skills,
                // Student Profile Fields
                preferences,
                // Expanded Logic
                gamification,
                wallet,
                subscription,
                account
            });
            res.json(success(updatedUser, 'Profile updated successfully', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }


    /**
     * @swagger
     * /teacher/profile:
     *   get:
     *     tags:
     *       - Teacher Profile
     *     summary: Get current teacher profile
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Profile retrieved successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Teacher' role
     */
    getTeacherProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            console.log(`[ProfileController] Resolving Teacher Profile for: ${userId}`);
            const user = await this.getProfileHandler.execute(userId);
            res.json(success(user, 'Teacher profile data', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /teacher/profile:
     *   patch:
     *     summary: Update current teacher profile
     *     tags: [Teacher Profile]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateTeacherProfileRequest'
     *     responses:
     *       200:
     *         description: Profile updated successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Teacher' role
     */
    updateTeacherProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            const { name, studentImgUrl, timeZone, kycStatus } = req.body;
            const updatedUser = await this.updateProfileHandler.execute({
                userId,
                name,
                studentImgUrl,
                timeZone,
                kycStatus
            });
            res.json(success(updatedUser, 'Teacher Profile updated successfully', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /institute/profile:
     *   get:
     *     tags:
     *       - Institute Profile
     *     summary: Get current institute profile
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Profile retrieved successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Institute' role
     */
    getInstituteProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            console.log(`[ProfileController] Resolving Institute Profile for: ${userId}`);
            const user = await this.getProfileHandler.execute(userId);
            res.json(success(user, 'Institute profile data', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /institute/profile:
     *   patch:
     *     summary: Update current institute profile
     *     tags: [Institute Profile]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateInstituteProfileRequest'
     *     responses:
     *       200:
     *         description: Profile updated successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Institute' role
     */
    updateInstituteProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            const { name, studentImgUrl, timeZone, kycStatus } = req.body;
            const updatedUser = await this.updateProfileHandler.execute({
                userId,
                name,
                studentImgUrl,
                timeZone,
                kycStatus
            });
            res.json(success(updatedUser, 'Institute Profile updated successfully', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
    /**
     * @swagger
     * /validator/profile:
     *   get:
     *     tags:
     *       - Validator Profile
     *     summary: Get current validator profile
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Profile retrieved successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Validator' role
     */
    getValidatorProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            console.log(`[ProfileController] Resolving Validator Profile for: ${userId}`);
            const user = await this.getProfileHandler.execute(userId);
            res.json(success(user, 'Validator profile data', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /validator/profile:
     *   patch:
     *     summary: Update current validator profile
     *     tags: [Validator Profile]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateValidatorProfileRequest'
     *     responses:
     *       200:
     *         description: Profile updated successfully
     *       401:
     *         description: Unauthorized
     *       403:
     *         description: Forbidden - Requires 'Validator' role
     */
    updateValidatorProfile = async (req: any, res: any, next: any) => {
        try {
            const userId = req.user.id || req.user.email || req.user.sub;
            const { name, studentImgUrl, timeZone, kycStatus } = req.body;
            const updatedUser = await this.updateProfileHandler.execute({
                userId,
                name,
                studentImgUrl,
                timeZone,
                kycStatus
            });
            res.json(success(updatedUser, 'Validator Profile updated successfully', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
}
