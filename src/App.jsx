import { useState, useEffect } from 'react';

function App() {
  const [policies, setPolicies] = useState([]);
  const [stats, setStats] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [expandedPolicyId, setExpandedPolicyId] = useState(null);
  const [filters, setFilters] = useState({
    jurisdiction: 'all',
    category: 'all',
    impact: 'all',
    status: 'all',
    search: ''
  });

  const API_URL = 'http://localhost:3001/api';

  // Jurisdiction colors
  const jurisdictionColors = {
    federal: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
    nebraska: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', dot: 'bg-orange-500' },
    arizona: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' }
  };

  const impactColors = {
    high: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-300' },
    medium: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-300' },
    low: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-300' }
  };

  const categoryIcons = {
    wages: '💰',
    discrimination: '⚖️',
    leave: '🏖️',
    safety: '🦺',
    hiring: '👔',
    termination: '📋',
    benefits: '🎁',
    other: '📄'
  };

  useEffect(() => {
    fetchPolicies();
    fetchStats();
    fetchSources();
  }, []);

  const fetchPolicies = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/policies`);
      const data = await response.json();
      setPolicies(data.data || []);
    } catch (error) {
      console.error('Error fetching policies:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_URL}/policies/stats`);
      const data = await response.json();
      setStats(data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchSources = async () => {
    try {
      const response = await fetch(`${API_URL}/policies/sources`);
      const data = await response.json();
      setSources(data.data || []);
    } catch (error) {
      console.error('Error fetching sources:', error);
    }
  };

  const handleCheckUpdates = async () => {
    try {
      setScanning(true);
      const response = await fetch(`${API_URL}/policies/check-updates`, {
        method: 'POST'
      });
      const data = await response.json();
      alert(`Scan complete! Found ${data.data.newPolicies} new policies from ${data.data.checked} sources.`);
      fetchPolicies();
      fetchStats();
      fetchSources();
    } catch (error) {
      console.error('Error checking updates:', error);
      alert('Error scanning for updates');
    } finally {
      setScanning(false);
    }
  };

  const handleUpdateStatus = async (policyId, newStatus) => {
    try {
      await fetch(`${API_URL}/policies/${policyId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchPolicies();
      fetchStats();
    } catch (error) {
      console.error('Error updating policy status:', error);
    }
  };

  // Filter policies
  const filteredPolicies = policies.filter(policy => {
    if (filters.jurisdiction !== 'all' && policy.jurisdiction !== filters.jurisdiction) return false;
    if (filters.category !== 'all' && policy.category !== filters.category) return false;
    if (filters.impact !== 'all' && policy.impact_level !== filters.impact) return false;
    if (filters.status !== 'all' && policy.status !== filters.status) return false;
    if (filters.search && !policy.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !policy.description?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  // Get unique sources for live monitoring
  const uniqueSources = sources.reduce((acc, source) => {
    const key = `${source.name}-${source.jurisdiction}`;
    if (!acc[key]) {
      acc[key] = source;
    }
    return acc;
  }, {});

  const sourcesList = Object.values(uniqueSources);

  // Calculate this week's policies
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const thisWeekPolicies = policies.filter(p => new Date(p.created_at) > oneWeekAgo).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Monitoring Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-3xl font-bold mb-2">Labor Policy Monitor</h1>
              <p className="text-blue-100">AI-powered employment law tracking for Nebraska & Arizona</p>
            </div>
            <button
              onClick={handleCheckUpdates}
              disabled={scanning}
              className="px-6 py-3 bg-white text-blue-700 rounded-lg font-semibold hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg"
            >
              {scanning ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Scanning...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Check for Updates
                </>
              )}
            </button>
          </div>

          {/* Live Source Monitoring */}
          <div className="grid grid-cols-4 gap-4">
            {sourcesList.map((source, idx) => (
              <div key={idx} className="bg-white/10 backdrop-blur rounded-lg p-4 border border-white/20">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-xs font-semibold uppercase tracking-wide">{source.jurisdiction}</span>
                  </div>
                </div>
                <p className="text-sm font-medium mb-1">{source.name}</p>
                <p className="text-xs text-blue-100">
                  {source.last_checked
                    ? `Last checked ${new Date(source.last_checked).toLocaleDateString()}`
                    : 'Not yet scanned'}
                </p>
              </div>
            ))}
          </div>

          {/* Next scheduled scan */}
          <div className="mt-4 text-center text-sm text-blue-100">
            <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Next automated scan: Tomorrow at 9:00 AM
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Timeline - 70% */}
          <div className="col-span-8 space-y-6">
            {/* Filter Bar */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="grid grid-cols-5 gap-3">
                {/* Search */}
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="Search policies..."
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Jurisdiction */}
                <select
                  value={filters.jurisdiction}
                  onChange={(e) => setFilters({...filters, jurisdiction: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Jurisdictions</option>
                  <option value="federal">Federal ({stats?.byJurisdiction?.federal || 0})</option>
                  <option value="nebraska">Nebraska ({stats?.byJurisdiction?.nebraska || 0})</option>
                  <option value="arizona">Arizona ({stats?.byJurisdiction?.arizona || 0})</option>
                </select>

                {/* Impact */}
                <select
                  value={filters.impact}
                  onChange={(e) => setFilters({...filters, impact: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Impact</option>
                  <option value="high">High ({stats?.byImpact?.high || 0})</option>
                  <option value="medium">Medium ({stats?.byImpact?.medium || 0})</option>
                  <option value="low">Low ({stats?.byImpact?.low || 0})</option>
                </select>

                {/* Status */}
                <select
                  value={filters.status}
                  onChange={(e) => setFilters({...filters, status: e.target.value})}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="new">New ({stats?.new || 0})</option>
                  <option value="reviewed">Reviewed ({stats?.reviewed || 0})</option>
                  <option value="actionable">Actionable ({stats?.actionable || 0})</option>
                </select>
              </div>

              {/* Active filters display */}
              {(filters.jurisdiction !== 'all' || filters.impact !== 'all' || filters.status !== 'all' || filters.search) && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <span className="text-gray-600">Active filters:</span>
                  <button
                    onClick={() => setFilters({ jurisdiction: 'all', category: 'all', impact: 'all', status: 'all', search: '' })}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>

            {/* Policy Timeline */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Policy Timeline
                <span className="text-sm font-normal text-gray-500">({filteredPolicies.length} {filteredPolicies.length === 1 ? 'policy' : 'policies'})</span>
              </h2>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : filteredPolicies.length === 0 ? (
                // Empty State
                <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No policies found</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    {policies.length === 0
                      ? "Click 'Check for Updates' to start monitoring employment law changes from government sources."
                      : "No policies match your current filters. Try adjusting your search criteria."}
                  </p>
                  {policies.length === 0 && (
                    <button
                      onClick={handleCheckUpdates}
                      disabled={scanning}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
                    >
                      Run Your First Scan
                    </button>
                  )}
                </div>
              ) : (
                // Policy Cards
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

                  <div className="space-y-6">
                    {filteredPolicies.map((policy, idx) => {
                      const isExpanded = expandedPolicyId === policy.id;
                      const jColor = jurisdictionColors[policy.jurisdiction] || jurisdictionColors.federal;
                      const iColor = impactColors[policy.impact_level] || impactColors.medium;

                      return (
                        <div key={policy.id} className="relative pl-12">
                          {/* Timeline dot */}
                          <div className={`absolute left-0 top-6 w-8 h-8 rounded-full ${jColor.bg} border-4 border-white shadow flex items-center justify-center`}>
                            <div className={`w-2 h-2 rounded-full ${jColor.dot}`}></div>
                          </div>

                          {/* Policy Card */}
                          <div className={`bg-white rounded-lg border-l-4 ${jColor.border} shadow-sm hover:shadow-md transition-shadow`}>
                            <div className="p-5">
                              {/* Header */}
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${jColor.bg} ${jColor.text}`}>
                                      {policy.jurisdiction.toUpperCase()}
                                    </span>
                                    <span className={`px-2 py-1 rounded text-xs font-semibold ${iColor.bg} ${iColor.text}`}>
                                      {policy.impact_level.toUpperCase()} IMPACT
                                    </span>
                                    {policy.category && (
                                      <span className="px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700">
                                        {categoryIcons[policy.category] || '📄'} {policy.category}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="text-lg font-bold text-gray-900 mb-1">{policy.title}</h3>
                                  <p className="text-sm text-gray-600 line-clamp-2">{policy.description}</p>
                                </div>

                                <button
                                  onClick={() => setExpandedPolicyId(isExpanded ? null : policy.id)}
                                  className="ml-4 text-blue-600 hover:text-blue-700 text-sm font-medium"
                                >
                                  {isExpanded ? 'Show Less' : 'Show More'}
                                </button>
                              </div>

                              {/* Expanded Details */}
                              {isExpanded && (
                                <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                                  {policy.content && (
                                    <div className="bg-gray-50 rounded-lg p-4">
                                      <p className="text-sm font-semibold text-gray-700 mb-2">Full Details:</p>
                                      <p className="text-sm text-gray-600 whitespace-pre-wrap">{policy.content}</p>
                                    </div>
                                  )}

                                  <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                      <span className="font-semibold text-gray-700">Source:</span>
                                      <p className="text-gray-600">{policy.source}</p>
                                    </div>
                                    {policy.effective_date && (
                                      <div>
                                        <span className="font-semibold text-gray-700">Effective Date:</span>
                                        <p className="text-gray-600">{new Date(policy.effective_date).toLocaleDateString()}</p>
                                      </div>
                                    )}
                                  </div>

                                  {policy.url && (
                                    <div>
                                      <a
                                        href={policy.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1"
                                      >
                                        View Official Source
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                      </a>
                                    </div>
                                  )}

                                  {policy.notes && (
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                      <p className="text-sm font-semibold text-yellow-900 mb-1">Notes:</p>
                                      <p className="text-sm text-yellow-800">{policy.notes}</p>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Footer Actions */}
                              <div className="mt-4 flex items-center justify-between pt-3 border-t border-gray-100">
                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                  <span>Added {new Date(policy.created_at).toLocaleDateString()}</span>
                                  {policy.reviewed_at && (
                                    <span>• Reviewed {new Date(policy.reviewed_at).toLocaleDateString()}</span>
                                  )}
                                </div>

                                <div className="flex items-center gap-2">
                                  <select
                                    value={policy.status}
                                    onChange={(e) => handleUpdateStatus(policy.id, e.target.value)}
                                    className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                  >
                                    <option value="new">🆕 New</option>
                                    <option value="reviewed">✅ Reviewed</option>
                                    <option value="actionable">⚠️ Actionable</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Insights Sidebar - 30% */}
          <div className="col-span-4 space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">At a Glance</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Policies</span>
                  <span className="text-2xl font-bold text-gray-900">{stats?.total || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">New This Week</span>
                  <span className="text-2xl font-bold text-blue-600">{thisWeekPolicies}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Requires Action</span>
                  <span className="text-2xl font-bold text-orange-600">{stats?.actionable || 0}</span>
                </div>
              </div>
            </div>

            {/* Jurisdiction Breakdown */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">By Jurisdiction</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Federal</span>
                    <span className="font-semibold text-blue-600">{stats?.byJurisdiction?.federal || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${(stats?.byJurisdiction?.federal / (stats?.total || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Nebraska</span>
                    <span className="font-semibold text-orange-600">{stats?.byJurisdiction?.nebraska || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full transition-all"
                      style={{ width: `${(stats?.byJurisdiction?.nebraska / (stats?.total || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Arizona</span>
                    <span className="font-semibold text-purple-600">{stats?.byJurisdiction?.arizona || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${(stats?.byJurisdiction?.arizona / (stats?.total || 1)) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Impact Priority */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Impact Level</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                  <span className="text-sm font-semibold text-red-900">High Priority</span>
                  <span className="text-lg font-bold text-red-600">{stats?.byImpact?.high || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <span className="text-sm font-semibold text-yellow-900">Medium Priority</span>
                  <span className="text-lg font-bold text-yellow-600">{stats?.byImpact?.medium || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                  <span className="text-sm font-semibold text-green-900">Low Priority</span>
                  <span className="text-lg font-bold text-green-600">{stats?.byImpact?.low || 0}</span>
                </div>
              </div>
            </div>

            {/* Source Health */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Source Health</h3>
              <div className="space-y-3 text-sm">
                {sourcesList.slice(0, 4).map((source, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{source.name}</p>
                      <p className="text-xs text-gray-500">
                        {source.last_checked
                          ? `Last scanned ${new Date(source.last_checked).toLocaleDateString()}`
                          : 'Ready to scan'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Info */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-lg">AI-Powered</h3>
                  <p className="text-indigo-100 text-xs">Claude Sonnet 4.5</p>
                </div>
              </div>
              <p className="text-sm text-indigo-100">
                Automatically scans government websites daily and extracts relevant employment law updates using advanced AI.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
