import { Router } from 'express';
import type { Request, Response } from 'express';
import type Database from 'better-sqlite3';
import { UrlShortenerService } from '../services/urlShortener';

export function createApiRouter(db: Database.Database): Router {
  const router = Router();
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  const urlService = new UrlShortenerService(db, baseUrl);

  // Get all URLs (with pagination)
  router.get('/urls', (req: Request, res: Response) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = parseInt(req.query.offset as string) || 0;
      const workspaceId = req.query.workspaceId as string;
      const userId = req.query.userId as string;

      let result;
      if (userId) {
        result = urlService.getUserUrls(userId, { limit, offset });
      } else if (workspaceId) {
        result = urlService.getWorkspaceUrls(workspaceId, { limit, offset });
      } else {
        // Return all URLs if no filter
        const urls = db
          .prepare('SELECT * FROM urls ORDER BY created_at DESC LIMIT ? OFFSET ?')
          .all(limit, offset);
        const total = db
          .prepare('SELECT COUNT(*) as count FROM urls')
          .get() as { count: number };
        result = { urls, total: total.count };
      }

      res.json({
        success: true,
        data: result.urls,
        pagination: {
          limit,
          offset,
          total: result.total,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  // Get single URL info
  router.get('/urls/:shortCode', (req: Request, res: Response) => {
    try {
      const { shortCode } = req.params;
      const urlInfo = urlService.getUrlInfo(shortCode);

      if (!urlInfo) {
        res.status(404).json({
          success: false,
          error: 'URL not found',
        });
        return;
      }

      res.json({
        success: true,
        data: urlInfo,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  // Create shortened URL
  router.post('/urls', (req: Request, res: Response) => {
    try {
      const { url, customCode, workspaceId, userId, channelId } = req.body;

      if (!url) {
        res.status(400).json({
          success: false,
          error: 'URL is required',
        });
        return;
      }

      const result = urlService.createShortUrl(url, {
        customCode,
        workspaceId,
        userId,
        channelId,
      });

      res.status(result.isNew ? 201 : 200).json({
        success: true,
        data: {
          shortCode: result.shortCode,
          shortUrl: result.shortUrl,
          originalUrl: url,
          isNew: result.isNew,
        },
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create short URL',
      });
    }
  });

  // Delete URL
  router.delete('/urls/:shortCode', (req: Request, res: Response) => {
    try {
      const { shortCode } = req.params;
      const userId = req.query.userId as string;

      const deleted = urlService.deleteUrl(shortCode, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: 'URL not found or you do not have permission to delete it',
        });
        return;
      }

      res.json({
        success: true,
        message: 'URL deleted successfully',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  // Get analytics
  router.get('/analytics', (req: Request, res: Response) => {
    try {
      const workspaceId = req.query.workspaceId as string;

      if (!workspaceId) {
        // Global analytics
        const totalUrls = db
          .prepare('SELECT COUNT(*) as count FROM urls')
          .get() as { count: number };
        const totalClicks = db
          .prepare('SELECT SUM(clicks) as sum FROM urls')
          .get() as { sum: number | null };
        const topUrls = db
          .prepare('SELECT * FROM urls ORDER BY clicks DESC LIMIT 10')
          .all();

        res.json({
          success: true,
          data: {
            totalUrls: totalUrls.count,
            totalClicks: totalClicks.sum || 0,
            topUrls,
          },
        });
        return;
      }

      const analytics = urlService.getWorkspaceAnalytics(workspaceId);
      res.json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      });
    }
  });

  // Health check
  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
