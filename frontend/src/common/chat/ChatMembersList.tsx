import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { User, Crown, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Member {
  _id: string;
  name: string;
  email: string;
}

interface JoinedUser {
  _id: string;
  userId: Member | string;
  activityId: string;
  joinedAt: Date;
}

interface ChatMembersListProps {
  activityId: string;
  hostId: string;
  isOpen: boolean;
  onClose: () => void;
}

// Helper function to get user initials
const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export default function ChatMembersList({ 
  activityId, 
  hostId, 
  isOpen, 
  onClose 
}: ChatMembersListProps) {
  const [members, setMembers] = useState<Member[]>([]);

  // Fetch joined users for the activity
  const { data: joinedUsers = [], isLoading } = useQuery({
    queryKey: ["activity-members", activityId],
    queryFn: async () => {
      const response = await fetch(`/api/useractivity/activity/${activityId}`);
      if (!response.ok) throw new Error("Failed to fetch members");
      const data = await response.json();
      return data as JoinedUser[];
    },
    enabled: isOpen && !!activityId,
    staleTime: 1000 * 30, // 30 seconds
  });

  // Extract member data from joined users
  useEffect(() => {
    if (joinedUsers.length > 0) {
      const memberData = joinedUsers
        .map(joinedUser => {
          // Handle both populated and non-populated userId
          return typeof joinedUser.userId === 'object' 
            ? joinedUser.userId as Member
            : null;
        })
        .filter((member): member is Member => member !== null);
      
      setMembers(memberData);
    }
  }, [joinedUsers]);

  if (!isOpen) return null;

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-gray-600" />
            <h2 className="font-semibold text-gray-900">Members</h2>
            <Badge variant="secondary" className="text-xs">
              {members.length}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4">
          {isLoading ? (
            <div className="text-center py-8 text-gray-500">
              Loading members...
            </div>
          ) : members.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No members found
            </div>
          ) : (
            <div className="space-y-3">
              {members.map((member) => {
                const isHost = member._id === hostId;
                
                return (
                  <Card key={member._id} className="p-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="text-sm font-medium">
                          {getInitials(member.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-gray-900 truncate">
                            {member.name}
                          </h3>
                          {isHost && (
                            <Crown className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-gray-500 truncate">
                          {member.email}
                        </p>
                        {isHost && (
                          <Badge variant="outline" className="text-xs mt-1">
                            Host
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}