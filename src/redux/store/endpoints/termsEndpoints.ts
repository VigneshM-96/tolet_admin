import type { IResponse } from "@/common/common.interface";
import type { CreateOrUpdatePrecautionDTO, Precaution } from "@/common/precaution.interface";
import { api } from "@/redux/api/api";

export const termsEndpoints = api.injectEndpoints({
    endpoints: (builder) => ({
        getTermsById: builder.query<IResponse<Precaution>, { id: string }>({
            query: ({ id }) => ({
                url: `/terms-and-conditions/${id}`,
                method: "GET",
            }),
        }),

        createOrUpdateTerms: builder.mutation<IResponse<Precaution>, CreateOrUpdatePrecautionDTO>({
            query: (formData) => ({
                url: "/terms-and-conditions",
                method: "POST",
                body: formData,
            }),
        }),
    }),
});

export const {
    useGetTermsByIdQuery,
    useCreateOrUpdateTermsMutation,
} = termsEndpoints;
