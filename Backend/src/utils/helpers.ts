import { Response } from 'express';
import { ValidationError } from 'express-validator';

// ==================== RESPONSE HELPERS ====================

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  errors?: ValidationError[];
  timestamp: string;
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: number = 200
): Response => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString()
  };
  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  error: string,
  statusCode: number = 500,
  errors?: ValidationError[]
): Response => {
  const response: ApiResponse = {
    success: false,
    error,
    errors,
    timestamp: new Date().toISOString()
  };
  return res.status(statusCode).json(response);
};

export const sendCreated = <T>(
  res: Response,
  data: T,
  message: string = 'Resource created successfully'
): Response => {
  return sendSuccess(res, data, message, 201);
};

export const sendNoContent = (res: Response): Response => {
  return res.status(204).send();
};

// ==================== DATE HELPERS ====================

export const formatDate = (date: Date | string, format: string = 'YYYY-MM-DD'): string => {
  const d = new Date(date);
  
  if (isNaN(d.getTime())) {
    throw new Error('Invalid date');
  }

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  return format
    .replace('YYYY', String(year))
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

export const getDateRange = (range: 'today' | 'week' | 'month' | 'year'): { startDate: Date; endDate: Date } => {
  const now = new Date();
  const startDate = new Date();
  const endDate = new Date();

  switch (range) {
    case 'today':
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
      break;
    case 'week':
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
  }

  return { startDate, endDate };
};

export const getStartOfDay = (date: Date = new Date()): Date => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getEndOfDay = (date: Date = new Date()): Date => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

export const getStartOfMonth = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const getEndOfMonth = (date: Date = new Date()): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
};

// ==================== NUMBER HELPERS ====================

export const formatCurrency = (
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatPercentage = (
  value: number,
  decimals: number = 2,
  locale: string = 'en-US'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value / 100);
};

export const roundToDecimals = (value: number, decimals: number = 2): number => {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
};

export const calculatePercentage = (partial: number, total: number): number => {
  if (total === 0) return 0;
  return roundToDecimals((partial / total) * 100);
};

// ==================== STRING HELPERS ====================

export const capitalize = (str: string): string => {
  if (!str || str.length === 0) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const truncate = (str: string, length: number = 50, suffix: string = '...'): string => {
  if (str.length <= length) return str;
  return str.substring(0, length) + suffix;
};

export const slugify = (str: string): string => {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const generateRandomString = (length: number = 32): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// ==================== VALIDATION HELPERS ====================

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@([^\s@.,]+\.)+[^\s@.,]{2,}$/;
  return emailRegex.test(email);
};

export const isValidPhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s-]{10,}$/;
  return phoneRegex.test(phone);
};

export const isValidDate = (date: any): boolean => {
  const d = new Date(date);
  return d instanceof Date && !isNaN(d.getTime());
};

export const isValidAmount = (amount: any): boolean => {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0 && isFinite(num);
};

// ==================== PAGINATION HELPERS ====================

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const getPaginationParams = (
  page: number = 1,
  limit: number = 10,
  maxLimit: number = 100
): PaginationParams => {
  const validPage = Math.max(1, page);
  const validLimit = Math.min(Math.max(1, limit), maxLimit);
  const offset = (validPage - 1) * validLimit;

  return {
    page: validPage,
    limit: validLimit,
    offset,
    sortBy: 'created_at',
    sortOrder: 'DESC'
  };
};

export const getPaginationMetadata = (
  total: number,
  page: number,
  limit: number
): {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
} => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    currentPage: page,
    totalPages,
    totalItems: total,
    itemsPerPage: limit,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1
  };
};

// ==================== FILTER HELPERS ====================

export const cleanFilters = <T extends Record<string, any>>(
  filters: T,
  allowedFields: (keyof T)[]
): Partial<T> => {
  const cleaned: Partial<T> = {};
  
  for (const field of allowedFields) {
    const value = filters[field];
    if (value !== undefined && value !== null && value !== '') {
      cleaned[field] = value;
    }
  }
  
  return cleaned;
};

export const parseQueryFilters = (query: any): Record<string, any> => {
  const filters: Record<string, any> = {};
  
  for (const [key, value] of Object.entries(query)) {
    if (value && typeof value === 'string') {
      // Handle range filters (e.g., minAmount, maxAmount)
      if (key.startsWith('min')) {
        const field = key.replace('min', '').toLowerCase();
        filters[`${field}_gte`] = parseFloat(value);
      } else if (key.startsWith('max')) {
        const field = key.replace('max', '').toLowerCase();
        filters[`${field}_lte`] = parseFloat(value);
      } else {
        filters[key] = value;
      }
    }
  }
  
  return filters;
};

// ==================== OBJECT HELPERS ====================

export const omit = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> => {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
};

export const pick = <T extends Record<string, any>, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> => {
  const result: Partial<Pick<T, K>> = {};
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result as Pick<T, K>;
};

export const isObjectEmpty = (obj: object): boolean => {
  return Object.keys(obj).length === 0;
};

// ==================== LOGGING HELPERS ====================

export const logInfo = (message: string, meta?: any): void => {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'INFO',
    message,
    ...meta
  }));
};

export const logError = (message: string, error?: Error, meta?: any): void => {
  console.error(JSON.stringify({
    timestamp: new Date().toISOString(),
    level: 'ERROR',
    message,
    error: error?.message,
    stack: error?.stack,
    ...meta
  }));
};

export const logDebug = (message: string, meta?: any): void => {
  if (process.env.NODE_ENV === 'development') {
    console.debug(JSON.stringify({
      timestamp: new Date().toISOString(),
      level: 'DEBUG',
      message,
      ...meta
    }));
  }
};

// ==================== ENVIRONMENT HELPERS ====================

export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};

export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};

export const isTest = (): boolean => {
  return process.env.NODE_ENV === 'test';
};

export const getEnv = (key: string, defaultValue?: string): string => {
  const value = process.env[key];
  return value || defaultValue || '';
};

// ==================== AGGREGATION HELPERS ====================

export const groupBy = <T>(array: T[], key: keyof T): Record<string, T[]> => {
  return array.reduce((result, item) => {
    const groupKey = String(item[key]);
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {} as Record<string, T[]>);
};

export const sumBy = <T>(array: T[], key: keyof T): number => {
  return array.reduce((sum, item) => {
    const value = item[key];
    return sum + (typeof value === 'number' ? value : 0);
  }, 0);
};

export const averageBy = <T>(array: T[], key: keyof T): number => {
  if (array.length === 0) return 0;
  const total = sumBy(array, key);
  return total / array.length;
};

export const maxBy = <T>(array: T[], key: keyof T): T | null => {
  if (array.length === 0) return null;
  return array.reduce((max, item) => {
    const value = item[key];
    const maxValue = max[key];
    return (typeof value === 'number' && value > (maxValue as number)) ? item : max;
  }, array[0]);
};

export const minBy = <T>(array: T[], key: keyof T): T | null => {
  if (array.length === 0) return null;
  return array.reduce((min, item) => {
    const value = item[key];
    const minValue = min[key];
    return (typeof value === 'number' && value < (minValue as number)) ? item : min;
  }, array[0]);
};

// ==================== EXPORT DEFAULT ====================

export default {
  // Response helpers
  sendSuccess,
  sendError,
  sendCreated,
  sendNoContent,
  
  // Date helpers
  formatDate,
  getDateRange,
  getStartOfDay,
  getEndOfDay,
  getStartOfMonth,
  getEndOfMonth,
  
  // Number helpers
  formatCurrency,
  formatPercentage,
  roundToDecimals,
  calculatePercentage,
  
  // String helpers
  capitalize,
  truncate,
  slugify,
  generateRandomString,
  
  // Validation helpers
  isValidEmail,
  isValidPhoneNumber,
  isValidDate,
  isValidAmount,
  
  // Pagination helpers
  getPaginationParams,
  getPaginationMetadata,
  
  // Filter helpers
  cleanFilters,
  parseQueryFilters,
  
  // Object helpers
  omit,
  pick,
  isObjectEmpty,
  
  // Logging helpers
  logInfo,
  logError,
  logDebug,
  
  // Environment helpers
  isDevelopment,
  isProduction,
  isTest,
  getEnv,
  
  // Aggregation helpers
  groupBy,
  sumBy,
  averageBy,
  maxBy,
  minBy
};