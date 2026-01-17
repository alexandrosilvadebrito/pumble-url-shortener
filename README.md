# Pumble URL Shortener

A Pumble add-on that integrates URL shortening service directly into your workspace. Shorten long URLs, track clicks, and manage links without leaving Pumble.

![Dark Theme Dashboard](https://img.shields.io/badge/UI-Dark%20Theme-1a1a24?style=flat-square)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white)

## Features

### Slash Commands
Shorten URLs directly in Pumble without leaving your conversation:
- `/shorten <url> [custom-code]` - Create a short URL
- `/myurls` - List your shortened URLs
- `/urlstats <code>` - Get statistics for a URL
- `/deleteurl <code>` - Delete a shortened URL
- `/urlhelp` - Show help

### Web Dashboard
Modern dark-themed dashboard with professional UI:
- **Analytics Overview** - Total URLs, clicks, and performance metrics
- **URL Management** - View, copy, and delete shortened URLs
- **Quick Create** - Generate short links with optional custom codes
- **Click Tracking** - Monitor link performance over time

### Smart Features
- **Auto-detection** - Bot suggests shortening long URLs in messages
- **Custom Codes** - Create memorable short links
- **Click Analytics** - Track every redirect

## Screenshots

The dashboard features a professional dark theme with:
- Clean navigation with SVG icons
- Stats cards with colored accents
- Responsive data tables
- Toast notifications for actions
- Form validation with helpful hints

## Project Structure

```
pumble-url-shortener/
├── packages/
│   ├── backend/                 # Node.js + Pumble SDK
│   │   ├── src/
│   │   │   ├── api/             # REST API routes
│   │   │   ├── commands/        # Slash command handlers
│   │   │   ├── db/              # SQLite database
│   │   │   ├── events/          # Pumble event handlers
│   │   │   └── services/        # URL shortening logic
│   │   ├── manifest.json        # Pumble app manifest
│   │   └── .env.example         # Environment template
│   └── frontend/                # React + Vite
│       └── src/
│           ├── api/             # API client
│           ├── components/      # Layout, Icons
│           └── pages/           # Dashboard, UrlList, CreateUrl
├── package.json                 # Workspace root
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Node.js, Express, TypeScript |
| **Pumble Integration** | pumble-sdk |
| **Frontend** | React 18, React Router, Vite |
| **Database** | SQLite (better-sqlite3) |
| **URL Generation** | nanoid |
| **Styling** | CSS Variables, Dark Theme |

## Prerequisites

- Node.js 18+
- npm 9+
- Pumble workspace with admin access

## Installation

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cd packages/backend
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Server Configuration
PORT=3000
BASE_URL=https://your-domain.com

# Database
DATABASE_PATH=./data/urls.db

# Pumble App Configuration
PUMBLE_APP_ID=your_app_id
PUMBLE_APP_SECRET=your_app_secret
PUMBLE_SIGNING_SECRET=your_signing_secret
```

### 3. Register Pumble App

1. Go to the [Pumble Developer Portal](https://dev-docs.marketplace.cake.com)
2. Create a new app
3. Configure OAuth redirect URL: `https://your-domain.com/redirect`
4. Add the following scopes:
   - `messages:read`
   - `messages:write`
5. Copy App ID and Secret to your `.env` file

## Development

Run both backend and frontend in development mode:

```bash
npm run dev
```

Or run separately:

```bash
# Backend only (port 3000)
npm run dev:backend

# Frontend only (port 5173)
npm run dev:frontend
```

For local development with Pumble, use the Pumble CLI:

```bash
cd packages/backend
npx pumble dev
```

This creates a tunnel and syncs your manifest automatically.

## Production Build

```bash
npm run build
npm start
```

## API Reference

### URLs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/urls` | List all URLs (paginated) |
| `GET` | `/api/urls/:code` | Get URL details |
| `POST` | `/api/urls` | Create short URL |
| `DELETE` | `/api/urls/:code` | Delete URL |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics` | Get analytics summary |

### Redirects

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/s/:code` | Redirect to original URL |

### Example: Create Short URL

```bash
curl -X POST http://localhost:3000/api/urls \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/very/long/url",
    "customCode": "my-link"
  }'
```

Response:
```json
{
  "success": true,
  "data": {
    "shortCode": "my-link",
    "shortUrl": "http://localhost:3000/s/my-link",
    "originalUrl": "https://example.com/very/long/url",
    "isNew": true
  }
}
```

## Slash Commands Reference

### `/shorten <url> [custom-code]`
Create a shortened URL.

```
/shorten https://example.com/very/long/path/to/resource
```

With custom code:
```
/shorten https://example.com/docs my-docs
```

### `/myurls`
List your recently created short URLs with click counts.

### `/urlstats <code>`
View detailed statistics for a specific short URL.

```
/urlstats my-docs
```

### `/deleteurl <code>`
Delete a short URL you created.

```
/deleteurl my-docs
```

### `/urlhelp`
Display help information for all available commands.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `BASE_URL` | Public URL for short links | `http://localhost:3000` |
| `DATABASE_PATH` | SQLite database path | `./data/urls.db` |
| `PUMBLE_APP_ID` | Pumble App ID | - |
| `PUMBLE_APP_SECRET` | Pumble App Secret | - |
| `PUMBLE_SIGNING_SECRET` | Pumble Signing Secret | - |

## License

MIT
