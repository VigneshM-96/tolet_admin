import type { BlogItem, BlogsResponse } from "@/common/blog.interface";
import type { IResponse } from "@/common/common.interface";
import type { BulkDeletePayload } from "@/common/contact.interface";
import { api } from "@/redux/api/api";


export const blogEndpoints = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllBlogs: builder.query<
      BlogsResponse,
      { page?: number; search?: string }
    >({
      query: ({ page = 1, search = "" }) => ({
        url: "/blogs/filter-data",
        method: "GET",
        params: {
          page,
          search: search || undefined,
        },
      }),
      providesTags: ["Blogs"],
    }),
    getBlogsCategories: builder.query<string[], void>({
      query: () => "/blogs/categories/data",
      providesTags: ["Blogs"],
      transformResponse: (response: { success: boolean; statusCode: number; data: string[] }) =>
        response.data ?? [],
    }),
    checkBlogUrlAvailability: builder.query<
      { exists: boolean },
      { url: string }
    >({
      query: ({ url }) => ({
        url: "/blogs/data/check-url",
        method: "GET",
        params: { url },
      }),
    }),
    getBlogById: builder.query<IResponse<BlogItem>, { id: string }>({
      query: ({ id }) => ({
        url: `/blogs/${id}`,
        method: "GET",
      }),
      providesTags: ["Blogs"],
    }),

    addBlog: builder.mutation<IResponse<BlogItem>, FormData>({
      query: (formData) => ({
        url: "/blogs/add",
        method: "POST",
        body: formData,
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
      invalidatesTags: ["Blogs"],
    }),

    deleteBlogById: builder.mutation<IResponse<{ blog_id: string }>, { id: string }>({
      query: ({ id }) => ({
        url: `/blogs/delete/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Blogs"],
    }),

    bulkDeleteBlogs: builder.mutation<void, BulkDeletePayload>({
      query: (body) => ({
        url: "/blogs/bulk",
        method: "DELETE",
        body,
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
  useBulkDeleteBlogsMutation,
} = blogEndpoints;