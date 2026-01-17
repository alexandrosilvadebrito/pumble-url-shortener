import { App, start, JsonFileTokenStore } from 'pumble-sdk';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { urlShortenerCommands } from './commands/urlShortener';
import { urlShortenerEvents } from './events/urlEvents';
import { createApiRouter } from './api/routes';
import { initDatabase } from './db/database';

dotenv.config();

const PORT = process.env.PORT || 3000;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

async function main() {
  // Initialize database
  const db = initDatabase();

  // Create Express app for API and redirect handling
  const expressApp = express();
  expressApp.use(cors());
  expressApp.use(express.json());

  // API routes for frontend dashboard
  expressApp.use('/api', createApiRouter(db));

  // Short URL redirect handler
  expressApp.get('/s/:shortCode', (req, res) => {
    const { shortCode } = req.params;
    const result = db
      .prepare('SELECT original_url FROM urls WHERE short_code = ?')
      .get(shortCode) as { original_url: string } | undefined;

    if (result) {
      // Increment click count
      db.prepare(
        'UPDATE urls SET clicks = clicks + 1, last_clicked_at = CURRENT_TIMESTAMP WHERE short_code = ?'
      ).run(shortCode);
      res.redirect(301, result.original_url);
    } else {
      res.status(404).json({ error: 'Short URL not found' });
    }
  });

  // Start Express server
  expressApp.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Configure Pumble App
  const pumbleApp: App = {
    // Slash commands for URL shortening
    slashCommands: urlShortenerCommands(db, BASE_URL),

    // Event handlers for automatic URL detection
    events: urlShortenerEvents(db, BASE_URL),

    // Token storage for API access
    tokenStore: new JsonFileTokenStore('./tokens.json'),

    // OAuth redirect configuration
    redirect: { enable: true },

    // Messages
    offlineMessage: 'URL Shortener is temporarily unavailable. Please try again later.',
    welcomeMessage:
      'Thanks for installing URL Shortener! Use /shorten <url> to create short links.',
  };

  // Start Pumble addon
  try {
    const addon = await start(pumbleApp);
    console.log('Pumble URL Shortener addon started successfully!');
  } catch (error) {
    console.error('Failed to start Pumble addon:', error);
  }
}

main().catch(console.error);
