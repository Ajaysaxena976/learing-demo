/**
 * @openapi
 * components:
 *   schemas:
 *     CreateCourseRequest:
 *       type: object
 *       required:
 *         - title
 *         - description
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *
 *     CreateCourseResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *
 *     PublishCourseResponse:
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
