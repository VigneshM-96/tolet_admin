import type { Admin, AdminCreatePayload, AdminCreateResponse, AdminUpdatePayload } from "@/common/admin.interface";
import type { IResponse } from "@/common/common.interface";

import { api } from "@/redux/api/api";

export const adminEndpoints = api.injectEndpoints({
    endpoints: (builder) => ({
        getAllAdmins: builder.query<IResponse<Admin[]>, {
            page?: number;
            search_query?: string;
            role?: string
        }>({
            query: ({ page = 1, search_query = "", role = "" }) => ({
                url: `/auth`,
                method: "GET",
                params: { page, search_query, role: role || undefined },
            }),
            providesTags: ["Accounts"],
        }),

        getAdminById: builder.query<IResponse<Admin>, { id: string }>({
            query: ({ id }) => ({
                url: `/auth/${id}`,
                method: "GET",
            }),
            providesTags: ["Accounts"],
        }),

        createAdmin: builder.mutation<IResponse<AdminCreateResponse>, AdminCreatePayload>({
            query: (body) => ({
                url: "/auth/register",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Accounts"],
        }),
        updateAdmin: builder.mutation<IResponse<Admin>, { id: string; body: AdminUpdatePayload }>({
            query: ({ id, body }) => ({
                url: `/auth/update/by/${id}`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Accounts"],
        }),

        deleteAdminById: builder.mutation<IResponse<{ message: string }>, { id: string }>({
            query: ({ id }) => ({
                url: `/auth/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["Accounts"],
        }),

        bulkDeleteAdmins: builder.mutation<IResponse<{ message: string }>, { ids: string[] }>({
            query: ({ ids }) => ({
                url: `/auth/bulk-delete`,
                method: "DELETE",
                body: { ids },
            }),
            invalidatesTags: ["Accounts"],
        }),
    }),
});

export const {
    useGetAllAdminsQuery,
    useGetAdminByIdQuery,
    useCreateAdminMutation,
    useUpdateAdminMutation,
    useDeleteAdminByIdMutation,
    useBulkDeleteAdminsMutation,
} = adminEndpoints;