import {
  ArrowRight,
  Folder,
  Loader,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import useOrganizationId from "@/hooks/use-organization-id";
import useCreateTeamDialog from "@/hooks/use-create-team-dialog";
import { ConfirmDialog } from "../resuable/confirm-dialog";
import useConfirmDialog from "@/hooks/use-confirm-dialog";
import { Button } from "../ui/button";
import PermissionsGuard from "../resuable/permission-guard";
import { Permissions } from "@/constant";
import { useState } from "react";
import useGetTeamsInOrganizationQuery from "@/hooks/api/use-get-teams";
import { PaginationType } from "@/types/api.type";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteTeamMutationFn } from "@/lib/team.api";
import { toast } from "@/hooks/use-toast";

export function NavProjects() {
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const organizationId = useOrganizationId();
  const { isMobile } = useSidebar();
  const queryClient = useQueryClient();

  const { onOpen } = useCreateTeamDialog();
  const { context, open, onOpenDialog, onCloseDialog } = useConfirmDialog();

  const [pageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const { mutate, isPending: isLoading } = useMutation({
    mutationFn: deleteTeamMutationFn,
  });

  const { data, isPending, isFetching, isError } =
    useGetTeamsInOrganizationQuery({
      organizationId,
      pageSize,
      pageNumber,
      skip: false,
    });

  const teams = data?.teams || [];
  const pagination = data?.pagination || ({} as PaginationType);
  const hasMore = pagination?.totalPages > pageNumber;

  const fetchNextPage = () => {
    if (!hasMore || isFetching) return;
    setPageSize((prev) => prev + 5);
  };

  const handleConfirm = () => {
    if (!context) return;
    mutate(
      { organizationId, teamId: context._id },
      {
        onSuccess: (data) => {
          queryClient.invalidateQueries({
            queryKey: ["allteams", organizationId],
          });
          toast({
            title: "Başarılı",
            description: data.message,
            variant: "success",
          });
          navigate(`/organization/${organizationId}`);
          setTimeout(() => onCloseDialog(), 100);
        },
        onError: (error) => {
          toast({
            title: "Hata",
            description: error.message,
            variant: "destructive",
          });
        },
      }
    );
  };
  return (
    <>
      <SidebarGroup className="group-data-[collapsible=icon]:hidden">
        <SidebarGroupLabel className="w-full justify-between pr-0">
          <span>Takımlar</span>
          <PermissionsGuard requiredPermission={Permissions.CREATE_TEAM}>
            <button
              onClick={onOpen}
              type="button"
              className="flex size-5 items-center justify-center rounded-full border"
            >
              <Plus className="size-3.5" />
            </button>
          </PermissionsGuard>
        </SidebarGroupLabel>
        <SidebarMenu className="h-[320px] scrollbar overflow-y-auto pb-2">
          {isError ? <div>Hata oluştu</div> : null}
          {isPending ? (
            <Loader className=" w-5 h-5 animate-spin place-self-center" />
          ) : null}

          {!isPending && teams?.length === 0 ? (
            <div className="pl-3">
              <p className="text-xs text-muted-foreground">
                Bu organizasyonda henüz takımlar yok. Takımları oluşturduğunuzda
                burada gösterilecek.
              </p>
              <PermissionsGuard requiredPermission={Permissions.CREATE_TEAM}>
                <Button
                  variant="link"
                  type="button"
                  className="h-0 p-0 text-[13px] underline font-semibold mt-4"
                  onClick={onOpen}
                >
                  Takım oluştur
                  <ArrowRight />
                </Button>
              </PermissionsGuard>
            </div>
          ) : (
            teams.map((item) => {
              const teamUrl = `/organization/${organizationId}/team/${item._id}`;

              return (
                <SidebarMenuItem key={item._id}>
                  <SidebarMenuButton asChild isActive={teamUrl === pathname}>
                    <Link to={teamUrl}>
                      {item.emoji}
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <SidebarMenuAction showOnHover>
                        <MoreHorizontal />
                        <span className="sr-only">Daha fazla</span>
                      </SidebarMenuAction>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-48 rounded-lg"
                      side={isMobile ? "bottom" : "right"}
                      align={isMobile ? "end" : "start"}
                    >
                      <DropdownMenuItem onClick={() => navigate(`${teamUrl}`)}>
                        <Folder className="text-muted-foreground" />
                        <span>Takımı Görüntüle</span>
                      </DropdownMenuItem>
                      <PermissionsGuard
                        requiredPermission={Permissions.DELETE_TEAM}
                      >
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          disabled={isLoading}
                          onClick={() => onOpenDialog(item)}
                        >
                          <Trash2 className="text-muted-foreground" />
                          <span>Takımı Sil</span>
                        </DropdownMenuItem>
                      </PermissionsGuard>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </SidebarMenuItem>
              );
            })
          )}

          {hasMore && (
            <SidebarMenuItem>
              <SidebarMenuButton
                className="text-sidebar-foreground/70"
                disabled={isFetching}
                onClick={fetchNextPage}
              >
                <MoreHorizontal className="text-sidebar-foreground/70" />
                <span>
                  {isFetching ? (
                    <Loader className="w-6 h-6 animate-spin" />
                  ) : (
                    "Daha fazla"
                  )}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarGroup>

      <ConfirmDialog
        isOpen={open}
        isLoading={isLoading}
        onClose={onCloseDialog}
        onConfirm={handleConfirm}
        title="Takımı Sil"
        description={`${context?.name} takımını silmek istediğinize emin misiniz? Bu eylem geri alınamaz.`}
        confirmText="Sil"
        cancelText="Vazgeç"
      />
    </>
  );
}
