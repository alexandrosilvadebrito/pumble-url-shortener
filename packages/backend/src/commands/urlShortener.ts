import type { App } from 'pumble-sdk';
import type Database from 'better-sqlite3';
import { UrlShortenerService } from '../services/urlShortener';

type SlashCommandConfig = NonNullable<App['slashCommands']>;

export function urlShortenerCommands(
  db: Database.Database,
  baseUrl: string
): SlashCommandConfig {
  const urlService = new UrlShortenerService(db, baseUrl);

  return [
    {
      command: '/shorten',
      description: 'Shorten a URL. Usage: /shorten <url> [custom-code]',
      handler: async (ctx) => {
        await ctx.ack();

        const text = ctx.payload.text?.trim() || '';
        const parts = text.split(/\s+/);
        const url = parts[0];
        const customCode = parts[1];

        if (!url) {
          await ctx.say(
            '**Usage:** `/shorten <url> [custom-code]`\n\nExample: `/shorten https://example.com/very/long/url my-link`'
          );
          return;
        }

        try {
          const result = urlService.createShortUrl(url, {
            workspaceId: ctx.payload.workspaceId,
            userId: ctx.payload.userId,
            channelId: ctx.payload.channelId,
            customCode: customCode || undefined,
          });

          if (result.isNew) {
            await ctx.say(
              `**URL Shortened!**\n\nOriginal: ${url}\nShort URL: ${result.shortUrl}`,
              'in_channel'
            );
          } else {
            await ctx.say(
              `**URL already shortened!**\n\nShort URL: ${result.shortUrl}`
            );
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Failed to shorten URL';
          await ctx.say(`**Error:** ${message}`);
        }
      },
    },
    {
      command: '/myurls',
      description: 'List your shortened URLs',
      handler: async (ctx) => {
        await ctx.ack();

        const { urls, total } = urlService.getUserUrls(ctx.payload.userId, {
          limit: 10,
        });

        if (urls.length === 0) {
          await ctx.say(
            "You haven't created any short URLs yet. Use `/shorten <url>` to create one!"
          );
          return;
        }

        let message = `**Your Shortened URLs** (showing ${urls.length} of ${total})\n\n`;
        urls.forEach((url, index) => {
          message += `${index + 1}. \`${url.short_code}\` → ${url.original_url}\n`;
          message += `   Clicks: ${url.clicks} | Created: ${new Date(url.created_at).toLocaleDateString()}\n\n`;
        });

        await ctx.say(message);
      },
    },
    {
      command: '/urlstats',
      description: 'Get statistics for a shortened URL. Usage: /urlstats <short-code>',
      handler: async (ctx) => {
        await ctx.ack();

        const shortCode = ctx.payload.text?.trim();

        if (!shortCode) {
          await ctx.say('**Usage:** `/urlstats <short-code>`');
          return;
        }

        const urlInfo = urlService.getUrlInfo(shortCode);

        if (!urlInfo) {
          await ctx.say(`**Error:** Short code \`${shortCode}\` not found.`);
          return;
        }

        const message = `**URL Statistics**\n\n` +
          `**Short Code:** \`${urlInfo.short_code}\`\n` +
          `**Short URL:** ${baseUrl}/s/${urlInfo.short_code}\n` +
          `**Original URL:** ${urlInfo.original_url}\n` +
          `**Total Clicks:** ${urlInfo.clicks}\n` +
          `**Created:** ${new Date(urlInfo.created_at).toLocaleString()}\n` +
          (urlInfo.last_clicked_at
            ? `**Last Clicked:** ${new Date(urlInfo.last_clicked_at).toLocaleString()}`
            : '**Last Clicked:** Never');

        await ctx.say(message);
      },
    },
    {
      command: '/deleteurl',
      description: 'Delete a shortened URL. Usage: /deleteurl <short-code>',
      handler: async (ctx) => {
        await ctx.ack();

        const shortCode = ctx.payload.text?.trim();

        if (!shortCode) {
          await ctx.say('**Usage:** `/deleteurl <short-code>`');
          return;
        }

        const deleted = urlService.deleteUrl(shortCode, ctx.payload.userId);

        if (deleted) {
          await ctx.say(`**Success:** Short URL \`${shortCode}\` has been deleted.`);
        } else {
          await ctx.say(
            `**Error:** Could not delete \`${shortCode}\`. Make sure you own this URL.`
          );
        }
      },
    },
    {
      command: '/urlhelp',
      description: 'Show URL Shortener help',
      handler: async (ctx) => {
        await ctx.ack();

        const message = `**URL Shortener Commands**\n\n` +
          `**/shorten <url> [custom-code]** - Shorten a URL\n` +
          `**/myurls** - List your shortened URLs\n` +
          `**/urlstats <short-code>** - Get statistics for a URL\n` +
          `**/deleteurl <short-code>** - Delete a shortened URL\n` +
          `**/urlhelp** - Show this help message\n\n` +
          `**Tip:** The bot can also auto-detect and offer to shorten long URLs in your messages!`;

        await ctx.say(message);
      },
    },
  ];
}
