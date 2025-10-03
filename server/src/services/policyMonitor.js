import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded (in case this file is imported before index.js runs)
dotenv.config({ path: path.join(__dirname, '../../../.env') });

import Anthropic from '@anthropic-ai/sdk';
import axios from 'axios';
import crypto from 'crypto';
import { addPolicy, getMonitoringSources, updateSourceLastChecked } from '../models/database.js';

// Lazy initialization - create client on first use to ensure API key is loaded
let anthropic = null;

function getAnthropicClient() {
  if (!anthropic) {
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY is not set in environment variables');
    }

    console.log(`🔑 Initializing Anthropic client with key: ${apiKey.substring(0, 20)}...`);
    anthropic = new Anthropic({ apiKey });
  }
  return anthropic;
}

// Cache to track content hashes and avoid re-analyzing unchanged pages
const contentHashCache = new Map();

export async function monitorPolicyUpdates() {
  console.log('🔍 Starting policy monitoring check...');

  const sources = getMonitoringSources();
  const results = {
    checked: 0,
    newPolicies: 0,
    errors: 0
  };

  for (const source of sources) {
    try {
      console.log(`Checking: ${source.name} (${source.jurisdiction})`);

      const updates = await fetchAndAnalyzePolicyUpdates(source);

      if (updates && updates.length > 0) {
        for (const update of updates) {
          try {
            addPolicy({
              ...update,
              source: source.name,
              jurisdiction: source.jurisdiction,
              status: 'new'
            });
            results.newPolicies++;
          } catch (error) {
            console.error(`Error adding policy: ${error.message}`);
          }
        }
      }

      updateSourceLastChecked(source.id);
      results.checked++;

    } catch (error) {
      console.error(`Error checking ${source.name}: ${error.message}`);
      results.errors++;
    }
  }

  console.log(`✅ Monitoring complete: ${results.checked} sources checked, ${results.newPolicies} new policies found`);
  return results;
}

async function fetchAndAnalyzePolicyUpdates(source) {
  try {
    // Fetch recent content from the source
    const response = await axios.get(source.url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LaborPolicyMonitor/1.0)'
      }
    });

    const htmlContent = response.data;

    // Create hash of content to detect changes
    const contentHash = crypto.createHash('md5').update(htmlContent).digest('hex');
    const cacheKey = `${source.id}-${source.url}`;

    // Skip if content hasn't changed since last check
    if (contentHashCache.has(cacheKey) && contentHashCache.get(cacheKey) === contentHash) {
      console.log(`  ⏭️  No changes detected, skipping AI analysis`);
      return [];
    }

    // Update cache with new hash
    contentHashCache.set(cacheKey, contentHash);

    // Use Claude to analyze the page for relevant employment law updates
    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2000,
      temperature: 0,
      system: `You are a labor and employment law monitoring agent. Your job is to extract recent employment law updates, policy changes, and regulatory announcements from web content.

Focus on:
- New laws, regulations, or policy changes
- Court decisions affecting employment law
- Agency guidance or interpretations
- Compliance deadlines
- Changes to wages, discrimination, leave, safety, or worker rights

For each update found, return a JSON array with objects containing:
- title: Brief title of the update
- description: 2-3 sentence summary
- category: One of [wages, discrimination, leave, safety, hiring, termination, benefits, other]
- effective_date: Date if mentioned (YYYY-MM-DD format or null)
- url: Direct link to the update if available
- content: Full details of the update
- impact_level: high, medium, or low based on how significantly this affects employers

Only include updates from the last 30 days. If no recent updates are found, return an empty array.`,
      messages: [{
        role: 'user',
        content: `Analyze this web page from ${source.name} and extract any recent employment law updates relevant to ${source.jurisdiction}:\n\n${htmlContent.substring(0, 25000)}`
      }]
    });

    const responseText = message.content[0].text;

    // Extract JSON from the response
    const jsonMatch = responseText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const updates = JSON.parse(jsonMatch[0]);
      return updates;
    }

    return [];

  } catch (error) {
    console.error(`Error analyzing ${source.name}: ${error.message}`);
    return [];
  }
}

export async function analyzeComplianceGap(policyDocument, jurisdictions = ['nebraska', 'arizona']) {
  try {
    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8000,
      temperature: 0,
      system: `You are a labor and employment law compliance expert. Analyze HR policies and identify compliance gaps against federal and state employment laws.

Your analysis should:
1. Identify missing required policies
2. Flag outdated or insufficient provisions
3. Note conflicts between jurisdictions
4. Prioritize issues by risk level (high/medium/low)
5. Provide specific, actionable recommendations

Consider federal laws (Title VII, ADA, FMLA, FLSA, NLRA, OSHA) and state-specific requirements for the specified jurisdictions.`,
      messages: [{
        role: 'user',
        content: `Analyze this HR policy document for compliance with federal law and laws in ${jurisdictions.join(' and ')}:\n\n${policyDocument}`
      }]
    });

    return message.content[0].text;

  } catch (error) {
    console.error('Error analyzing compliance gap:', error);
    throw error;
  }
}
