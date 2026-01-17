import { nanoid } from 'nanoid';
import type Database from 'better-sqlite3';
import type { UrlRecord } from '../db/database';

export class UrlShortenerService {
  private db: Database.Database;
  private baseUrl: string;

  constructor(db: Database.Database, baseUrl: string) {
    this.db = db;
    this.baseUrl = baseUrl;
  }

  /**
   * Create a shortened URL
   */
  createShortUrl(
    originalUrl: string,
    options: {
      workspaceId?: string;
      userId?: string;
      channelId?: string;
      customCode?: string;
    } = {}
  ): { shortCode: string; shortUrl: string; isNew: boolean } {
    // Validate URL
    if (!this.isValidUrl(originalUrl)) {
      throw new Error('Invalid URL provided');
    }

    // Check if URL already exists for this workspace
    if (options.workspaceId) {
      const existing = this.db
        .prepare(
          'SELECT short_code FROM urls WHERE original_url = ? AND workspace_id = ?'
        )
        .get(originalUrl, options.workspaceId) as { short_code: string } | undefined;

      if (existing) {
        return {
          shortCode: existing.short_code,
          shortUrl: `${this.baseUrl}/s/${existing.short_code}`,
          isNew: false,
        };
      }
    }

    // Generate or use custom short code
    const shortCode = options.customCode || nanoid(8);

    // Check for collision
    const collision = this.db
      .prepare('SELECT id FROM urls WHERE short_code = ?')
      .get(shortCode);

    if (collision) {
      if (options.customCode) {
        throw new Error('Custom short code already exists');
      }
      // Regenerate if collision (very rare with nanoid)
      return this.createShortUrl(originalUrl, options);
    }

    // Insert new URL
    this.db
      .prepare(
        `INSERT INTO urls (short_code, original_url, workspace_id, user_id, channel_id)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        shortCode,
        originalUrl,
        options.workspaceId || null,
        options.userId || null,
        options.channelId || null
      );

    return {
      shortCode,
      shortUrl: `${this.baseUrl}/s/${shortCode}`,
      isNew: true,
    };
  }

  /**
   * Get URL info by short code
   */
  getUrlInfo(shortCode: string): UrlRecord | null {
    return this.db
      .prepare('SELECT * FROM urls WHERE short_code = ?')
      .get(shortCode) as UrlRecord | undefined || null;
  }

  /**
   * Get all URLs for a workspace
   */
  getWorkspaceUrls(
    workspaceId: string,
    options: { limit?: number; offset?: number } = {}
  ): { urls: UrlRecord[]; total: number } {
    const limit = options.limit || 50;
    const offset = options.offset || 0;

    const urls = this.db
      .prepare(
        `SELECT * FROM urls
         WHERE workspace_id = ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(workspaceId, limit, offset) as UrlRecord[];

    const total = this.db
      .prepare('SELECT COUNT(*) as count FROM urls WHERE workspace_id = ?')
      .get(workspaceId) as { count: number };

    return { urls, total: total.count };
  }

  /**
   * Get all URLs created by a user
   */
  getUserUrls(
    userId: string,
    options: { limit?: number; offset?: number } = {}
  ): { urls: UrlRecord[]; total: number } {
    const limit = options.limit || 50;
    const offset = options.offset || 0;

    const urls = this.db
      .prepare(
        `SELECT * FROM urls
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(userId, limit, offset) as UrlRecord[];

    const total = this.db
      .prepare('SELECT COUNT(*) as count FROM urls WHERE user_id = ?')
      .get(userId) as { count: number };

    return { urls, total: total.count };
  }

  /**
   * Delete a shortened URL
   */
  deleteUrl(shortCode: string, userId?: string): boolean {
    let stmt;
    if (userId) {
      stmt = this.db.prepare(
        'DELETE FROM urls WHERE short_code = ? AND user_id = ?'
      );
      const result = stmt.run(shortCode, userId);
      return result.changes > 0;
    } else {
      stmt = this.db.prepare('DELETE FROM urls WHERE short_code = ?');
      const result = stmt.run(shortCode);
      return result.changes > 0;
    }
  }

  /**
   * Get analytics for a workspace
   */
  getWorkspaceAnalytics(workspaceId: string): {
    totalUrls: number;
    totalClicks: number;
    topUrls: UrlRecord[];
  } {
    const totalUrls = this.db
      .prepare('SELECT COUNT(*) as count FROM urls WHERE workspace_id = ?')
      .get(workspaceId) as { count: number };

    const totalClicks = this.db
      .prepare('SELECT SUM(clicks) as sum FROM urls WHERE workspace_id = ?')
      .get(workspaceId) as { sum: number | null };

    const topUrls = this.db
      .prepare(
        `SELECT * FROM urls
         WHERE workspace_id = ?
         ORDER BY clicks DESC
         LIMIT 10`
      )
      .all(workspaceId) as UrlRecord[];

    return {
      totalUrls: totalUrls.count,
      totalClicks: totalClicks.sum || 0,
      topUrls,
    };
  }

  /**
   * Extract URLs from text
   */
  extractUrls(text: string): string[] {
    const urlRegex = /https?:\/\/[^\s<>"{}|\\^`[\]]+/gi;
    const matches = text.match(urlRegex) || [];
    return matches.filter((url) => this.isValidUrl(url));
  }

  /**
   * Validate URL
   */
  private isValidUrl(urlString: string): boolean {
    try {
      const url = new URL(urlString);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }
}
