import type { IResponse } from "@/common/common.interface";
import type {
  IS_ACTIVE,
  ToggleUserStatusResponse,
  UserDetails,
  UsersListResponse,
} from "@/common/user.interface";
import { api } from "@/redux/api/api";

export const userEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query<
      UsersListResponse,
      {
        page?: number;
        search_query?: string;
        user_type?: string;
        status?: IS_ACTIVE;
      }
    >({
      query: ({ page = 1, search_query, user_type, status } = {}) => ({
        url: `/users`,
        method: "GET",
        params: {
          page,
          search_query: search_query?.trim() || undefined,
          user_type: user_type || undefined,
          status: status || undefined,
        },
      }),
      providesTags: ["Users"],
    }),

    getUserById: builder.query<IResponse<UserDetails>, { id: string }>({
      query: ({ id }) => ({ url: `/users/${id}`, method: "GET" }),
      providesTags: ["Users"],
    }),

    toggleUserStatus: builder.mutation<
      {
        success: boolean;
        statusCode: number;
        message: string;
        data: ToggleUserStatusResponse;
      },
      { id: string }
    >({
      query: ({ id }) => ({ url: `/users/${id}/toggle-status`, method: "PUT" }),
      invalidatesTags: ["Users"],
    }),

    deleteUserById: builder.mutation<
      { success: boolean; statusCode: number; message: string },
      { id: string }
    >({
      query: ({ id }) => ({ url: `/users/${id}`, method: "DELETE" }),
      invalidatesTags: ["Users"],
    }),
    deleteUsersBulk: builder.mutation<
      IResponse<{ message: string }>,
      { ids: string[]; isAllSelected?: boolean; excludedIds?: string[] }
    >({
      query: ({ ids, isAllSelected, excludedIds }) => ({
        url: `/users/bulk`,
        method: "DELETE",
        body: {
          ids,
          isAllSelected,
          excludedIds,
        },
      }),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useToggleUserStatusMutation,
  useDeleteUserByIdMutation,
  useDeleteUsersBulkMutation,
} = userEndpoints;
