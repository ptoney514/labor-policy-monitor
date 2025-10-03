import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { parsePolicySites } from '../utils/parsePolicySites.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../data/policies.db');
const db = new Database(dbPath);

export function initializeDatabase() {
  // Create policies table
  db.exec(`
    CREATE TABLE IF NOT EXISTS policies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      source TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      category TEXT,
      effective_date TEXT,
      url TEXT,
      content TEXT,
      impact_level TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'new',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      reviewed_at DATETIME,
      notes TEXT
    )
  `);

  // Create monitoring_sources table
  db.exec(`
    CREATE TABLE IF NOT EXISTS monitoring_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      url TEXT NOT NULL,
      jurisdiction TEXT NOT NULL,
      last_checked DATETIME,
      is_active BOOLEAN DEFAULT 1
    )
  `);

  // Sync monitoring sources from policy-sites.md
  syncMonitoringSources();

  console.log('✅ Database initialized successfully');
}

export function getPolicies(filters = {}) {
  let query = 'SELECT * FROM policies WHERE 1=1';
  const params = [];

  if (filters.jurisdiction) {
    query += ' AND jurisdiction = ?';
    params.push(filters.jurisdiction);
  }

  if (filters.status) {
    query += ' AND status = ?';
    params.push(filters.status);
  }

  if (filters.category) {
    query += ' AND category = ?';
    params.push(filters.category);
  }

  query += ' ORDER BY created_at DESC';

  if (filters.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
  }

  const stmt = db.prepare(query);
  return stmt.all(...params);
}

export function addPolicy(policy) {
  const stmt = db.prepare(`
    INSERT INTO policies (
      title, description, source, jurisdiction, category,
      effective_date, url, content, impact_level, status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  return stmt.run(
    policy.title,
    policy.description,
    policy.source,
    policy.jurisdiction,
    policy.category,
    policy.effective_date,
    policy.url,
    policy.content,
    policy.impact_level || 'medium',
    policy.status || 'new'
  );
}

export function updatePolicyStatus(id, status, notes = null) {
  const stmt = db.prepare(`
    UPDATE policies
    SET status = ?, notes = ?, reviewed_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  return stmt.run(status, notes, id);
}

export function getMonitoringSources() {
  const stmt = db.prepare('SELECT * FROM monitoring_sources WHERE is_active = 1');
  return stmt.all();
}

export function updateSourceLastChecked(sourceId) {
  const stmt = db.prepare(`
    UPDATE monitoring_sources
    SET last_checked = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  return stmt.run(sourceId);
}

/**
 * Syncs monitoring sources from policy-sites.md to the database
 * - Adds new sources from the file
 * - Updates existing sources if URL or jurisdiction changed
 * - Marks sources not in the file as inactive (optional)
 */
export function syncMonitoringSources() {
  const fileSources = parsePolicySites();

  if (fileSources.length === 0) {
    console.warn('⚠️  No sources found in policy-sites.md, skipping sync');
    return;
  }

  // Get existing sources from database
  const existingStmt = db.prepare('SELECT * FROM monitoring_sources');
  const existingSources = existingStmt.all();

  // Create a map of existing sources by name
  const existingMap = new Map();
  existingSources.forEach(source => {
    existingMap.set(source.name.toLowerCase(), source);
  });

  // Track which sources we've seen from the file
  const seenNames = new Set();

  // Insert or update sources from file
  const insertStmt = db.prepare(`
    INSERT INTO monitoring_sources (name, url, jurisdiction, is_active)
    VALUES (?, ?, ?, 1)
  `);

  const updateStmt = db.prepare(`
    UPDATE monitoring_sources
    SET url = ?, jurisdiction = ?, is_active = 1
    WHERE id = ?
  `);

  let added = 0;
  let updated = 0;

  fileSources.forEach(fileSource => {
    const nameLower = fileSource.name.toLowerCase();
    seenNames.add(nameLower);

    const existing = existingMap.get(nameLower);

    if (!existing) {
      // New source - insert it
      insertStmt.run(fileSource.name, fileSource.url, fileSource.jurisdiction);
      added++;
    } else if (existing.url !== fileSource.url || existing.jurisdiction !== fileSource.jurisdiction) {
      // Existing source with changes - update it
      updateStmt.run(fileSource.url, fileSource.jurisdiction, existing.id);
      updated++;
    }
  });

  console.log(`🔄 Synced monitoring sources: ${added} added, ${updated} updated`);
}

export default db;
