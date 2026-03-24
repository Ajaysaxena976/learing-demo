/**
 * @openapi
 * components:
 *   schemas:
 *     UpdatePolicyRequest:
 *       type: object
 *       required:
 *         - key
 *         - value
 *       properties:
 *         key:
 *           type: string
 *         value:
 *           type: string
 *
 *     UpdatePolicyResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         error:
 *           type: string
 */



import Joi from 'joi';



// ==================== EDUCATION LEVELS ====================
export const GetEducationLevelsSchema = Joi.object({
    includeInactive: Joi.boolean().optional(),
    search: Joi.string().optional()  // if you add search later
});

// If you ever create/update education (though usually fixed)
export const CreateEducationLevelSchema = Joi.object({
    name: Joi.string().required(),  // ✅ Just string, no valid list
    displayOrder: Joi.number().integer().min(1).required(),
    isActive: Joi.boolean().default(true)
});

export const UpdateEducationLevelSchema = Joi.object({
    name: Joi.string().optional(),  // ✅ Just string, no valid list
    displayOrder: Joi.number().integer().min(1).optional(),
    isActive: Joi.boolean().optional()
});




// ==================== SKILLS ====================
export const GetSkillsSchema = Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(100).optional(),
    category: Joi.string().valid('technical', 'soft', 'language', 'other').optional(),
    isActive: Joi.boolean().optional(),
    search: Joi.string().optional()
});

export const CreateSkillSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    category: Joi.string().valid('technical', 'soft', 'language', 'other').required(),
    isActive: Joi.boolean().default(true)
});

export const UpdateSkillSchema = Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    category: Joi.string().valid('technical', 'soft', 'language', 'other').optional(),
    isActive: Joi.boolean().optional()
});