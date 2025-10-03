# Labor Policy Monitor

A web-based tool for monitoring employment law updates in Nebraska and Arizona using AI-powered analysis with Claude.

## Features

- 🔍 **Automated Monitoring**: Daily checks of federal and state employment law sources
- 📊 **Dashboard**: Visual overview of policy updates and their status
- 🏛️ **Multi-Jurisdiction**: Tracks federal, Nebraska, and Arizona employment laws
- 🎯 **Impact Assessment**: Policies categorized by impact level (high/medium/low)
- ✅ **Status Tracking**: Mark policies as new, reviewed, or actionable
- 📝 **Notes & Documentation**: Add notes to track actions taken on each update

## Tech Stack

- **Frontend**: Vite + React + Tailwind CSS
- **Backend**: Express.js + Node.js
- **Database**: SQLite (better-sqlite3)
- **AI**: Claude API (Anthropic)
- **Scheduling**: node-cron

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- Anthropic API key ([get one here](https://console.anthropic.com/))

### 2. Installation

```bash
# Navigate to the project directory
cd labor-policy-monitor

# Dependencies are already installed, but if needed:
npm install
```

### 3. Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=your_actual_api_key_here
PORT=3001
```

### 4. Running the Application

Start both frontend and backend:

```bash
npm run dev
```

This will start:
- Frontend (Vite): http://localhost:5173
- Backend API: http://localhost:3001

### 5. First Time Setup

1. Open the app in your browser: http://localhost:5173
2. Click "Check for Updates" to perform the first policy scan
3. The system will analyze employment law sources and populate your database

## Usage

### Dashboard Overview

The dashboard shows:
- Total policy updates in the system
- Count of new, reviewed, and actionable policies
- Breakdown by jurisdiction (Federal/Nebraska/Arizona)
- Breakdown by impact level (High/Medium/Low)

### Policy Management

**Filter Policies**: Use the dropdown menus to filter by:
- Jurisdiction (All/Federal/Nebraska/Arizona)
- Status (All/New/Reviewed/Actionable)

**Update Status**: Click the status dropdown on any policy to mark it as:
- **New**: Unreviewed update
- **Reviewed**: You've reviewed but no action needed yet
- **Actionable**: Requires action (prompts for notes)

**View Details**: Click "More" to expand policy details including:
- Full content
- Source URL
- Effective date
- Your notes (if added)

### Automated Monitoring

The system automatically checks for new policy updates daily at 9:00 AM. You can also trigger manual checks by clicking "Check for Updates" in the header.

## Monitored Sources

### Federal
- U.S. Department of Labor (DOL)
- Equal Employment Opportunity Commission (EEOC)

### Nebraska
- Nebraska Department of Labor

### Arizona
- Arizona Industrial Commission

## API Endpoints

- `GET /api/policies` - Get all policies (supports filters)
- `GET /api/policies/stats` - Get policy statistics
- `POST /api/policies` - Add a new policy manually
- `PATCH /api/policies/:id/status` - Update policy status
- `GET /api/policies/sources` - Get monitoring sources
- `POST /api/policies/check-updates` - Trigger manual policy check
- `POST /api/policies/analyze-compliance` - Analyze HR policy document

## Future Enhancements

Potential features to add:
- Email notifications for high-impact updates
- Policy comparison tool
- Compliance gap analysis for your HR policies
- PDF export of policy summaries
- Advanced search and filtering
- Integration with HR management systems
- Multi-user support with authentication

## Development

### Project Structure

```
labor-policy-monitor/
├── src/                    # Frontend React app
│   ├── components/         # React components
│   ├── App.jsx            # Main app component
│   └── index.css          # Tailwind styles
├── server/                # Backend API
│   ├── src/
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── models/        # Database models
│   │   └── index.js       # Server entry point
│   └── data/              # SQLite database
├── package.json
└── README.md
```

### Available Scripts

- `npm run dev` - Start both frontend and backend
- `npm run dev:client` - Start frontend only
- `npm run dev:server` - Start backend only
- `npm run build` - Build frontend for production
- `npm run server` - Run backend in production mode

## Troubleshooting

**Database not initializing**: The database is created automatically on first run. Check that the `server/data/` directory exists.

**API connection errors**: Ensure the backend is running on port 3001 and there are no firewall issues.

**No policies found**: Click "Check for Updates" to run the first scan. This may take a few minutes.

## License

Private use only.
