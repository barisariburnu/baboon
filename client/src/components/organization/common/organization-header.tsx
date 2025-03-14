import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Loader } from "lucide-react";
import { useAuthContext } from "@/context/auth-provider";

const OrganizationHeader = () => {
  const { organizationLoading, organization } = useAuthContext();

  return (
    <div className="w-full max-w-3xl mx-auto pb-2">
      {organizationLoading ? (
        <Loader className="w-8 h-8 animate-spin" />
      ) : (
        <div className="flex items-center gap-4">
          <Avatar className="size-[60px] rounded-lg font-bold ">
            <AvatarFallback className="rounded-lg bg-gradient-to-tl text-[35px]  to-black from-black text-white">
              {organization?.name?.split(" ")?.[0]?.charAt(0) || "O"}
            </AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left leading-tight">
            <span className="truncate font-semibold text-xl">
              {organization?.name}
            </span>
            <span className="truncate text-sm">Gold Plan</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationHeader;
