/**
 * @swagger
 * components:
 *   schemas:
 *     CreateAdminRequest:
 *       type: object
 *       required:
 *         - email
 *         - role
 *         - password
 *       properties:
 *         email:
 *           type: string
 *         role:
 *           type: string
 *         password:
 *           type: string
 *
 *     CreateAdminResponse:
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
