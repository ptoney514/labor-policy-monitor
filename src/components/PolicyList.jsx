import { useState } from 'react';

function PolicyCard({ policy, onUpdateStatus }) {
  const [expanded, setExpanded] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');

  const impactColors = {
    high: 'bg-red-100 text-red-800',
    medium: 'bg-yellow-100 text-yellow-800',
    low: 'bg-green-100 text-green-800',
  };

  const statusColors = {
    new: 'bg-blue-100 text-blue-800',
    reviewed: 'bg-green-100 text-green-800',
    actionable: 'bg-orange-100 text-orange-800',
  };

  const handleStatusChange = (newStatus) => {
    if (newStatus === 'actionable' || newStatus === 'reviewed') {
      setShowNotes(true);
    } else {
      onUpdateStatus(policy.id, newStatus);
    }
  };

  const handleSaveNotes = () => {
    onUpdateStatus(policy.id, showNotes ? 'actionable' : 'reviewed', notes);
    setShowNotes(false);
    setNotes('');
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-1 text-xs font-semibold rounded ${impactColors[policy.impact_level]}`}>
              {policy.impact_level?.toUpperCase()}
            </span>
            <span className={`px-2 py-1 text-xs font-semibold rounded ${statusColors[policy.status]}`}>
              {policy.status?.toUpperCase()}
            </span>
            <span className="text-xs text-gray-500">
              {policy.jurisdiction?.toUpperCase()}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {policy.title}
          </h3>
          <p className="text-sm text-gray-600 mb-2">{policy.description}</p>

          {expanded && (
            <div className="mt-4 space-y-2 text-sm">
              {policy.content && (
                <div className="bg-gray-50 p-3 rounded">
                  <p className="font-semibold mb-1">Full Details:</p>
                  <p className="whitespace-pre-wrap">{policy.content}</p>
                </div>
              )}
              {policy.url && (
                <div>
                  <span className="font-semibold">Source: </span>
                  <a
                    href={policy.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {policy.url}
                  </a>
                </div>
              )}
              {policy.effective_date && (
                <div>
                  <span className="font-semibold">Effective Date: </span>
                  {new Date(policy.effective_date).toLocaleDateString()}
                </div>
              )}
              {policy.notes && (
                <div className="bg-yellow-50 p-3 rounded">
                  <p className="font-semibold mb-1">Notes:</p>
                  <p>{policy.notes}</p>
                </div>
              )}
            </div>
          )}

          {showNotes && (
            <div className="mt-4">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this policy update..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                rows="3"
              />
              <div className="mt-2 flex gap-2">
                <button
                  onClick={handleSaveNotes}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowNotes(false)}
                  className="px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 ml-4">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            {expanded ? 'Less' : 'More'}
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <select
          value={policy.status}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="text-sm border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="actionable">Actionable</option>
        </select>

        <div className="text-xs text-gray-500 flex items-center">
          Added: {new Date(policy.created_at).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
}

export default function PolicyList({ policies, loading, onUpdateStatus }) {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-gray-200 rounded-lg p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  if (policies.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">No policy updates found</p>
        <p className="text-gray-400 text-sm mt-2">
          Click "Check for Updates" to scan for new employment law changes
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {policies.map((policy) => (
        <PolicyCard
          key={policy.id}
          policy={policy}
          onUpdateStatus={onUpdateStatus}
        />
      ))}
    </div>
  );
}
