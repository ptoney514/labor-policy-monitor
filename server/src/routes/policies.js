import express from 'express';
import {
  getPolicies,
  addPolicy,
  updatePolicyStatus,
  getMonitoringSources
} from '../models/database.js';
import { monitorPolicyUpdates, analyzeComplianceGap } from '../services/policyMonitor.js';

const router = express.Router();

// Get all policies with optional filters
router.get('/', (req, res) => {
  try {
    const { jurisdiction, status, category, limit } = req.query;
    const policies = getPolicies({ jurisdiction, status, category, limit });
    res.json({ success: true, data: policies });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get policy statistics
router.get('/stats', (req, res) => {
  try {
    const allPolicies = getPolicies();
    const stats = {
      total: allPolicies.length,
      new: allPolicies.filter(p => p.status === 'new').length,
      reviewed: allPolicies.filter(p => p.status === 'reviewed').length,
      actionable: allPolicies.filter(p => p.status === 'actionable').length,
      byJurisdiction: {
        federal: allPolicies.filter(p => p.jurisdiction === 'federal').length,
        nebraska: allPolicies.filter(p => p.jurisdiction === 'nebraska').length,
        arizona: allPolicies.filter(p => p.jurisdiction === 'arizona').length,
      },
      byImpact: {
        high: allPolicies.filter(p => p.impact_level === 'high').length,
        medium: allPolicies.filter(p => p.impact_level === 'medium').length,
        low: allPolicies.filter(p => p.impact_level === 'low').length,
      }
    };
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add a new policy manually
router.post('/', (req, res) => {
  try {
    const result = addPolicy(req.body);
    res.json({ success: true, data: { id: result.lastInsertRowid } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update policy status
router.patch('/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    updatePolicyStatus(id, status, notes);
    res.json({ success: true, message: 'Policy status updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get monitoring sources
router.get('/sources', (req, res) => {
  try {
    const sources = getMonitoringSources();
    res.json({ success: true, data: sources });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Trigger manual policy check
router.post('/check-updates', async (req, res) => {
  try {
    const results = await monitorPolicyUpdates();
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Analyze compliance gap
router.post('/analyze-compliance', async (req, res) => {
  try {
    const { policyDocument, jurisdictions } = req.body;
    const analysis = await analyzeComplianceGap(policyDocument, jurisdictions);
    res.json({ success: true, data: { analysis } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
