import { PermissionType } from "@/constant";
import { useAuthContext } from "@/context/auth-provider";
import useOrganizationId from "@/hooks/use-organization-id";
import { Loader } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const withPermission = (
  WrappedComponent: React.FC<any>,
  requiredPermission: PermissionType
) => {
  const WithPermission = (props: any) => {
    const { user, hasPermission, isLoading } = useAuthContext();
    const navigate = useNavigate();
    const organizationId = useOrganizationId();

    useEffect(() => {
      if (!user || !hasPermission(requiredPermission)) {
        navigate(`/organization/${organizationId}`);
      }
    }, [user, hasPermission, navigate, organizationId]);

    if (isLoading) {
      return (
        <div>
          <Loader className="w-6 h-6 animate-spin" />
        </div>
      );
    }

    // Check if use has the required permission
    if (!user || !hasPermission(requiredPermission)) {
      return;
    }

    // If user has the required permission, render the wrapped component
    return <WrappedComponent {...props} />;
  };

  return WithPermission;
};

export default withPermission;
