import type { App } from 'pumble-sdk';
import type Database from 'better-sqlite3';
import { UrlShortenerService } from '../services/urlShortener';

type EventConfig = NonNullable<App['events']>;

// Minimum URL length to trigger auto-shorten suggestion
const MIN_URL_LENGTH = 50;

export function urlShortenerEvents(
  db: Database.Database,
  baseUrl: string
): EventConfig {
  const urlService = new UrlShortenerService(db, baseUrl);

  return [
    {
      name: 'NEW_MESSAGE',
      handler: async (ctx) => {
        const message = ctx.payload.body?.tx || '';

        // Skip if message is from the bot itself
        if (ctx.payload.body?.authorType === 'BOT') {
          return;
        }

        // Extract URLs from the message
        const urls = urlService.extractUrls(message);

        // Filter for long URLs that might benefit from shortening
        const longUrls = urls.filter((url) => url.length >= MIN_URL_LENGTH);

        if (longUrls.length === 0) {
          return;
        }

        // Check if any of these URLs are already shortened
        const unshortenedUrls: string[] = [];
        for (const url of longUrls) {
          // Check if URL already exists in our database
          const existing = db
            .prepare(
              'SELECT short_code FROM urls WHERE original_url = ? AND workspace_id = ?'
            )
            .get(url, ctx.payload.workspaceId) as { short_code: string } | undefined;

          if (!existing) {
            unshortenedUrls.push(url);
          }
        }

        if (unshortenedUrls.length === 0) {
          return;
        }

        // Send ephemeral suggestion to the user
        let suggestionMessage =
          '**Tip:** I noticed some long URLs in your message. Would you like to shorten them?\n\n';

        unshortenedUrls.slice(0, 3).forEach((url, index) => {
          const truncatedUrl =
            url.length > 60 ? url.substring(0, 60) + '...' : url;
          suggestionMessage += `${index + 1}. \`${truncatedUrl}\`\n`;
        });

        suggestionMessage +=
          '\nUse `/shorten <url>` to create a short link!';

        // Send as ephemeral message (only visible to the user)
        await ctx.say(suggestionMessage);
      },
    },
  ];
}
