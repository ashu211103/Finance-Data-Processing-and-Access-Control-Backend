import { pool } from '../config/database';
import { ITransaction, TransactionType } from '../types';

export class TransactionModel {
  static async create(transaction: Omit<ITransaction, 'id' | 'created_at' | 'updated_at'>): Promise<ITransaction> {
    const result = await pool.query(
      `INSERT INTO transactions (user_id, amount, type, category, date, description) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [transaction.user_id, transaction.amount, transaction.type, transaction.category, transaction.date, transaction.description]
    );
    return result.rows[0];
  }

  static async findById(id: number, userId: number): Promise<ITransaction | null> {
    const result = await pool.query(
      'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return result.rows[0] || null;
  }

  static async findAllByUser(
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

  static async update(id: number, userId: number, updates: Partial<ITransaction>): Promise<ITransaction | null> {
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

  static async delete(id: number, userId: number): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async getDashboardSummary(userId: number): Promise<any> {
    const incomeResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = $1 AND type = 'income'`,
      [userId]
    );

    const expenseResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = $1 AND type = 'expense'`,
      [userId]
    );

    const categoryResult = await pool.query(
      `SELECT category, type, SUM(amount) as total 
       FROM transactions 
       WHERE user_id = $1 
       GROUP BY category, type`,
      [userId]
    );

    const recentResult = await pool.query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 
       ORDER BY date DESC, created_at DESC 
       LIMIT 10`,
      [userId]
    );

    const monthlyResult = await pool.query(
      `SELECT 
        TO_CHAR(DATE_TRUNC('month', date), 'YYYY-MM') as month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenses
       FROM transactions 
       WHERE user_id = $1 
         AND date >= NOW() - INTERVAL '6 months'
       GROUP BY DATE_TRUNC('month', date)
       ORDER BY month DESC`,
      [userId]
    );

    return {
      totalIncome: parseFloat(incomeResult.rows[0].total),
      totalExpenses: parseFloat(expenseResult.rows[0].total),
      categoryTotals: categoryResult.rows,
      recentTransactions: recentResult.rows,
      monthlyTrends: monthlyResult.rows.reverse()
    };
  }
}