interface Activity {
  id: string;
  name: string;
  description?: string;
  time?: Date;
  sport?: string;
  maxPlayers?: number;
  hostId?: string;
}

export default function ActivityCard({ activity, onClick, }: { activity: Activity; onClick: ()=> void; }) {
  return (
    <div className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow" onClick={onClick}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-green-600">{activity.sport}</span>
        <span className="text-sm text-gray-500">
          {activity.time ? activity.time.toLocaleString() : ''}
        </span>
      </div>
      <h3 className="text-md font-semibold">{activity.name}</h3>
      <p className="text-sm text-gray-600">{activity.description}</p>
      <button className="mt-2 px-4 py-2 bg-blue-500 text-white text-sm rounded hover:bg-blue-600">
        Join
      </button>
    </div>
  );
}