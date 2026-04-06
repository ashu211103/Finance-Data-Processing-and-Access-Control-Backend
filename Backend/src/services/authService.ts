import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel } from '../models/User';
import { IUser, UserRole, UserStatus } from '../types';

export class AuthService {
  
  async register(
    email: string, 
    password: string, 
    name: string, 
    role: UserRole = UserRole.VIEWER
  ): Promise<{ user: Omit<IUser, 'password_hash'>; token: string }> {
    
    // Check if user already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '10');
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = await UserModel.create({
      email,
      password_hash: hashedPassword,
      name,
      role,
      status: UserStatus.ACTIVE
    });

    // Generate JWT token
    const token = this.generateToken(user.id, user.email, user.role);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  async login(email: string, password: string): Promise<{ user: Omit<IUser, 'password_hash'>; token: string }> {
    
    // Find user by email
    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check if account is active
    if (user.status !== UserStatus.ACTIVE) {
      throw new Error('Account is inactive. Please contact administrator');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user.id, user.email, user.role);

    // Remove password hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  async verifyToken(token: string): Promise<{ id: number; email: string; role: UserRole } | null> {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
        id: number;
        email: string;
        role: UserRole;
      };
      return decoded;
    } catch (error) {
      return null;
    }
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string): Promise<boolean> {
    
    // Get user with password hash
    const user = await UserModel.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify old password
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '10');
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    const updated = await UserModel.update(userId, { 
      password_hash: hashedNewPassword 
    } as any);

    return updated !== null;
  }

  async logout(userId: number): Promise<boolean> {
    // For JWT stateless auth, logout is handled client-side
    // This method exists for potential token blacklist implementation
    // For now, return true to indicate client should clear token
    return true;
  }

  async refreshToken(oldToken: string): Promise<string | null> {
    const decoded = await this.verifyToken(oldToken);
    if (!decoded) {
      return null;
    }

    // Generate new token
    const newToken = this.generateToken(decoded.id, decoded.email, decoded.role);
    return newToken;
  }

  private generateToken(id: number, email: string, role: UserRole): string {
    const payload = { id, email, role };
    const secret = process.env.JWT_SECRET!;
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    
    return jwt.sign(payload, secret, { expiresIn });
  }

  async validateUserRole(userId: number, requiredRoles: UserRole[]): Promise<boolean> {
    const user = await UserModel.findById(userId);
    if (!user) return false;
    
    return requiredRoles.includes(user.role);
  }

  async getUserPermissions(userId: number): Promise<string[]> {
    const user = await UserModel.findById(userId);
    if (!user) return [];
    
    // Return permissions based on role
    const permissionsMap: Record<UserRole, string[]> = {
      [UserRole.VIEWER]: ['view_transactions', 'view_dashboard'],
      [UserRole.ANALYST]: [
        'view_transactions', 
        'view_dashboard', 
        'create_transaction', 
        'edit_transaction', 
        'delete_transaction'
      ],
      [UserRole.ADMIN]: [
        'view_transactions', 
        'view_dashboard', 
        'create_transaction', 
        'edit_transaction', 
        'delete_transaction',
        'manage_users',
        'manage_roles',
        'view_all_transactions'
      ]
    };
    
    return permissionsMap[user.role] || [];
  }

  async isActiveUser(userId: number): Promise<boolean> {
    const user = await UserModel.findById(userId);
    return user?.status === UserStatus.ACTIVE;
  }
}