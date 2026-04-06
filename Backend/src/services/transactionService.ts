import { pool } from '../config/database';
import { ITransaction, TransactionType } from '../types';

export class TransactionService {
  async createTransaction(
    userId: number,
    amount: number,
    type: TransactionType,
    category: string,
    date: Date,
    description?: string
  ): Promise<ITransaction> {
    const result = await pool.query(
      `INSERT INTO transactions (user_id, amount, type, category, date, description) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [userId, amount, type, category, date, description]
    );
    
    return result.rows[0];
  }

  async getTransactionById(id: number, userId: number): Promise<ITransaction | null> {
    const result = await pool.query(
      'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rows[0] || null;
  }

  async getUserTransactions(
    userId: number,
    filters?: {
      startDate?: Date;
      endDate?: Date;
      category?: string;
      type?: TransactionType;
    },
    page: number = 1,
    limit: number = 10
  ): Promise<{ transactions: ITransaction[]; total: number }> {
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM transactions WHERE user_id = $1';
    const values: any[] = [userId];
    let paramIndex = 2;

    if (filters?.startDate) {
      query += ` AND date >= $${paramIndex++}`;
      values.push(filters.startDate);
    }
    if (filters?.endDate) {
      query += ` AND date <= $${paramIndex++}`;
      values.push(filters.endDate);
    }
    if (filters?.category) {
      query += ` AND category = $${paramIndex++}`;
      values.push(filters.category);
    }
    if (filters?.type) {
      query += ` AND type = $${paramIndex++}`;
      values.push(filters.type);
    }

    const countQuery = query.replace('*', 'COUNT(*)');
    const countResult = await pool.query(countQuery, values);
    const total = parseInt(countResult.rows[0].count);

    query += ` ORDER BY date DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`;
    values.push(limit, offset);

    const result = await pool.query(query, values);
    
    return { transactions: result.rows, total };
  }

  async updateTransaction(
    id: number,
    userId: number,
    updates: Partial<ITransaction>
  ): Promise<ITransaction | null> {
    const fields = [];
    const values = [];
    let paramIndex = 1;

    if (updates.amount !== undefined) {
      fields.push(`amount = $${paramIndex++}`);
      values.push(updates.amount);
    }
    if (updates.type) {
      fields.push(`type = $${paramIndex++}`);
      values.push(updates.type);
    }
    if (updates.category) {
      fields.push(`category = $${paramIndex++}`);
      values.push(updates.category);
    }
    if (updates.date) {
      fields.push(`date = $${paramIndex++}`);
      values.push(updates.date);
    }
    if (updates.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(updates.description);
    }

    if (fields.length === 0) return null;

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id, userId);

    const result = await pool.query(
      `UPDATE transactions 
       SET ${fields.join(', ')} 
       WHERE id = $${paramIndex++} AND user_id = $${paramIndex++} 
       RETURNING *`,
      values
    );
    
    return result.rows[0] || null;
  }

  async deleteTransaction(id: number, userId: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }
}