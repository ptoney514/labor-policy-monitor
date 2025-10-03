import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from project root FIRST before any other imports
dotenv.config({ path: path.join(__dirname, '../../.env') });
console.log('🔑 Loading .env from:', path.join(__dirname, '../../.env'));
console.log('🔑 API Key check:', process.env.ANTHROPIC_API_KEY ? `Loaded (${process.env.ANTHROPIC_API_KEY.substring(0, 20)}...)` : 'NOT LOADED');

import express from 'express';
import cors from 'cors';
import cron from 'node-cron';
import policyRoutes from './routes/policies.js';
import { initializeDatabase } from './models/database.js';
import { schedulePolicyMonitoring } from './services/scheduler.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();

// Routes
app.use('/api/policies', policyRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Labor Policy Monitor API is running' });
});

// Start policy monitoring scheduler
schedulePolicyMonitoring();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Monitoring employment law updates for Nebraska and Arizona`);
});
