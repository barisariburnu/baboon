import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useOrganizationId from "@/hooks/use-organization-id";
import { getAvatarColor, getAvatarFallbackText } from "@/lib/helper";
import useGetOrganizationMembers from "@/hooks/api/use-get-organization-members";
import { Loader } from "lucide-react";
import { format } from "date-fns";

const RecentMembers = () => {
  const organizationId = useOrganizationId();

  const { data, isPending } = useGetOrganizationMembers(organizationId);

  const members = data?.members || [];

  return (
    <div className="flex flex-col pt-2">
      {isPending ? (
        <Loader className="animate-spin place-self-center flex w-8 h-8" />
      ) : null}
      {members?.length === 0 && (
        <div className="font-semibold text-sm text-muted-foreground text-center py-5">
          Henüz bir üye oluşturulmamış
        </div>
      )}
      <ul role="list" className="space-y-3">
        {members.map((member) => {
          const name = member?.userId?.name || "";
          const initials = getAvatarFallbackText(name);
          const avatarColor = getAvatarColor(name);

          return (
            <li
              key={member._id}
              role="listitem"
              className="flex items-center gap-4 p-3 rounded-lg border border-gray-200 hover:bg-gray-50"
            >
              {/* Avatar */}
              <div className="flex-shrink-0">
                <Avatar className="h-9 w-9 sm:flex">
                  <AvatarImage
                    src={member.userId.profilePicture || ""}
                    alt="Avatar"
                  />
                  <AvatarFallback className={`${avatarColor}`}>
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </div>

              {/* Member Details */}
              <div className="flex flex-col">
                <p className="text-sm font-medium text-gray-900">{name}</p>
                <p className="text-sm text-gray-500">{member.role.name}</p>
              </div>

              {/* Joined Date */}
              <div className="ml-auto text-sm text-gray-500">
                <p>Üyelik Tarihi</p>
                <p>{member.joinedAt ? format(member.joinedAt, "PPP") : null}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default RecentMembers;
