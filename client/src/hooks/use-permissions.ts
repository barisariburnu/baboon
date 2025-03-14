import { PermissionType } from "@/constant";
import { UserType } from "@/types/member.type";
import { OrganizationWithMembersType } from "@/types/organization.type";
import { useEffect, useState, useMemo } from "react";

const usePermissions = (
  user: UserType | undefined,
  organization: OrganizationWithMembersType | undefined
) => {
  const [permissions, setPermissions] = useState<PermissionType[]>([]);

  useEffect(() => {
    if (user && organization) {
      const member = organization.members.find(
        (member) => member.userId === user._id
      );

      if (member) {
        const typedPermissions = (member.role.permissions ||
          []) as PermissionType[];
        setPermissions(typedPermissions);
      }
    }
  }, [organization, user]);

  return useMemo(() => permissions, [permissions]);
};

export default usePermissions;
