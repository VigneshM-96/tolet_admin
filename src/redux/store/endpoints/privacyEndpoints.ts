import type { IResponse } from "@/common/common.interface";
import type { CreateOrUpdatePrecautionDTO, Precaution } from "@/common/precaution.interface";
import { api } from "@/redux/api/api";

export const privacyEndpoints = api.injectEndpoints({
    endpoints: (builder) => ({
        getPrivacyById: builder.query<IResponse<Precaution>, { id: string }>({
            query: ({ id }) => ({
                url: `/privacy-policy/${id}`,
                method: "GET",
            }),
        }),

        createOrUpdatePrivacy: builder.mutation<IResponse<Precaution>, CreateOrUpdatePrecautionDTO>({
            query: (formData) => ({
                url: "/privacy-policy",
                method: "POST",
                body: formData,
            }),
        }),
    }),
});

export const {
    useGetPrivacyByIdQuery,
    useCreateOrUpdatePrivacyMutation,
} = privacyEndpoints;
