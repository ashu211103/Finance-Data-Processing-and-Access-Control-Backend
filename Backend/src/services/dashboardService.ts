import { pool } from '../config/database';
import { DashboardSummary, MonthlyTrend } from '../types';

export class DashboardService {
  async getDashboardSummary(userId: number): Promise<DashboardSummary> {
    // Get total income
    const incomeResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = $1 AND type = 'income'`,
      [userId]
    );
    const totalIncome = parseFloat(incomeResult.rows[0].total);

    // Get total expenses
    const expenseResult = await pool.query(
      `SELECT COALESCE(SUM(amount), 0) as total 
       FROM transactions 
       WHERE user_id = $1 AND type = 'expense'`,
      [userId]
    );
    const totalExpenses = parseFloat(expenseResult.rows[0].total);

    // Get category totals
    const categoryResult = await pool.query(
      `SELECT category, type, SUM(amount) as total 
       FROM transactions 
       WHERE user_id = $1 
       GROUP BY category, type`,
      [userId]
    );
    
    const categoryTotals: Record<string, number> = {};
    categoryResult.rows.forEach(row => {
      categoryTotals[row.category] = parseFloat(row.total);
    });

    // Get recent transactions
    const recentResult = await pool.query(
      `SELECT * FROM transactions 
       WHERE user_id = $1 
       ORDER BY date DESC, created_at DESC 
       LIMIT 10`,
      [userId]
    );

    // Get monthly trends (last 6 months)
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

    const monthlyTrends: MonthlyTrend[] = monthlyResult.rows.map(row => ({
      month: row.month,
      income: parseFloat(row.income),
      expenses: parseFloat(row.expenses)
    }));

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      categoryTotals,
      recentTransactions: recentResult.rows,
      monthlyTrends: monthlyTrends.reverse()
    };
  }

  async getCategoryBreakdown(userId: number, type?: 'income' | 'expense'): Promise<any[]> {
    let query = `
      SELECT category, SUM(amount) as total, COUNT(*) as count
      FROM transactions 
      WHERE user_id = $1
    `;
    const values: any[] = [userId];
    
    if (type) {
      query += ` AND type = $2`;
      values.push(type);
    }
    
    query += ` GROUP BY category ORDER BY total DESC`;
    
    const result = await pool.query(query, values);
    return result.rows.map(row => ({
      category: row.category,
      total: parseFloat(row.total),
      count: parseInt(row.count)
    }));
  }
}