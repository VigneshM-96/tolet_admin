import type { CreateIndustryPayload } from "@/common/industry.interface";
import { DataTable } from "@/components/data-table";
import { TableSkeleton } from "@/components/table-loader";
import { Button } from "@/components/ui/button";
import { useCreateIndustryMutation, useGetAllIndustriesQuery } from "@/redux/store/endpoints/industryEndpoints";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { useState } from "react";
import { getColumns } from "./columns";
import { IndustryModal } from "./industry-modal";


const AllIndustries = () => {
    const [openAdd, setOpenAdd] = useState(false);

    const {
        data: industriesData,
        isLoading,
        isError,
        refetch: refetchIndustries,
    } = useGetAllIndustriesQuery();

    const [createIndustry] = useCreateIndustryMutation();

    const onSubmit = async (data: CreateIndustryPayload) => {
        try {
            await createIndustry(data).unwrap();
            showSubmittedData("Industry created successfully", "success");
            refetchIndustries();
            setOpenAdd(false);
        } catch (error) {
            showSubmittedData("Failed to create industry", "error");
            console.error("Create industry error:", error);
        }
    };

    return (
        <div className="w-full space-y-4">
            <div className="flex items-center justify-end">
                <Button onClick={() => setOpenAdd(true)}>Add Industry</Button>
            </div>

            {isLoading && <TableSkeleton />}
            {isError && <p className="text-red-500">Failed to load industries</p>}

            {!isLoading && industriesData && (
                <DataTable
                    columns={getColumns(refetchIndustries)}
                    data={industriesData.data}
                />
            )}

            <IndustryModal
                mode="add"
                open={openAdd}
                onOpenChange={setOpenAdd}
                onSubmit={onSubmit}
            />
        </div>
    );
};

export default AllIndustries;