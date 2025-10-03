# Quick Start Guide

## Get Up and Running in 5 Minutes

### Step 1: Set Up Environment

```bash
cd /Users/pernelltoney/Projects/02-development/labor-policy-monitor
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
PORT=3001
```

### Step 2: Start the Application

```bash
npm run dev
```

This starts:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

### Step 3: First Run

1. Open http://localhost:5173 in your browser
2. Click **"Check for Updates"** button
3. Wait 1-2 minutes while the system scans for policy updates
4. View your policy dashboard!

## What You'll See

### Dashboard Cards
- **Total Updates**: All policies in your database
- **New**: Unreviewed policies (yellow)
- **Reviewed**: Policies you've looked at (green)
- **Actionable**: Policies requiring action (red)

### Policy Cards
Each policy shows:
- Impact level (High/Medium/Low)
- Current status
- Jurisdiction (Federal/Nebraska/Arizona)
- Title and description
- Click "More" for full details

### Manage Policies

1. **Change Status**: Use the dropdown on each policy
2. **Add Notes**: When marking as "Actionable", you can add notes
3. **Filter View**: Use filters at top to show specific jurisdictions or statuses

## Daily Automated Checks

The system automatically checks for new policies every day at 9:00 AM. You can also manually trigger checks anytime with the "Check for Updates" button.

## Troubleshooting

**No policies showing?**
- Make sure you clicked "Check for Updates"
- Check console for errors
- Verify your API key is set correctly in `.env`

**Backend not starting?**
- Make sure port 3001 is available
- Check that all dependencies installed: `npm install`

**Frontend not connecting?**
- Verify backend is running on port 3001
- Check browser console for CORS errors

## Next Steps

- Review all "New" policies and mark them as "Reviewed" or "Actionable"
- Add notes to actionable items with what needs to be done
- Set up the app to run daily and check in each morning
- Consider adding more monitoring sources in the database
