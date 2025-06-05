import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import ChatMessageHeader from "./ChatMessageHeader";
import ChatMessageInput from "./ChatMessageInput";

interface Message {
  isOwn?: boolean;
  message: string;
}

interface Group {
  id: number;
  name: string;
  members: number;
  icon: string;
  color: string;
}

interface ChatMessageProps {
  selectedGroup: Group;
}

function MessageBubble({ message }: { message: Message }) {
  return (
    <div
      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
        message.isOwn ? "bg-primary text-white" : "bg-gray-100 text-gray-900"
      }`}
    >
      <p className="text-sm">{message.message}</p>
    </div>
  );
}

export default function ChatMessage({ selectedGroup }: ChatMessageProps) {
  // Mock data
  const messages = [
    {
      id: 1,
      user: "Mike",
      avatar: "/api/placeholder/32/32",
      message: "Hey everyone! Who's up for a game this evening?",
      time: "2:15 PM",
      initials: "M",
    },
    {
      id: 2,
      user: "Alex",
      avatar: "/api/placeholder/32/32",
      message: "I'm in! What time?",
      time: "2:18 PM",
      initials: "A",
    },
    {
      id: 3,
      user: "Sarah",
      avatar: "/api/placeholder/32/32",
      message: "Perfect! I'll bring the ball 🏀",
      time: "2:22 PM",
      initials: "S",
    },
    {
      id: 4,
      user: "Mike",
      avatar: "/api/placeholder/32/32",
      message: "Awesome! See you all there. Don't forget to bring water!",
      time: "2:25 PM",
      initials: "M",
    },
    {
      id: 5,
      user: "Alex",
      avatar: "/api/placeholder/32/32",
      message: "Who's bringing the ball?",
      time: "2:30 PM",
      initials: "A",
    },
    {
      id: 6,
      user: "You",
      avatar: "/api/placeholder/32/32",
      message: "Count me in too! How about 6 PM at the usual court?",
      time: "2:20 PM",
      initials: "Y",
      isOwn: true,
    },
  ];
  return (
    <div className=" flex flex-1 flex-col">
      <ChatMessageHeader selectedGroup={selectedGroup} />
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.isOwn ? "flex-row-reverse" : ""}`}
          >
            <Avatar className="w-8 h-8 ">
              <AvatarFallback className="text-xs">
                {msg.initials}
              </AvatarFallback>
            </Avatar>
            <div
              className={`flex flex-col ${
                msg.isOwn ? "items-end" : "items-start"
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-medium text-gray-900">
                  {msg.user}
                </span>
                <span className="text-xs text-gray-500">{msg.time}</span>
              </div>
              <MessageBubble message={msg} />
            </div>
          </div>
        ))}
      </div>
      <ChatMessageInput />
    </div>
  );
}
