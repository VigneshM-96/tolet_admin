import type { IResponse } from "@/common/common.interface";
import type { Precaution } from "@/common/precaution.interface";
import { api } from "@/redux/api/api";

export const rewardEndpoints = api.injectEndpoints({
    endpoints: (builder) => ({
        getPrivacyPolicyInfo: builder.query<
            IResponse<Precaution>, void>({
                query: () => ({
                    url: "/privacy-policy",
                    method: "GET",
                }),
            }),
        getTermsInfo: builder.query<
            IResponse<Precaution>, void>({
                query: () => ({
                    url: "/terms-and-conditions",
                    method: "GET",
                }),
            }),
        getContactInfo: builder.query<
            IResponse<Precaution>, void>({
                query: () => ({
                    url: "/contact-info/get",
                    method: "GET",
                }),
            }),
        photoUploader: builder.mutation<IResponse<string[]>, FormData>({
            query: (body) => ({
                url: `/listings/upload/photos`,
                method: "POST",
                apiType: "listing",
                body,
            }),
        }),
    }),
});

export const {
    useGetPrivacyPolicyInfoQuery,
    useGetTermsInfoQuery,
    useGetContactInfoQuery,
    usePhotoUploaderMutation,
} = rewardEndpoints;
