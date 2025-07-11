import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { useState } from "react";

interface ChatMessageInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export default function ChatMessageInput({ onSendMessage, disabled }: ChatMessageInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      onSendMessage(message);
      setMessage("");
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 p-4">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            className="pr-20 focus-visible:border-transparent"
            disabled={disabled}
            maxLength={500}
          />
        </div>
        <Button
          type="submit"
          disabled={disabled || !message.trim()}
          className="bg-primary text-white hover:bg-primary/90"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}