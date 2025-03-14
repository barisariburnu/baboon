import { useState } from "react";
import { Row } from "@tanstack/react-table";
import { Eye, MoreHorizontal, Pencil, Trash } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/resuable/confirm-dialog";
import useOrganizationId from "@/hooks/use-organization-id";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Permissions, PermissionType } from "@/constant";
import PermissionsGuard from "@/components/resuable/permission-guard";

interface DataTableRowActionsProps<T> {
  row: Row<T>;
  viewPath: (id: string) => string;
  editPath?: (id: string) => string;
  deleteMutationFn?: (organizationId: string, id: string) => Promise<any>;
  deletePermission?: PermissionType;
  editPermission?: PermissionType;
  viewPermission?: PermissionType;
  invalidateQueryKey?: string | string[];
  itemName?: string;
  idField?: string;
}

export function DataTableRowActions<T extends { _id: string }>({
  row,
  viewPath,
  editPath,
  deleteMutationFn,
  deletePermission = "DELETE_TEAM",
  editPermission = "EDIT_TEAM",
  viewPermission,
  invalidateQueryKey = ["all-teams"],
  itemName = "öğe",
  idField = "_id",
}: DataTableRowActionsProps<T>) {
  const [openDeleteDialog, setOpenDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();

  const item = row.original;
  const itemId = item[idField as keyof T] as string;
  const itemTitle = (item as any).name || (item as any).title;

  const { mutate } = useMutation({
    mutationFn: (params: { organizationId: string; itemId: string }) =>
      deleteMutationFn
        ? deleteMutationFn(params.organizationId, params.itemId)
        : Promise.resolve(null),
  });

  const handleConfirm = () => {
    if (!deleteMutationFn) {
      setOpenDialog(false);
      return;
    }

    setIsLoading(true);
    mutate(
      {
        organizationId,
        itemId,
      },
      {
        onSuccess: (data: any) => {
          queryClient.invalidateQueries({
            queryKey: Array.isArray(invalidateQueryKey)
              ? invalidateQueryKey
              : [invalidateQueryKey],
          });
          toast({
            title: "Başarılı",
            description: data?.message || `${itemTitle} başarıyla silindi.`,
            variant: "success",
          });
          setIsLoading(false);
          setOpenDialog(false);
        },
        onError: (error: any) => {
          toast({
            title: "Hata",
            description:
              error?.message || "Silme işlemi sırasında bir hata oluştu.",
            variant: "destructive",
          });
          setIsLoading(false);
        },
      }
    );
  };

  const ViewMenuItem = () => (
    <DropdownMenuItem
      className="cursor-pointer"
      onClick={() => navigate(viewPath(itemId))}
    >
      <Eye className="mr-2 h-4 w-4" />
      Görüntüle
    </DropdownMenuItem>
  );

  const EditMenuItem = () =>
    editPath && (
      <DropdownMenuItem
        className="cursor-pointer"
        onClick={() => navigate(editPath(itemId))}
      >
        <Pencil className="mr-2 h-4 w-4" />
        Düzenle
      </DropdownMenuItem>
    );

  const DeleteMenuItem = () =>
    deleteMutationFn && (
      <DropdownMenuItem
        className="!text-destructive cursor-pointer"
        onClick={() => setOpenDialog(true)}
      >
        <Trash className="mr-2 h-4 w-4" />
        Sil
      </DropdownMenuItem>
    );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
          >
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Menüyü aç</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[160px]">
          {viewPermission ? (
            <PermissionsGuard requiredPermission={Permissions[viewPermission]}>
              <ViewMenuItem />
            </PermissionsGuard>
          ) : (
            <ViewMenuItem />
          )}

          {editPath && (
            <PermissionsGuard requiredPermission={Permissions[editPermission]}>
              <EditMenuItem />
            </PermissionsGuard>
          )}

          {deleteMutationFn && (
            <>
              <DropdownMenuSeparator />
              <PermissionsGuard
                requiredPermission={Permissions[deletePermission]}
              >
                <DeleteMenuItem />
              </PermissionsGuard>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {deleteMutationFn && (
        <ConfirmDialog
          isOpen={openDeleteDialog}
          isLoading={isLoading}
          onClose={() => setOpenDialog(false)}
          onConfirm={handleConfirm}
          title={`${itemName} Sil`}
          description={`${itemTitle} ${itemName.toLowerCase()}sini silmek istediğinize emin misiniz? Bu eylem geri alınamaz.`}
          confirmText="Sil"
          cancelText="Vazgeç"
        />
      )}
    </>
  );
}
