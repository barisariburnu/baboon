/* eslint-disable @typescript-eslint/no-explicit-any */
import { useParams } from "react-router-dom";
import CreateTrainingDialog from "../training/create-training-dialog";
import EditTeamDialog from "./edit-team-dialog";
import useOrganizationId from "@/hooks/use-organization-id";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getTeamByIdQueryFn } from "@/lib/team.api";
import PermissionsGuard from "@/components/resuable/permission-guard";
import { Permissions } from "@/constant";
import { Loader } from "lucide-react";

const TeamHeader = () => {
  const param = useParams();
  const teamId = param.teamId as string;

  const organizationId = useOrganizationId();

  const { data, isPending, isError } = useQuery({
    queryKey: ["singleTeam", teamId],
    queryFn: () => getTeamByIdQueryFn({ organizationId, teamId }),
    staleTime: Infinity,
    enabled: !!teamId,
    placeholderData: keepPreviousData,
  });

  const team = data?.team;

  // Fallback if no team data is found
  const teamEmoji = team?.emoji || "📊";
  const teamName = team?.name || "Takım Adı";

  const renderContent = () => {
    if (isPending) return <Loader className="w-6 h-6 animate-spin" />;
    if (isError) return <span>Hata oluştu</span>;
    return (
      <>
        <span>{teamEmoji}</span>
        {teamName}
      </>
    );
  };
  return (
    <div className="flex items-center justify-between space-y-2">
      <div className="flex items-center gap-2">
        <h2 className="flex items-center gap-3 text-xl font-medium truncate tracking-tight">
          {renderContent()}
        </h2>
        <PermissionsGuard requiredPermission={Permissions.EDIT_TEAM}>
          <EditTeamDialog team={team} />
        </PermissionsGuard>
      </div>
      <CreateTrainingDialog teamId={teamId} />
    </div>
  );
};

export default TeamHeader;
