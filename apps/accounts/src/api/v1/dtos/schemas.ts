/**
 * @swagger
 * components:
 *   schemas:
 *     InitiateVerificationRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email address to verify
 *         role:
 *           type: string
 *           enum: [validator]
 *           description: Optional role for specialized verification flow (e.g., 'validator' for validator nomination)
 *           example: validator
 *     ValidatorInitiateVerificationRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           description: Email address of the validator candidate to verify
 *           example: validator@example.com
 *     RegisterStudentRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - confirmPassword
 *         - token
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *         confirmPassword:
 *           type: string
 *         token:
 *           type: string
 *     RegisterTeacherRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *         - confirmPassword
 *         - token
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *         confirmPassword:
 *           type: string
 *         token:
 *           type: string
 *     RegisterInstituteRequest:
 *       type: object
 *       required:
 *         - email
 *         - name
 *         - password
 *         - instituteName
 *         - instituteType
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         name:
 *           type: string
 *         password:
 *           type: string
 *         instituteName:
 *           type: string
 *         instituteType:
 *           type: string
 *     RegisterValidatorRequest:
 *       type: object
 *       required:
 *         - email
 *         - name
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         name:
 *           type: string
 *         password:
 *           type: string
 *     LoginRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         password:
 *           type: string
 *     ValidatorLoginRequest:
 *       type: object
 *       required:
 *         - validatorId
 *         - email
 *         - password
 *       properties:
 *         validatorId:
 *           type: string
 *           description: The unique ID of the approved validator
 *           example: "VAL-ABC1234"
 *         email:
 *           type: string
 *           format: email
 *           description: The email address associated with the nomination
 *           example: "validator@example.com"
 *         password:
 *           type: string
 *           description: The validator account password
 *           minLength: 8
 *           example: "SecureP@ss123"
 *     RegisterWeb3Request:
 *       type: object
 *       required:
 *         - walletAddress
 *         - role
 *         - isWeb3
 *       properties:
 *         walletAddress:
 *           type: string
 *         role:
 *           type: string
 *           enum: [Student, Teacher]
 *         isWeb3:
 *           type: boolean
 *     LoginWeb3Request:
 *       type: object
 *       required:
 *         - walletAddress
 *         - isWeb3
 *       properties:
 *         walletAddress:
 *           type: string
 *         isWeb3:
 *           type: boolean
 *           default: true
 *     StudentProfile:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         studentImgUrl:
 *           type: string
 *         email:
 *           type: string
 *         countryCode:
 *           type: string
 *         mobileNumber:
 *           type: string
 *         address:
 *           type: string
 *         areaAddress:
 *           type: string
 *         accessGeoLocation:
 *           type: boolean
 *         latitude:
 *           type: number
 *         longitude:
 *           type: number
 *         languages:
 *           type: array
 *           items:
 *             type: string
 *         timeZone:
 *           type: string
 *         lastEducation:
 *           type: string
 *         schoolOrCollegeName:
 *           type: string
 *         boardOrUniversityName:
 *           type: string
 *         learningGoals:
 *           type: array
 *           items:
 *             type: string
 *         preferredLearningMode:
 *           type: array
 *           items:
 *             type: string
 *         learningPace:
 *           type: array
 *           items:
 *             type: string
 *         difficultyPreference:
 *           type: string
 *           enum: [BEGINNER, INTERMEDIATE, ADVANCED, Beginner, Intermediate, Advanced]
 *         skills:
 *           type: array
 *           items:
 *             type: string
 *         role:
 *           type: string
 *         emailVerified:
 *           type: boolean
 *         status:
 *           type: string
 *         preferences:
 *           type: object
 *         gamification:
 *           type: object
 *         wallet:
 *           type: object
 *         subscription:
 *           type: object
 *         account:
 *           type: object
 *     SubmitValidatorNominationRequest:
 *       type: object
 *       required:
 *         - email
 *         - firstName
 *         - lastName
 *         - mobileNumber
 *         - country
 *         - timeZone
 *         - currentAffiliation
 *         - yearOfExp
 *         - motivationStatement
 *         - primaryDomain
 *         - secondaryDomain
 *         - preferredReviewType
 *         - highestQualification
 *         - validatorType
 *         - availability
 *         - priorReviewingExp
 *         - finalConfirmation
 *         - policyAcceptance
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         mobileNumber:
 *           type: string
 *         country:
 *           type: string
 *         timeZone:
 *           type: string
 *         currentAffiliation:
 *           type: string
 *         yearOfExp:
 *           type: string
 *         motivationStatement:
 *           type: string
 *         primaryDomain:
 *           type: array
 *           items:
 *             type: string
 *         secondaryDomain:
 *           type: array
 *           items:
 *             type: string
 *         preferredReviewType:
 *           type: array
 *           items:
 *             type: string
 *         highestQualification:
 *           type: string
 *         validatorType:
 *           type: string
 *         availability:
 *           type: string
 *         priorReviewingExp:
 *           type: boolean
 *         linkedInUrl:
 *           type: string
 *         githubUrl:
 *           type: string
 *         googleScholarUrl:
 *           type: string
 *         researchPublicationUrl:
 *           type: string
 *         institutionAffiliationUrl:
 *           type: string
 *         researchProfileLink:
 *           type: string
 *         portfolioLink:
 *           type: string
 *         contentChannel:
 *           type: string
 *           description: YouTube or Content Channel link
 *         daoGovernanceParticipation:
 *           type: boolean
 *         communityLeadershipProof:
 *           type: string
 *         policyAcceptance:
 *           type: object
 *           properties:
 *             codeOfConduct:
 *               type: boolean
 *             conflictOfInterestPolicy:
 *               type: boolean
 *             rewardAndSlashingPolicy:
 *               type: boolean
 *             dataPrivacyPolicy:
 *               type: boolean
 *         finalConfirmation:
 *           type: boolean
 *     CreateRoleRequest:
 *       type: object
 *       required:
 *         - name
 *         - permissions
 *       properties:
 *         name:
 *           type: string
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *         description:
 *           type: string
 *     RegisterStaffRequest:
 *       type: object
 *       required:
 *         - email
 *         - name
 *         - password
 *         - roleId
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         name:
 *           type: string
 *         password:
 *           type: string
 *         roleId:
 *           type: string
 *     UpdateStaffRoleRequest:
 *       type: object
 *       required:
 *         - roleId
 *       properties:
 *         roleId:
 *           type: string
 *     UpdateRoleRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         permissions:
 *           type: array
 *           items:
 *             type: string
 *         description:
 *           type: string
 *     UpdateTeacherProfileRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         profilePhoto:
 *           type: string
 *         country:
 *           type: string
 *         timeZone:
 *           type: string
 *         kycStatus:
 *           type: string
 *           enum: [PENDING, VERIFIED, BLOCK]
 *     UpdateInstituteProfileRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         profilePhoto:
 *           type: string
 *         country:
 *           type: string
 *         timeZone:
 *           type: string
 *         kycStatus:
 *           type: string
 *           enum: [PENDING, VERIFIED, BLOCK]
 *     UpdateValidatorProfileRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         studentImgUrl:
 *           type: string
 *         timeZone:
 *           type: string
 *         kycStatus:
 *           type: string
 *           enum: [PENDING, VERIFIED, BLOCK]
 */

import Joi from 'joi';

export const InitiateVerificationSchema = Joi.object({
    email: Joi.string().email().required(),
    role: Joi.string().valid('validator').optional(),
});

export const ValidatorInitiateVerificationSchema = Joi.object({
    email: Joi.string().email().required(),
    role: Joi.string().valid('validator').optional(),
});

export const RegisterStudentSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
        "any.only": "Passwords must match"
    }),
    token: Joi.string().required()
});

export const RegisterTeacherSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
        "any.only": "Passwords must match"
    }),
    token: Joi.string().required()
});

const baseRegisterSchema = {
    email: Joi.string().email().required(),
    name: Joi.string().min(2).max(50).required(),
    password: Joi.string().min(8).required()
};

export const RegisterInstituteSchema = Joi.object(baseRegisterSchema);
export const RegisterValidatorSchema = Joi.object(baseRegisterSchema);

export const LoginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
});

export const ValidatorLoginSchema = Joi.object({
    validatorId: Joi.string().required().messages({
        'any.required': 'Validator ID is required'
    }),
    email: Joi.string().email().required().messages({
        'string.email': 'A valid email address is required',
        'any.required': 'Email is required'
    }),
    password: Joi.string().min(8).required().messages({
        'string.min': 'Password must be at least 8 characters',
        'any.required': 'Password is required'
    }),
});

export const RegisterWeb3Schema = Joi.object({
    walletAddress: Joi.string().required(),
    role: Joi.string().valid('Student', 'Teacher').required(),
    isWeb3: Joi.boolean().valid(true).required(),
    name: Joi.string().optional()
});

export const LoginWeb3Schema = Joi.object({
    walletAddress: Joi.string().required(),
    isWeb3: Joi.boolean().valid(true).required()
});

export const UpdateStudentProfileSchema = Joi.object({
    firstName: Joi.string().allow(null, '').optional(),
    lastName: Joi.string().allow(null, '').optional(),
    studentImgUrl: Joi.string().uri().allow(null, '').optional(),
    email: Joi.string().email().allow(null, '').optional(),
    countryCode: Joi.string().allow(null, '').optional(),
    mobileNumber: Joi.string().allow(null, '').optional(),
    address: Joi.string().allow(null, '').optional(),
    areaAddress: Joi.string().allow(null, '').optional(),
    accessGeoLocation: Joi.boolean().optional(),
    latitude: Joi.number().allow(null).optional(),
    longitude: Joi.number().allow(null).optional(),
    languages: Joi.array().items(Joi.string()).optional(),
    timeZone: Joi.string().allow(null, '').optional(),
    lastEducation: Joi.string().allow(null, '').optional(),
    schoolOrCollegeName: Joi.string().allow(null, '').optional(),
    boardOrUniversityName: Joi.string().allow(null, '').optional(),
    learningGoals: Joi.array().items(Joi.string()).optional(),
    preferredLearningMode: Joi.array().items(Joi.string()).optional(),
    learningPace: Joi.array().items(Joi.string()).optional(),
    difficultyPreference: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED').allow(null, '').optional(),
    skills: Joi.array().items(Joi.string()).optional(),

    // Legacy / Common
    preferences: Joi.object().allow(null).optional(),
    gamification: Joi.object().allow(null).optional(),
    wallet: Joi.object().allow(null).optional(),
    subscription: Joi.object().allow(null).optional(),
    account: Joi.object().allow(null).optional()
});

export const SubmitValidatorNominationSchema = Joi.object({
    email: Joi.string().email().required(),
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    mobileNumber: Joi.string().required(),
    country: Joi.string().required(),
    timeZone: Joi.string().required(),
    currentAffiliation: Joi.string().required(),
    yearOfExp: Joi.string().required(),
    motivationStatement: Joi.string().required(),
    primaryDomain: Joi.array().items(Joi.string()).required(),
    secondaryDomain: Joi.array().items(Joi.string()).required(),
    preferredReviewType: Joi.array().items(Joi.string()).required(),
    highestQualification: Joi.string().required(),
    validatorType: Joi.string().required(),
    availability: Joi.string().required(),
    priorReviewingExp: Joi.boolean().required(),
    linkedInUrl: Joi.string().uri().optional().allow(''),
    githubUrl: Joi.string().uri().optional().allow(''),
    googleScholarUrl: Joi.string().uri().optional().allow(''),
    researchPublicationUrl: Joi.string().uri().optional().allow(''),
    institutionAffiliationUrl: Joi.string().uri().optional().allow(''),
    researchProfileLink: Joi.string().uri().optional().allow(''),
    portfolioLink: Joi.string().uri().optional().allow(''),
    contentChannel: Joi.string().uri().optional().allow(''),
    daoGovernanceParticipation: Joi.boolean().optional(),
    communityLeadershipProof: Joi.string().optional().allow(''),
    policyAcceptance: Joi.object({
        codeOfConduct: Joi.boolean().required(),
        conflictOfInterestPolicy: Joi.boolean().required(),
        rewardAndSlashingPolicy: Joi.boolean().required(),
        dataPrivacyPolicy: Joi.boolean().required()
    }).required(),
    finalConfirmation: Joi.boolean().required()
});


