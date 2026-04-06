import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { TransactionService } from '../services/transactionService';
import { TransactionType } from '../types';

const transactionService = new TransactionService();

export const createTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, type, category, date, description } = req.body;
    
    const transaction = await transactionService.createTransaction(
      req.user!.id,
      amount,
      type as TransactionType,
      category,
      new Date(date),
      description
    );
    
    res.status(201).json(transaction);
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({ error: 'Failed to create transaction' });
  }
};

export const getTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate, category, type } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const filters: any = {};
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);
    if (category) filters.category = category as string;
    if (type) filters.type = type as TransactionType;
    
    const result = await transactionService.getUserTransactions(
      req.user!.id,
      filters,
      page,
      limit
    );
    
    res.json({
      transactions: result.transactions,
      pagination: {
        page,
        limit,
        total: result.total,
        pages: Math.ceil(result.total / limit)
      }
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
};

export const getTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const transaction = await transactionService.getTransactionById(
      parseInt(req.params.id),
      req.user!.id
    );
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get transaction' });
  }
};

export const updateTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const transaction = await transactionService.updateTransaction(
      parseInt(req.params.id),
      req.user!.id,
      req.body
    );
    
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update transaction' });
  }
};

export const deleteTransaction = async (req: AuthRequest, res: Response) => {
  try {
    const deleted = await transactionService.deleteTransaction(
      parseInt(req.params.id),
      req.user!.id
    );
    
    if (!deleted) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
};