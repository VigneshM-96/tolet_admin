import type { Admin, AdminUpdatePayload } from "@/common/admin.interface";
import type { ChangePasswordPayload, ILoginData, ILoginValue, IResponse } from "@/common/common.interface";
import { api, type AdminLoginResponse } from "@/redux/api/api";
import { normalizeAdmin } from "@/utils/normalizeAdmin";

export const userEndpoints = api.injectEndpoints({
    endpoints: (builder) => ({
        loginUser: builder.mutation<ILoginData, ILoginValue>({
            query: (body) => ({
                url: "/admin/auth/login",
                method: "POST",
                body,
            }),
            transformResponse: (response: AdminLoginResponse): ILoginData => ({
                message: response.message,
                token: response.token,
                admin: normalizeAdmin(response.data),
            }),
            invalidatesTags: ["Accounts"]
        }),
        updateUser: builder.mutation<IResponse<Admin>, { body: AdminUpdatePayload }>({
            query: ({ body }) => ({
                url: `/auth/update/me/profile`,
                method: "PUT",
                body,
            }),
            invalidatesTags: ["Accounts"],
        }),
        forgetPassword: builder.mutation<IResponse<{ message: string; token: string }>, { email: string }>({
            query: (body) => ({
                url: "/auth/send-reset-password-link",
                method: "POST",
                body,
            }),
            invalidatesTags: ["Accounts"]
        }),
        resetPassword: builder.mutation<IResponse<{ message: string }>, { newPassword: string; token: string }>({
            query: ({ newPassword, token }) => ({
                url: "/auth/reset-password",
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: { new_password: newPassword, token: token },
            }),
            invalidatesTags: ["Accounts"]
        }),
        changePassword: builder.mutation<IResponse<{ message: string }>, ChangePasswordPayload>({
            query: ({ old_password, new_password }) => ({
                url: `/auth/update/me/password`,
                method: "PUT",
                body: { old_password, new_password },
            }),
        })

    }),
});

export const { useLoginUserMutation, useForgetPasswordMutation, useResetPasswordMutation, useChangePasswordMutation, useUpdateUserMutation } = userEndpoints;
