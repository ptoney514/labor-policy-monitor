export default function Header({ onCheckUpdates, loading }) {
  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Labor Policy Monitor
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Employment law updates for Nebraska & Arizona
            </p>
          </div>
          <button
            onClick={onCheckUpdates}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Checking...' : 'Check for Updates'}
          </button>
        </div>
      </div>
    </header>
  );
}
