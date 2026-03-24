import { Response, NextFunction } from 'express';
import { AdminRepository } from '../../../infrastructure/db/repositories/AdminRepository';
import { AuthenticatedRequest } from '@platform/auth';

export const createRbacMiddleware = (adminRepo: AdminRepository) => {
    return (requiredPermission: string) => {
        return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
            try {
                const email = req.user?.email;
                if (!email) {
                    return res.status(401).json({ message: 'User identifier missing in token' });
                }

                const admin = await adminRepo.findByEmail(email);
                if (!admin) {
                    return res.status(403).json({ message: 'Admin profile not found' });
                }

                // Super Admin or Check Permission
                if (admin.role.name === 'SUPER_ADMIN' || admin.role.permissions.includes(requiredPermission)) {
                    return next();
                }

                return res.status(403).json({ message: `Access Denied: Missing permission '${requiredPermission}'` });
            } catch (err) {
                console.error('RBAC Middleware Error:', err);
                res.status(500).json({ message: 'Authorization check failed' });
            }
        }
    }
}
