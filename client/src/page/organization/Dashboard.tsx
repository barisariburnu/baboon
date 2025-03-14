import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import useCreateTeamDialog from "@/hooks/use-create-team-dialog";
import OrganizationAnalytics from "@/components/organization/organization-analytics";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RecentTeams from "@/components/organization/team/recent-teams";
import RecentMembers from "@/components/organization/member/recent-members";

const OrganizationDashboard = () => {
  const { onOpen } = useCreateTeamDialog();
  return (
    <main className="flex flex-1 flex-col py-4 md:pt-3">
      <div className="flex items-center justify-between space-y-2 mb-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Organizasyon Özeti
          </h2>
          <p className="text-muted-foreground">
            Bu organizasyonun özetini görüp yönetin!
          </p>
        </div>
        <Button onClick={onOpen}>
          <Plus />
          Yeni Takım
        </Button>
      </div>
      <OrganizationAnalytics />
      <div className="mt-4">
        <Tabs defaultValue="teams" className="w-full border rounded-lg p-2">
          <TabsList className="w-full justify-start border-0 bg-gray-50 px-1 h-12">
            <TabsTrigger className="py-2" value="teams">
              Son Takımlar
            </TabsTrigger>
            <TabsTrigger className="py-2" value="members">
              Son Üyeler
            </TabsTrigger>
          </TabsList>
          <TabsContent value="teams">
            <RecentTeams />
          </TabsContent>
          <TabsContent value="members">
            <RecentMembers />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
};

export default OrganizationDashboard;
