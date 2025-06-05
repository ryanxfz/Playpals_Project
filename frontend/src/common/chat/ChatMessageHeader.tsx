interface Group {
  id: number;
  name: string;
  members: number;
  icon: string;
  color: string;
}

interface ChatMessageHeaderProps {
  selectedGroup: Group;
}

export default function ChatMessageHeader({
  selectedGroup,
}: ChatMessageHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-lg ${selectedGroup.color} flex items-center justify-center text-lg`}
          >
            {selectedGroup.icon}
          </div>
          <div>
            <h1 className="font-semibold text-gray-900">
              {selectedGroup.name}
            </h1>
            <p className="text-sm text-gray-600">
              {selectedGroup.members} members
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
