import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";

import { DataTableColumnHeader } from "../../shared/table/table-column-header";
import { DataTableRowActions } from "../../shared/table/table-row-actions";
import { Checkbox } from "@/components/ui/checkbox";
import { getAvatarColor, getAvatarFallbackText } from "@/lib/helper";
import { TeamType } from "@/types/team.type";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { deleteTeamMutationFn } from "@/lib/team.api";
import useOrganizationId from "@/hooks/use-organization-id";

export const getColumns = (): ColumnDef<TeamType>[] => {
  const organizationId = useOrganizationId();
  
  const columns: ColumnDef<TeamType>[] = [
    {
      id: "_id",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-[2px]"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-[2px]"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Takım Adı" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-2">
            <span className="rounded-full border">{row.original.emoji}</span>
            <span className="font-medium">{row.original.name}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "description",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Açıklama" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <span className="max-w-[300px] truncate">
              {row.original.description || "-"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "createdBy",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Oluşturan" />
      ),
      cell: ({ row }) => {
        const creator = row.original.createdBy;
        if (!creator) return <div>-</div>;

        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarImage src={creator.profilePicture} alt={creator.name} />
              <AvatarFallback className={getAvatarColor(creator.name)}>
                {getAvatarFallbackText(creator.name)}
              </AvatarFallback>
            </Avatar>
            <span>{creator.name}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Oluşturulma Tarihi" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex items-center">
            {format(new Date(row.original.createdAt), "dd.MM.yyyy")}
          </div>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions 
          row={row} 
          viewPath={(id) => `/organization/${organizationId}/team/${id}`}
          editPath={(id) => `/organization/${organizationId}/team/${id}/edit`}
          deleteMutationFn={deleteTeamMutationFn}
          deletePermission="DELETE_TEAM"
          editPermission="EDIT_TEAM"
          invalidateQueryKey={["all-teams"]}
          itemName="Takım"
        />
      ),
    },
  ];

  return columns;
};
