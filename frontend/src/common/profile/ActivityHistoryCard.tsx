import { Card } from '@/components/ui/card'
import { ScrollArea } from '@radix-ui/react-scroll-area'
import type { IUser } from '@/services/auth.service';
import { Loader, NotAuthenticated } from "@/page/Profile";
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface ActivityHistoryProps {
    user: IUser | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export const ActivityHistoryCard = ({user, isAuthenticated, isLoading} : ActivityHistoryProps) => {
   // const { data: allActivities }
    
    if (isLoading) { return <Loader /> }

    if (!isAuthenticated || !user) {  return <NotAuthenticated />; }

    return (
    <Card className="w-full h-full max-w-d p-4">
        <ScrollArea style={{ maxHeight: "calc(100vh - 230px)" }}>
            <Tabs defaultValue="joined">
                <TabsList>
                    <TabsTrigger value="joined">Joined Games</TabsTrigger>
                    <TabsTrigger value="hosted">Hosted Games</TabsTrigger>
                </TabsList>

                <TabsContent value="joined">

                </TabsContent>

                <TabsContent value="hosted">

                </TabsContent>
            </Tabs>
        </ScrollArea>
    </Card>
    )
}
