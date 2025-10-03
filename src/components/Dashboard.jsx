export default function Dashboard({ stats }) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'Total Updates',
      value: stats.total,
      color: 'bg-blue-100 text-blue-800',
    },
    {
      title: 'New',
      value: stats.new,
      color: 'bg-yellow-100 text-yellow-800',
    },
    {
      title: 'Reviewed',
      value: stats.reviewed,
      color: 'bg-green-100 text-green-800',
    },
    {
      title: 'Actionable',
      value: stats.actionable,
      color: 'bg-red-100 text-red-800',
    },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-white rounded-lg shadow p-6">
            <p className="text-sm font-medium text-gray-600">{card.title}</p>
            <p className={`mt-2 text-3xl font-semibold ${card.color}`}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            By Jurisdiction
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Federal</span>
              <span className="font-semibold">{stats.byJurisdiction.federal}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Nebraska</span>
              <span className="font-semibold">{stats.byJurisdiction.nebraska}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Arizona</span>
              <span className="font-semibold">{stats.byJurisdiction.arizona}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            By Impact Level
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">High</span>
              <span className="font-semibold text-red-600">{stats.byImpact.high}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Medium</span>
              <span className="font-semibold text-yellow-600">{stats.byImpact.medium}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Low</span>
              <span className="font-semibold text-green-600">{stats.byImpact.low}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
