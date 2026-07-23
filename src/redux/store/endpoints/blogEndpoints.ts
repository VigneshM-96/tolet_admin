import type { BlogItem, BlogsResponse } from "@/common/blog.interface";
import type { IResponse } from "@/common/common.interface";
import { api } from "@/redux/api/api";
import { normalizeBlogItem, toPaginationMeta } from "@/utils/blog";

type BlogListApiResponse = {
  success: boolean;
  message: string;
  data: {
    data: Record<string, unknown>[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
};

export const blogEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllBlogs: builder.query<
      BlogsResponse,
      { page?: number; search?: string; limit?: number }
    >({
      query: ({ page = 1, search = "", limit = 20 }) => ({
        url: "/blogs",
        method: "GET",
        params: {
          page,
          limit,
          search: search || undefined,
        },
      }),
      transformResponse: (response: BlogListApiResponse): BlogsResponse => ({
        success: response.success,
        statusCode: 200,
        data: (response.data?.data ?? []).map(normalizeBlogItem),
        pagination: toPaginationMeta(
          response.data?.pagination ?? {
            page: 1,
            limit: 20,
            total: 0,
            totalPages: 1,
          },
        ),
      }),
      providesTags: ["Blogs"],
    }),

    getBlogsCategories: builder.query<string[], void>({
      query: () => ({
        url: "/blogs",
        method: "GET",
        params: { page: 1, limit: 100 },
      }),
      transformResponse: (response: BlogListApiResponse) => {
        const categories = (response.data?.data ?? [])
          .map((item) => String(item.category ?? "").trim())
          .filter(Boolean);
        return Array.from(new Set(categories));
      },
      providesTags: ["Blogs"],
    }),

    checkBlogUrlAvailability: builder.query<
      { exists: boolean },
      { url: string }
    >({
      queryFn: async ({ url }, _api, _extra, baseQuery) => {
        const encoded = encodeURIComponent(url);
        const result = await baseQuery(`/blogs/url/${encoded}`);

        if (result.error) {
          if (result.error.status === 404) {
            return { data: { exists: false } };
          }
          return { error: result.error };
        }

        return { data: { exists: true } };
      },
    }),

    getBlogById: builder.query<IResponse<BlogItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/blogs/${id}`,
        method: "GET",
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: Record<string, unknown>;
      }): IResponse<BlogItem> => ({
        success: response.success,
        message: response.message,
        data: normalizeBlogItem(response.data),
      }),
      providesTags: ["Blogs"],
    }),

    addBlog: builder.mutation<IResponse<BlogItem>, FormData>({
      query: (formData) => ({
        url: "/blogs",
        method: "POST",
        body: formData,
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: Record<string, unknown>;
      }): IResponse<BlogItem> => ({
        success: response.success,
        message: response.message,
        data: normalizeBlogItem(response.data),
      }),
      invalidatesTags: ["Blogs"],
    }),

    updateBlog: builder.mutation<
      IResponse<BlogItem>,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/blogs/${id}`,
        method: "PUT",
        body: formData,
      }),
      transformResponse: (response: {
        success: boolean;
        message: string;
        data: Record<string, unknown>;
      }): IResponse<BlogItem> => ({
        success: response.success,
        message: response.message,
        data: normalizeBlogItem(response.data),
      }),
      invalidatesTags: ["Blogs"],
    }),

    deleteBlogById: builder.mutation<
      IResponse<{ deletedId: string }>,
      { id: string }
    >({
      query: ({ id }) => ({
        url: `/blogs/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Blogs"],
    }),
  }),
});

export const {
  useGetAllBlogsQuery,
  useGetBlogsCategoriesQuery,
  useLazyCheckBlogUrlAvailabilityQuery,
  useGetBlogByIdQuery,
  useAddBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogByIdMutation,
} = blogEndpoints;
