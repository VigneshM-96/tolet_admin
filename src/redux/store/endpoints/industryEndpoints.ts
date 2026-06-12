import type { IResponse } from "@/common/common.interface";
import type { CreateIndustryPayload, DeleteIndustryData, DeleteSubIndustryData, IndustryResponse } from "@/common/industry.interface";
import { api } from "@/redux/api/api";

export const IndustryEndpoints = api.injectEndpoints({
    endpoints: (builder) => ({
        getAllIndustries: builder.query<IResponse<IndustryResponse[]>, void>({
            query: () => ({
                url: "/industries",
                method: "GET",
            }),
            providesTags: ['Industry']
        }),
        createIndustry: builder.mutation<IResponse<IndustryResponse>, CreateIndustryPayload>({
            query: (payload) => ({
                url: '/industries',
                method: 'POST',
                body: payload,
            }),
            invalidatesTags: ['Industry'],
        }),
        updateIndustry: builder.mutation<IResponse<IndustryResponse>, { id: string; payload: CreateIndustryPayload }>({
            query: ({ id, payload }) => ({
                url: `/industries/${id}`,
                method: 'PUT',
                body: payload,
            }),
            invalidatesTags: ['Industry'],
        }),
        deleteIndustryById: builder.mutation<IResponse<{ message: string }>, { id: string }>({
            query: ({ id }) => ({
                url: `/industries/${id}`,
                method: "DELETE",
                body: { sub_industries: [] },   
            }),
            invalidatesTags: ['Industry']
        }),
        deleteIndustryAndReassign: builder.mutation<
            IResponse<DeleteIndustryData>,
            {
                industryId: string;
                sub_industries: string[]; 
            }
        >({
            query: ({ industryId, sub_industries }) => ({
                url: `/industries/${industryId}`,
                method: "DELETE",
                body: { sub_industries },
            }),
            invalidatesTags: ["Industry"],
        }),
        deleteSubIndustryAndReassign: builder.mutation<
            IResponse<DeleteSubIndustryData>,
            {
                industry_id: string;
                sub_industry_id: string;
                sub_industries: string[]; 
            }
        >({
            query: ({ industry_id, sub_industry_id, sub_industries }) => ({
                url: `/industries/${industry_id}/sub-industries/${sub_industry_id}`,
                method: "DELETE",
                body: { sub_industries },
            }),
            invalidatesTags: ["Industry"],
        }),
    }),
});

export const { useGetAllIndustriesQuery, useCreateIndustryMutation, useUpdateIndustryMutation, useDeleteIndustryByIdMutation, useDeleteIndustryAndReassignMutation, useDeleteSubIndustryAndReassignMutation } = IndustryEndpoints;
