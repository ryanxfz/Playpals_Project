import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import ChatItem from "./ChatItem";

interface Group {
  id: number;
  name: string;
  members: number;
  lastMessage: string;
  time: string;
  unread: number;
  icon: string;
  color: string;
}

interface ChatSidebarProps {
  groups: Group[];
  selectedGroup: Group;
  onSelectGroup: (group: Group) => void;
}

export default function ChatSidebar({
  groups,
  selectedGroup,
  onSelectGroup,
}: ChatSidebarProps) {
  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col pr-4">
      <h1 className="font-semibold mb-3">Chat</h1>
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Search groups..."
          className="pl-10 bg-gray-50 border-0"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        <ChatItem
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={onSelectGroup}
        />
      </div>
    </div>
  );
}
