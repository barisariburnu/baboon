import { createContext, useContext, useEffect } from "react";
import useAuth from "@/hooks/api/use-auth";
import { UserType } from "@/types/member.type";
import { OrganizationType } from "@/types/organization.type";
import useOrganizationId from "@/hooks/use-organization-id";
import useGetOrganizationQuery from "@/hooks/api/use-get-organization";
import { useNavigate } from "react-router-dom";
import usePermissions from "@/hooks/use-permissions";
import { PermissionType } from "@/constant";

// Define the context shape
type AuthContextType = {
  user?: UserType;
  organization?: OrganizationType;
  hasPermission: (permission: PermissionType) => boolean;
  isLoading: boolean;
  organizationLoading: boolean;
  isFetching: boolean;
  error: any;
  refetchAuth: () => void;
  refetchOrganization: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const organizationId = useOrganizationId();
  const navigate = useNavigate();

  const {
    data: authData,
    error: authError,
    isLoading,
    isFetching,
    refetch: refetchAuth,
  } = useAuth();

  const user = authData?.user;

  const {
    data: organizationData,
    isLoading: organizationLoading,
    error: organizationError,
    refetch: refetchOrganization,
  } = useGetOrganizationQuery(organizationId);

  const organization = organizationData?.organization;

  useEffect(() => {
    if (organizationError) {
      if (organizationError?.errorCode === "ACCESS_UNAUTHORIZED") {
        navigate("/");
      }
    }
  }, [navigate, organizationError]);

  const permissions = usePermissions(user, organization);

  const hasPermission = (permission: PermissionType): boolean => {
    return permissions.includes(permission);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        hasPermission,
        error: authError || organizationError,
        isLoading,
        isFetching,
        organizationLoading,
        refetchAuth,
        refetchOrganization,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useCurrentUserContext must be used within a AuthProvider");
  }
  return context;
};
