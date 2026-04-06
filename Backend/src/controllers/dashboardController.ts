import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { DashboardService } from '../services/dashboardService';

const dashboardService = new DashboardService();

export const getDashboardSummary = async (req: AuthRequest, res: Response) => {
  try {
    const summary = await dashboardService.getDashboardSummary(req.user!.id);
    res.json(summary);
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ error: 'Failed to get dashboard summary' });
  }
};

export const getCategoryBreakdown = async (req: AuthRequest, res: Response) => {
  try {
    const { type } = req.query;
    const breakdown = await dashboardService.getCategoryBreakdown(
      req.user!.id,
      type as any
    );
    res.json(breakdown);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get category breakdown' });
  }
};