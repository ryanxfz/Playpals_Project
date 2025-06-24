import { useState } from "react";
import ChatMessage from "@/common/chat/ChatMessage";
import ChatSidebar from "@/common/chat/ChatSidebar";
import ProtectedPageWrapper from "@/components/ui/page-wrapper";

export default function Chat() {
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
  const [selectedGroup, setSelectedGroup] = useState(groups[0]);
  return (
    <ProtectedPageWrapper>
      <div className="h-[90vh] bg-gray-50 flex">
        <ChatSidebar
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={setSelectedGroup}
        />
        <ChatMessage selectedGroup={selectedGroup} />
      </div>
    </ProtectedPageWrapper>
  );
}
