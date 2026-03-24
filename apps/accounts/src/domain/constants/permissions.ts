export const InstitutePermissions = {
    // User Management
    VIEW_STAFF: 'staff.view',
    CREATE_STAFF: 'staff.create',
    EDIT_STAFF: 'staff.edit',
    DELETE_STAFF: 'staff.delete',

    // Role Management
    VIEW_ROLES: 'roles.view',
    CREATE_ROLES: 'roles.create',
    EDIT_ROLES: 'roles.edit',
    DELETE_ROLES: 'roles.delete',

    // Student Management (Example)
    VIEW_STUDENTS: 'students.view',
    EDIT_STUDENTS: 'students.edit',

    // Default/Wildcard
    ALL: '*'
};

export const AvailablePermissionsList = Object.values(InstitutePermissions);
