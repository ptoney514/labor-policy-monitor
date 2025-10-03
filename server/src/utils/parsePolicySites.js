import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Parses the policy-sites.md file and extracts monitoring sources
 *
 * Expected format:
 * - **Source Name (Jurisdiction)**: https://example.com/url
 *
 * @returns {Array<{name: string, url: string, jurisdiction: string}>}
 */
export function parsePolicySites() {
  const filePath = path.join(__dirname, '../../../public/policy-sites.md');

  if (!fs.existsSync(filePath)) {
    console.warn(`⚠️  policy-sites.md not found at ${filePath}`);
    return [];
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const sources = [];

  // Match lines like: - **Name (Jurisdiction)**: URL
  const regex = /^-\s+\*\*(.+?)\s+\((.+?)\)\*\*:\s+(.+)$/gm;
  let match;

  while ((match = regex.exec(content)) !== null) {
    const name = match[1].trim();
    const jurisdiction = match[2].trim().toLowerCase();
    const url = match[3].trim();

    sources.push({
      name,
      url,
      jurisdiction
    });
  }

  console.log(`📄 Parsed ${sources.length} sources from policy-sites.md`);
  return sources;
}
