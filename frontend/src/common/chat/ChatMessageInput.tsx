import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

export default function ChatMessageInput() {
  return (
    <div className="bg-white border-t border-gray-200 p-4">
      <div className="flex items-center gap-3">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Type your message..."
            className="pr-20 focus-visible:border-transparent"
          />
        </div>
        <Button
          onClick={() => alert("Message sent!")}
          className="bg-primary text-white hover:bg-primary/90 "
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
