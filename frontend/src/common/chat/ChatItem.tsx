import { useState } from "react";
import { Badge } from "@/components/ui/badge";

export default function ChatItem() {
  const [selectedGroup, setSelectedGroup] = useState("Basketball Squad");

  // Mock data
  const groups = [
    {
      id: 1,
      name: "Basketball Squad",
      members: 12,
      lastMessage: "Alex: Who's bringing the b...",
      time: "2m",
      unread: 3,
      icon: "🏀",
      color: "bg-blue-100",
    },
    {
      id: 2,
      name: "Soccer Squad",
      members: 8,
      lastMessage: "Match postponed due to rain",
      time: "1h",
      unread: 0,
      icon: "⚽",
      color: "bg-green-100",
    },
    {
      id: 3,
      name: "Tennis Club",
      members: 6,
      lastMessage: "Court booked for 6 PM",
      time: "3h",
      unread: 1,
      icon: "🎾",
      color: "bg-pink-100",
    },
    {
      id: 4,
      name: "Volleyball Team",
      members: 10,
      lastMessage: "Great practice today!",
      time: "5h",
      unread: 0,
      icon: "🏐",
      color: "bg-orange-100",
    },
    {
      id: 5,
      name: "Running Club",
      members: 15,
      lastMessage: "Morning run at 7 AM?",
      time: "1d",
      unread: 0,
      icon: "🏃",
      color: "bg-red-100",
    },
  ];
  return (
    <>
      {groups.map((group) => (
        <div
          key={group.id}
          onClick={() => setSelectedGroup(group.name)}
          className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
            selectedGroup === group.name
              ? "bg-primary/5 border-r-2 border-r-primary"
              : ""
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-lg ${group.color} flex items-center justify-center text-lg`}
            >
              {group.icon}
            </div>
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
