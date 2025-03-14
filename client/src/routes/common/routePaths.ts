export const isAuthRoute = (pathname: string): boolean => {
  return Object.values(AUTH_ROUTES).includes(pathname);
};

export const AUTH_ROUTES = {
  SIGN_IN: "/",
  SIGN_UP: "/sign-up",
  GOOGLE_OAUTH_CALLBACK: "/google/oauth/callback",
};

export const PROTECTED_ROUTES = {
  ORGANIZATION: "/organization/:organizationId",
  TEAM: "/organization/:organizationId/team/:teamId",
  TASKS: "/organization/:organizationId/tasks",
  MEMBERS: "/organization/:organizationId/members",
  SETTINGS: "/organization/:organizationId/settings",
};

export const BASE_ROUTE = {
  INVITE_URL: "/invite/organization/:inviteCode/join",
};
