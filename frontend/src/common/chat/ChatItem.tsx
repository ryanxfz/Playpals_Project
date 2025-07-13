import { Badge } from "@/components/ui/badge";

export interface ChatGroup {
  id: string;
  name: string;
  members: number;
  lastMessage: string;
  time: string;
  unread: number;
  icon: string;
  color: string;
  sportType?: string;
}

interface ChatItemProps {
  groups: ChatGroup[];
  selectedGroup: ChatGroup;
  onSelectGroup: (group: ChatGroup) => void;
}

export default function ChatItem({
  groups,
  selectedGroup,
  onSelectGroup,
}: ChatItemProps) {
  return (
    <>
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => onSelectGroup(group)}
          className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
            selectedGroup.id === group.id
              ? "bg-primary/5 border-r-2 border-r-primary"
              : ""
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-lg ${group.color} flex items-center justify-center border-2 border-gray-200`}
              style={{
                backgroundImage: `url(${group.icon})`,
                backgroundSize: '70%',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center'
              }}
              title={`${group.sportType || 'Sport'} Chat`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-medium text-gray-900 truncate">
                  {group.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{group.time}</span>
                  {group.unread > 0 && (
                    <Badge className="bg-red-500 text-white text-xs px-1.5 py-0.5 min-w-[18px] h-[18px] flex items-center justify-center">
                      {group.unread}
                    </Badge>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 truncate">
                {group.lastMessage}
              </p>
              <p className="text-xs tex-gray-500 mt-1">
                {group.members} members
              </p>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}