# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Labor Policy Monitor is a full-stack web application that uses Claude AI to monitor and analyze employment law updates for Nebraska and Arizona. It automatically scrapes policy sources, uses Claude to extract relevant updates, and provides a dashboard for tracking compliance actions.

## Development Commands

### Running the Application
- `npm run dev` - Start both frontend (port 5173) and backend (port 3001) concurrently
- `npm run dev:client` - Start Vite dev server only
- `npm run dev:server` - Start backend API with nodemon (auto-reload)

### Build and Deployment
- `npm run build` - Build frontend for production (outputs to `dist/`)
- `npm run server` - Run backend in production mode
- `npm run preview` - Preview production build

### Code Quality
- `npm run lint` - Run ESLint on all JS/JSX files

## Architecture

### Stack
- **Frontend**: React 19 + Vite + Tailwind CSS v4
- **Backend**: Express.js + Node.js (ES modules)
- **Database**: SQLite via better-sqlite3 (synchronous API)
- **AI**: Anthropic Claude API (Sonnet 4.5)
- **Scheduling**: node-cron for daily automated checks

### Project Structure

```
src/                          # Frontend React application
├── components/               # React components (Header, Dashboard, PolicyList)
├── App.jsx                   # Main app with state and API integration
└── main.jsx                  # React entry point

server/
├── src/
│   ├── index.js             # Express server + middleware + cron initialization
│   ├── models/
│   │   └── database.js      # SQLite schema + database functions (synchronous)
│   ├── routes/
│   │   └── policies.js      # REST API endpoints
│   └── services/
│       ├── policyMonitor.js # Claude AI integration for scraping/analysis
│       └── scheduler.js     # Cron job scheduler (9 AM daily)
└── data/
    └── policies.db          # SQLite database (auto-created)
```

### Key Architecture Patterns

**Database**: Uses synchronous better-sqlite3 API throughout. All database functions in `models/database.js` are synchronous and return data directly (not promises).

**API Integration with Claude**:
- `policyMonitor.js` contains the Claude AI integration
- Uses `claude-sonnet-4-5-20250929` model
- Two main functions:
  - `monitorPolicyUpdates()`: Scrapes sources, sends HTML to Claude for analysis
  - `analyzeComplianceGap()`: Analyzes HR policy documents for compliance gaps
- System prompts are defined inline for labor law domain expertise

**Data Flow**:
1. Cron job triggers `monitorPolicyUpdates()` daily at 9 AM
2. Function fetches HTML from monitoring sources (DOL, EEOC, state agencies)
3. Sends HTML content to Claude API with structured prompt
4. Claude returns JSON array of policy updates
5. Updates are inserted into SQLite database
6. Frontend polls API and displays policies with filtering

**Frontend State Management**:
- Uses React hooks (no Redux/context)
- State lifted to `App.jsx` component
- Filter state controls API queries
- Manual refresh via "Check for Updates" button

### Database Schema

**policies table**:
- Core fields: title, description, source, jurisdiction, category
- Status tracking: status (new/reviewed/actionable), notes, reviewed_at
- Impact: impact_level (high/medium/low)
- Links: url, effective_date

**monitoring_sources table**:
- Defines sources to scrape (name, url, jurisdiction)
- Tracks last_checked timestamp
- Can be enabled/disabled via is_active flag

## Environment Configuration

Required `.env` file in root:
```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

## Important Implementation Details

### Claude API Usage
- Model: `claude-sonnet-4-5-20250929`
- Temperature: 0 (deterministic for structured data extraction)
- Max tokens: 4000 for monitoring, 8000 for compliance analysis
- System prompts define labor law expertise and JSON response format
- Responses are parsed with regex to extract JSON arrays

### Web Scraping
- Uses axios with 10-second timeout
- Sends User-Agent header to avoid blocks
- Truncates HTML to 50,000 characters before sending to Claude
- Error handling per source (one failure doesn't stop others)

### Cron Schedule
- Daily at 9:00 AM: `'0 9 * * *'`
- Initialized in `server/src/index.js` via `schedulePolicyMonitoring()`
- Manual trigger available via POST `/api/policies/check-updates`

### API Endpoints
- `GET /api/policies` - List policies (query params: jurisdiction, status, category, limit)
- `GET /api/policies/stats` - Aggregated statistics
- `POST /api/policies` - Manually add policy
- `PATCH /api/policies/:id/status` - Update status and notes
- `GET /api/policies/sources` - List monitoring sources
- `POST /api/policies/check-updates` - Trigger manual update check
- `POST /api/policies/analyze-compliance` - Analyze HR document (body: policyDocument, jurisdictions)

### Frontend-Backend Communication
- Frontend hardcoded to `http://localhost:3001/api`
- CORS enabled for all origins in development
- All API responses follow format: `{ success: boolean, data: any, error?: string }`

## Common Development Tasks

### Adding a New Monitoring Source
1. Insert into `monitoring_sources` table (or add to default sources in `database.js`)
2. Ensure URL is accessible and returns HTML
3. Claude will automatically analyze content on next check

### Modifying Claude Analysis Logic
- Edit system prompts in `policyMonitor.js`
- Adjust JSON schema expectations in prompt
- Update response parsing logic if changing output format

### Testing Policy Updates Locally
- Use POST `/api/policies/check-updates` endpoint
- Check server logs for Claude API responses
- Verify new policies appear in database and frontend

### Database Queries
- Database is synchronous - use `db.prepare().all()` or `.run()`
- No migrations - schema created on first run in `initializeDatabase()`
- Direct SQL queries in `models/database.js`

### Running Single Backend or Frontend
- Backend only: `npm run dev:server` (API on port 3001)
- Frontend only: `npm run dev:client` (requires backend running separately)
- Both: `npm run dev` (recommended)
