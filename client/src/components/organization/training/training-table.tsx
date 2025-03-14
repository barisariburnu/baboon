import { FC, useState } from "react";
import { getColumns } from "./table/columns";
import { DataTable } from "../shared/table/table";
import { useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { DataTableFacetedFilter } from "../shared/table/table-faceted-filter";
import useOrganizationId from "@/hooks/use-organization-id";
import useGetTrainingsQuery from "@/hooks/api/use-get-trainings";
import { TrainingType } from "@/types/training.type";
import { trainingTypes, intensityLevels } from "./table/data";

type Filters = {
  keyword: string | null;
  trainingType: string | null;
  intensity: string | null;
};

interface DataTableFilterToolbarProps {
  isLoading?: boolean;
  filters: Filters;
  setFilters: (filters: Partial<Filters>) => void;
}

const TrainingTable: FC<{ trainings?: TrainingType[]; teamId?: string }> = ({
  trainings: propTrainings,
  teamId: propTeamId,
}) => {
  const param = useParams();
  const teamId = propTeamId || (param.teamId as string);

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filters, setFilters] = useState<Filters>({
    keyword: null,
    trainingType: null,
    intensity: null,
  });

  const organizationId = useOrganizationId();
  const columns = getColumns(teamId);

  const { data, isLoading } = useGetTrainingsQuery({
    organizationId,
    teamId,
    pageNumber,
    pageSize,
    keyword: filters.keyword || undefined,
    trainingType: filters.trainingType || undefined,
    intensity: filters.intensity || undefined,
  });

  const trainings = propTrainings || data?.trainings || [];
  const totalCount = data?.pagination?.totalCount || 0;

  const handlePageChange = (page: number) => {
    setPageNumber(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
  };

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      ...newFilters,
    }));
  };

  return (
    <div className="w-full relative">
      <DataTable
        isLoading={isLoading}
        data={trainings}
        columns={columns}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        pagination={{
          totalCount,
          pageNumber,
          pageSize,
        }}
        filtersToolbar={
          <DataTableFilterToolbar
            isLoading={isLoading}
            filters={filters}
            setFilters={handleFilterChange}
          />
        }
      />
    </div>
  );
};

const DataTableFilterToolbar: FC<DataTableFilterToolbarProps> = ({
  isLoading,
  filters,
  setFilters,
}) => {
  const handleFilterChange = (key: keyof Filters, values: string[]) => {
    setFilters({
      [key]: values.length > 0 ? values.join(",") : null,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row w-full items-start space-y-2 mb-2 lg:mb-0 lg:space-x-2 lg:space-y-0">
      <Input
        placeholder="Antrenmanları filtrele..."
        value={filters.keyword || ""}
        onChange={(e) =>
          setFilters({
            keyword: e.target.value,
          })
        }
        className="h-8 w-full lg:w-[250px]"
      />

      {/* Antrenman Tipi filtresi */}
      <DataTableFacetedFilter
        title="Antrenman Tipi"
        multiSelect={true}
        options={trainingTypes}
        disabled={isLoading}
        selectedValues={filters.trainingType?.split(",") || []}
        onFilterChange={(values) => handleFilterChange("trainingType", values)}
      />

      {/* Yoğunluk filtresi */}
      <DataTableFacetedFilter
        title="Yoğunluk"
        multiSelect={true}
        options={intensityLevels}
        disabled={isLoading}
        selectedValues={filters.intensity?.split(",") || []}
        onFilterChange={(values) => handleFilterChange("intensity", values)}
      />

      {!filters.keyword &&
      !filters.trainingType &&
      !filters.intensity ? null : (
        <Button
          variant="ghost"
          onClick={() => {
            setFilters({
              keyword: null,
              trainingType: null,
              intensity: null,
            });
          }}
          className="h-8 px-2 lg:px-3"
        >
          Filtreleri Temizle
          <X className="ml-2 h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default TrainingTable;
