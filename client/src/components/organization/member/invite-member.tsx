import PermissionsGuard from "@/components/resuable/permission-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthContext } from "@/context/auth-provider";
import { toast } from "@/hooks/use-toast";
import { BASE_ROUTE } from "@/routes/common/routePaths";
import { CheckIcon, CopyIcon, Loader } from "lucide-react";
import { useState } from "react";
import { Permissions } from "@/constant";

const InviteMember = () => {
  const { organization, organizationLoading } = useAuthContext();
  const [copied, setCopied] = useState(false);

  const inviteUrl = organization
    ? `${window.location.origin}${BASE_ROUTE.INVITE_URL.replace(
        ":inviteCode",
        organization.inviteCode
      )}`
    : "";

  const handleCopy = () => {
    if (inviteUrl) {
      navigator.clipboard.writeText(inviteUrl).then(() => {
        setCopied(true);
        toast({
          title: "Copied",
          description: "Davet linki kopyalandı",
          variant: "success",
        });
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };
  return (
    <div className="flex flex-col pt-0.5 px-0 ">
      <h5 className="text-lg  leading-[30px] font-semibold mb-1">
        Üyeleri organizasyona katılmaya davet edin
      </h5>
      <p className="text-sm text-muted-foreground leading-tight">
        Davet bağlantısı olan herkes bu organizasyona katılabilir. Ayrıca bu
        organizasyon için istediğiniz zaman yeni bir davet bağlantısı devre dışı
        bırakabilir ve oluşturabilirsiniz.
      </p>

      <PermissionsGuard showMessage requiredPermission={Permissions.ADD_MEMBER}>
        {organizationLoading ? (
          <Loader className="w-8 h-8 animate-spin place-self-center flex" />
        ) : (
          <div className="flex py-3 gap-2">
            <Label htmlFor="link" className="sr-only">
              Davet linki
            </Label>
            <Input
              id="link"
              disabled={true}
              className="disabled:opacity-100 disabled:pointer-events-none"
              value={inviteUrl}
              readOnly
            />
            <Button
              disabled={false}
              className="shrink-0"
              size="icon"
              onClick={handleCopy}
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </Button>
          </div>
        )}
      </PermissionsGuard>
    </div>
  );
};

export default InviteMember;
