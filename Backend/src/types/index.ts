export enum UserRole {
  VIEWER = 'viewer',
  ANALYST = 'analyst',
  ADMIN = 'admin'
}

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export interface IUser {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: UserRole;
  status: UserStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ITransaction {
  id: number;
  user_id: number;
  amount: number;
  type: TransactionType;
  category: string;
  date: Date;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  categoryTotals: Record<string, number>;
  recentTransactions: ITransaction[];
  monthlyTrends: MonthlyTrend[];
}

export interface MonthlyTrend {
  month: string;
  income: number;
  expenses: number;
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: UserRole;
  };
}