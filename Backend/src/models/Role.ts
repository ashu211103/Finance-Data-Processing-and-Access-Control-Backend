import { UserRole } from '../types';

export class RoleModel {
  static permissions: Record<UserRole, string[]> = {
    [UserRole.VIEWER]: [
      'view_transactions',
      'view_dashboard'
    ],
    [UserRole.ANALYST]: [
      'view_transactions',
      'view_dashboard',
      'create_transactions',
      'edit_transactions',
      'delete_transactions'
    ],
    [UserRole.ADMIN]: [
      'view_transactions',
      'view_dashboard',
      'create_transactions',
      'edit_transactions',
      'delete_transactions',
      'manage_users',
      'manage_roles'
    ]
  };

  static hasPermission(role: UserRole, permission: string): boolean {
    return this.permissions[role]?.includes(permission) || false;
  }

  static getPermissions(role: UserRole): string[] {
    return this.permissions[role] || [];
  }

  static isValidRole(role: string): boolean {
    return Object.values(UserRole).includes(role as UserRole);
  }
}