import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import ChatItem from "./ChatItem";
import type { ChatGroup } from "./ChatItem";
import { useState } from "react";

interface ChatSidebarProps {
  groups: ChatGroup[];
  selectedGroup: ChatGroup;
  onSelectGroup: (group: ChatGroup) => void;
}

export default function ChatSidebar({
  groups,
  selectedGroup,
  onSelectGroup,
}: ChatSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col pr-4">
      <h1 className="font-semibold mb-3 p-4">Activity Chats</h1>
      <div className="relative mb-4 px-4">
        <Search className="absolute left-7 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          type="text"
          placeholder="Search activities..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-gray-50 border-0"
        />
      </div>
      <div className="flex-1 overflow-y-auto px-4">
        {filteredGroups.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            {searchQuery ? "No activities found" : "No active chats"}
          </div>
        ) : (
          <ChatItem
            groups={filteredGroups} // Remove the ID conversion
            selectedGroup={selectedGroup}
            onSelectGroup={onSelectGroup}
          />
        )}
      </div>
    </div>
  );
}