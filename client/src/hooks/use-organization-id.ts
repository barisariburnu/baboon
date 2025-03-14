import { useParams } from "react-router-dom";

const useOrganizationId = () => {
  const params = useParams();
  return params.organizationId as string;
};

export default useOrganizationId;
