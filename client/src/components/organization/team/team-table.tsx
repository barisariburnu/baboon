import { FC, useState } from "react";
import { getColumns } from "./table/columns";
import { DataTable } from "../shared/table/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { DataTableFacetedFilter } from "../shared/table/table-faceted-filter";
import useOrganizationId from "@/hooks/use-organization-id";
import useGetTeamsInOrganizationQuery from "@/hooks/api/use-get-teams";
import { TeamType } from "@/types/team.type";

type Filters = {
  keyword: string | null;
  category: string | null;
};

interface DataTableFilterToolbarProps {
  isLoading?: boolean;
  filters: Filters;
  setFilters: (filters: Partial<Filters>) => void;
}

const TeamTable: FC<{ teams?: TeamType[] }> = ({ teams: propTeams }) => {
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [filters, setFilters] = useState<Filters>({
    keyword: null,
    category: null,
  });
  
  const organizationId = useOrganizationId();
  const columns = getColumns();

  const { data, isLoading } = useGetTeamsInOrganizationQuery({
    organizationId,
    pageNumber,
    pageSize,
    keyword: filters.keyword || undefined,
  });

  const teams = propTeams || data?.teams || [];
  const totalCount = data?.pagination?.totalCount || 0;

  const handlePageChange = (page: number) => {
    setPageNumber(page);
  };

  // Handle page size changes
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
  };

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters(prevFilters => ({
      ...prevFilters,
      ...newFilters
    }));
  };

  return (
    <div className="w-full relative">
      <DataTable
        isLoading={isLoading}
        data={teams}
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
  // Category options
  const categoryOptions = [
    { label: "U10", value: "U10" },
    { label: "U12", value: "U12" },
    { label: "U14", value: "U14" },
    { label: "U16", value: "U16" },
    { label: "U18", value: "U18" },
    { label: "A Takım", value: "A Takım" },
  ];

  const handleFilterChange = (key: keyof Filters, values: string[]) => {
    setFilters({
      [key]: values.length > 0 ? values.join(",") : null,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row w-full items-start space-y-2 mb-2 lg:mb-0 lg:space-x-2 lg:space-y-0">
      <Input
        placeholder="Takımları filtrele..."
        value={filters.keyword || ""}
        onChange={(e) =>
          setFilters({
            keyword: e.target.value,
          })
        }
        className="h-8 w-full lg:w-[250px]"
      />
      
      {/* Category filter */}
      <DataTableFacetedFilter
        title="Kategori"
        multiSelect={true}
        options={categoryOptions}
        disabled={isLoading}
        selectedValues={filters.category?.split(",") || []}
        onFilterChange={(values) => handleFilterChange("category", values)}
      />

      {!filters.keyword && !filters.category ? null : (
        <Button
          variant="ghost"
          onClick={() => {
            setFilters({
              keyword: null,
              category: null,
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

export default TeamTable;
