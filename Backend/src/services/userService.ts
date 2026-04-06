import { pool } from '../config/database';
import bcrypt from 'bcryptjs';
import { IUser, UserRole, UserStatus } from '../types';

export class UserService {
  async createUser(email: string, password: string, name: string, role: UserRole = UserRole.VIEWER): Promise<Omit<IUser, 'password_hash'>> {
    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS || '10'));
    
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, name, role, status) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, email, name, role, status, created_at, updated_at`,
      [email, hashedPassword, name, role, UserStatus.ACTIVE]
    );
    
    return result.rows[0];
  }

  async getUserById(id: number): Promise<IUser | null> {
    const result = await pool.query(
      'SELECT id, email, name, role, status, created_at, updated_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  async getUserByEmail(email: string): Promise<IUser | null> {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0] || null;
  }

  async updateUser(id: number, updates: Partial<IUser>): Promise<Omit<IUser, 'password_hash'> | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (updates.name) {
      fields.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.role) {
      fields.push(`role = $${paramIndex++}`);
      values.push(updates.role);
    }
    if (updates.status) {
      fields.push(`status = $${paramIndex++}`);
      values.push(updates.status);
    }

    if (fields.length === 0) return null;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')} 
       WHERE id = $${paramIndex} 
       RETURNING id, email, name, role, status, created_at, updated_at`,
      values
    );
    
    return result.rows[0] || null;
  }

  async deleteUser(id: number): Promise<boolean> {
    const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);
    return result.rowCount !== null && result.rowCount > 0;
  }

  async listUsers(page: number = 1, limit: number = 10): Promise<{ users: Omit<IUser, 'password_hash'>[], total: number }> {
    const offset = (page - 1) * limit;
    
    const countResult = await pool.query('SELECT COUNT(*) FROM users');
    const total = parseInt(countResult.rows[0].count);
    
    const result = await pool.query(
      `SELECT id, email, name, role, status, created_at, updated_at 
       FROM users 
       ORDER BY created_at DESC 
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );
    
    return { users: result.rows, total };
  }
}