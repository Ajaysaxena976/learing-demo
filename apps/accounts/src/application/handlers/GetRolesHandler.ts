import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';

export class GetRolesHandler {
    constructor(private readonly roleRepository: RoleRepository) { }

    async execute(instituteId: string) {
        return this.roleRepository.findByInstitute(instituteId);
    }
}
