import { Card } from '@/components/ui/card'
import type { IUser } from '@/services/auth.service';
import { Loader, NotAuthenticated } from "@/page/Profile";
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ActivityHistoryContent } from './ActivityHistoryContent';
import type { IUserActivity } from '@/services/useractivity.service';
import type { IActivity } from '@/services/activity.service';

interface ActivityHistoryProps {
    user: IUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    joinedActivities: IUserActivity[] | undefined;
    hostedActivities: IActivity[] | undefined;
    activeTab?: string;
}

export const ActivityHistoryCard = ({
    user, 
    isAuthenticated, 
    isLoading, 
    joinedActivities, 
    hostedActivities,
    activeTab = "joined"
} : ActivityHistoryProps) => {
    if (isLoading) { return <Loader /> }

    if (!isAuthenticated || !user) { return <NotAuthenticated />; }

    return (
    <Card className="w-full h-full max-w-d p-4">
        <Tabs value={activeTab} className="h-full flex flex-col">
            <TabsList>
                <TabsTrigger value="joined">Joined Games</TabsTrigger>
                <TabsTrigger value="hosted">Hosted Games</TabsTrigger>
            </TabsList>

            <TabsContent value="joined" className="flex-grow overflow-hidden">
                <ActivityHistoryContent activities={joinedActivities} />
            </TabsContent>

            <TabsContent value="hosted" className="flex-grow overflow-hidden">
                <ActivityHistoryContent activities={hostedActivities} />
            </TabsContent>
        </Tabs>
    </Card>
    )
}