import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader } from "lucide-react";
import { getAvatarColor, getAvatarFallbackText } from "@/lib/helper";
import { format } from "date-fns";
import useOrganizationId from "@/hooks/use-organization-id";
import useGetTeamsInOrganizationQuery from "@/hooks/api/use-get-teams";

const RecentTeams = () => {
  const organizationId = useOrganizationId();

  const { data, isPending } = useGetTeamsInOrganizationQuery({
    organizationId,
    pageNumber: 1,
    pageSize: 10,
  });

  const teams = data?.teams || [];

  return (
    <div className="flex flex-col pt-2">
      {isPending ? (
        <Loader className="animate-spin place-self-center flex w-8 h-8" />
      ) : null}
      {teams?.length === 0 && (
        <div className="font-semibold text-sm text-muted-foreground text-center py-5">
          Henüz bir takım oluşturulmamış
        </div>
      )}
      <ul role="list" className="space-y-2">
        {teams.map((team) => {
          const name = team.createdBy.name;
          const initials = getAvatarFallbackText(name);
          const avatarColor = getAvatarColor(name);

          return (
            <li
              key={team._id}
              role="listitem"
              className="shadow-none cursor-pointer border-0 py-2 hover:bg-gray-50 transition-colors ease-in-out "
            >
              <Link
                to={`/organization/${organizationId}/team/${team._id}`}
                className="grid gap-8 p-0"
              >
                <div className="flex items-start gap-2">
                  <div className="text-xl !leading-[1.4rem]">{team.emoji}</div>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">
                      {team.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {team.createdAt ? format(team.createdAt, "PPP") : null}
                    </p>
                  </div>
                  <div className="ml-auto flex items-center gap-4">
                    <span className="text-sm text-gray-500">Created by</span>
                    <Avatar className="hidden h-9 w-9 sm:flex">
                      <AvatarImage
                        src={team.createdBy.profilePicture || ""}
                        alt="Avatar"
                      />
                      <AvatarFallback className={avatarColor}>
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default RecentTeams;
