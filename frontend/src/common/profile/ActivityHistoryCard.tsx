import { Card } from "@/components/ui/card";
import type { IUser } from "@/services/auth.service";
import { Loader, NotAuthenticated } from "@/page/Profile";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ActivityHistoryContent } from "./ActivityHistoryContent";
import type { IPopulatedUserActivity } from "@/services/useractivity.service";
import type { IActivity } from "@/services/activity.service";

interface ActivityHistoryProps {
  user: IUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  joinedActivities: IPopulatedUserActivity[] | undefined;
  hostedActivities: IActivity[] | undefined;
  activeTab?: string;
}

export const ActivityHistoryCard = ({
  user,
  isAuthenticated,
  isLoading,
  joinedActivities,
  hostedActivities,
  activeTab = "joined",
}: ActivityHistoryProps) => {
  if (isLoading) return <Loader />;
  if (!isAuthenticated || !user) return <NotAuthenticated />;

  console.log(joinedActivities);

  return (
    <Card className="w-full h-full max-w-d pl-8 pr-8">
      <Tabs defaultValue={activeTab} className="h-full flex flex-col">
        <TabsList>
          <TabsTrigger value="joined">Joined Games</TabsTrigger>
          <TabsTrigger value="hosted">Hosted Games</TabsTrigger>
        </TabsList>

        <TabsContent value="joined" className="flex-grow overflow-hidden">
          <ActivityHistoryContent activities={joinedActivities} type="joined"/>
        </TabsContent>

        <TabsContent value="hosted" className="flex-grow overflow-hidden">
          <ActivityHistoryContent activities={hostedActivities} type="hosted" />
        </TabsContent>
      </Tabs>
    </Card>
  );
};
