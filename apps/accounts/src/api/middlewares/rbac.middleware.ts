import { Request, Response, NextFunction } from 'express';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';
import { OutboxRepository } from '../../infrastructure/db/repositories/OutboxRepository';
import { UnauthorizedError } from '@platform/observability';
import { InstitutePermissions } from '../../domain/constants/permissions';
import { UserRole } from '../../domain/constants/roles';

// Instantiate repositories. 
// Ideally these should be injected or singleton, but for Express middleware simplicity we instantiate here.
// Assuming repositories are stateless wrappers around Prisma.
const outboxRepository = new OutboxRepository();
const userRepository = new UserRepository(outboxRepository);
const roleRepository = new RoleRepository();

export const requirePermission = (requiredPermission: string) => {
    return async (req: any, res: Response, next: NextFunction) => {
        try {
            if (!req.user || !req.user.email) {
                console.log('RBAC Middleware: Missing user or email', req.user);
                throw new UnauthorizedError('User not authenticated (Missing Email)');
            }

            const email = req.user.email;
            const user = await userRepository.findByEmail(email);

            if (!user) {
                throw new UnauthorizedError('User not found');
            }

            // Attach local user ID and data to req.user so controllers can use it
            req.user = { ...req.user, ...user, id: user.id };

            // Institute Admin (Super User for the Institute) bypasses checks?
            // "Institute" role implies the account IS the institute itself.
            if (user.role === UserRole.INSTITUTE) {
                return next();
            }

            // Institute Staff Logic
            if (user.role === UserRole.INSTITUTE_STAFF) {
                const roleId = user.assignedRoleId;

                if (!roleId) {
                    res.status(403).json({ success: false, message: 'Access Denied: No role assigned to this staff member.' });
                    return;
                }

                const role = await roleRepository.findById(roleId);
                if (!role) {
                    res.status(403).json({ success: false, message: 'Access Denied: Assigned role not found.' });
                    return;
                }

                // Check Permissions
                // We support '*' wildcard or exact match
                const permissions = role.permissions as unknown as string[];
                if (permissions.includes(InstitutePermissions.ALL) || permissions.includes(requiredPermission)) {
                    return next();
                } else {
                    res.status(403).json({ success: false, message: `Access Denied: Missing permission '${requiredPermission}'` });
                    return;
                }
            }

            // Other roles (Student, Teacher, Validator) should not access Institute APIs
            res.status(403).json({ success: false, message: 'Access Denied: restricted to Institute personnel.' });

        } catch (error) {
            next(error);
        }
    }
};
