import { Column, ColumnDef, Row } from "@tanstack/react-table";
import { format } from "date-fns";
import { tr } from "date-fns/locale";

import { DataTableColumnHeader } from "../../shared/table/table-column-header";
import { DataTableRowActions } from "../../shared/table/table-row-actions";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { TrainingType } from "@/types/training.type";
import { trainingTypes, intensityLevels } from "./data";
import { deleteTrainingMutationFn } from "@/lib/training.api";
import useOrganizationId from "@/hooks/use-organization-id";

export const getColumns = (teamId?: string): ColumnDef<TrainingType>[] => {
  const organizationId = useOrganizationId();
  
  const columns: ColumnDef<TrainingType>[] = [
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
      accessorKey: "title",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Başlık" />
      ),
      cell: ({ row }) => {
        return (
          <div className="flex space-x-2">
            <span className="font-medium">{row.original.title}</span>
          </div>
        );
      },
    },
    ...(teamId
      ? [] // Eğer teamId varsa, "Takım" sütununu gösterme
      : [
          {
            accessorKey: "team",
            header: ({ column }: { column: Column<TrainingType, unknown> }) => (
              <DataTableColumnHeader column={column} title="Takım" />
            ),
            cell: ({ row }: { row: Row<TrainingType> }) => {
              const team = row.original.team;

              if (!team) {
                return null;
              }

              return (
                <div className="flex items-center gap-1">
                  <span className="rounded-full border">{team.emoji}</span>
                  <span className="block capitalize truncate w-[100px] text-ellipsis">
                    {team.name}
                  </span>
                </div>
              );
            },
          },
        ]),
    {
      accessorKey: "trainingType",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Antrenman Tipi" />
      ),
      cell: ({ row }) => {
        const trainingType = trainingTypes.find(
          (type: { value: string; label: string }) =>
            type.value === row.getValue("trainingType")
        );

        if (!trainingType) {
          return <span>{row.getValue("trainingType") || "-"}</span>;
        }

        return (
          <div className="flex items-center">
            <Badge variant="default" className="capitalize">
              {trainingType.label}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "intensity",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Yoğunluk" />
      ),
      cell: ({ row }) => {
        const intensity = intensityLevels.find(
          (level: { value: string; label: string }) =>
            level.value === row.getValue("intensity")
        );

        if (!intensity) {
          return <span>{row.getValue("intensity") || "-"}</span>;
        }

        return (
          <div className="flex items-center">
            <Badge variant="default" className="capitalize">
              {intensity.label}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: "startDate",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Başlangıç" />
      ),
      cell: ({ row }) => {
        return (
          <span className="lg:max-w-[120px] text-sm">
            {row.original.startDate
              ? format(new Date(row.original.startDate), "dd MMM yyyy HH:mm", {
                  locale: tr,
                })
              : "-"}
          </span>
        );
      },
    },
    {
      accessorKey: "endDate",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Bitiş" />
      ),
      cell: ({ row }) => {
        return (
          <span className="lg:max-w-[120px] text-sm">
            {row.original.endDate
              ? format(new Date(row.original.endDate), "dd MMM yyyy HH:mm", {
                  locale: tr,
                })
              : "-"}
          </span>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <DataTableRowActions 
          row={row} 
          viewPath={(id) => `/organization/${organizationId}/training/${id}`}
          editPath={(id) => `/organization/${organizationId}/training/${id}/edit`}
          deleteMutationFn={deleteTrainingMutationFn}
          deletePermission="DELETE_TRAINING"
          editPermission="EDIT_TRAINING"
          invalidateQueryKey={["trainings"]}
          itemName="Antrenman"
        />
      ),
    },
  ];

  return columns;
};
