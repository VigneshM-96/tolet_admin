import type {
  BlogCategoryItem,
  BlogItem,
  BlogsResponse,
} from "@/common/blog.interface";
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
      { page?: number; search?: string; limit?: number; status?: string }
    >({
      // The admin's bearer token is attached by the shared baseQuery, and the
      // API widens this same public endpoint to include drafts and scheduled
      // posts when it recognises an admin. `status` narrows to one state.
      query: ({ page = 1, search = "", limit = 20, status }) => ({
        url: "/blogs",
        method: "GET",
        params: {
          page,
          limit,
          search: search || undefined,
          status: status || undefined,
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

    /**
     * The managed category list. This used to be derived by reading the
     * category off the first 100 blogs, which meant a category only existed
     * once a blog used it and nothing could be renamed or retired. It now comes
     * from the category collection.
     */
    getBlogsCategories: builder.query<string[], void>({
      query: () => ({ url: "/blog-categories/names", method: "GET" }),
      transformResponse: (response: { success: boolean; data: string[] }) =>
        Array.isArray(response.data) ? response.data : [],
      providesTags: ["BlogCategories"],
    }),

    getBlogCategories: builder.query<
      { data: BlogCategoryItem[]; total: number },
      { search?: string; page?: number; limit?: number } | void
    >({
      query: (args) => ({
        url: "/blog-categories",
        method: "GET",
        params: {
          search: args?.search || undefined,
          page: args?.page ?? 1,
          limit: args?.limit ?? 100,
        },
      }),
      transformResponse: (response: {
        success: boolean;
        data: { data: BlogCategoryItem[]; pagination: { total: number } };
      }) => ({
        data: response.data?.data ?? [],
        total: response.data?.pagination?.total ?? 0,
      }),
      providesTags: ["BlogCategories"],
    }),

    addBlogCategory: builder.mutation<
      IResponse<BlogCategoryItem>,
      { name: string; description?: string; isActive?: boolean }
    >({
      query: (body) => ({ url: "/blog-categories", method: "POST", body }),
      // Blogs are invalidated too: the blog form's dropdown is built from this
      // list, and a category table edit must be reflected there.
      invalidatesTags: ["BlogCategories", "Blogs"],
    }),

    updateBlogCategory: builder.mutation<
      IResponse<BlogCategoryItem>,
      { id: string; name?: string; description?: string; isActive?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: `/blog-categories/${id}`,
        method: "PUT",
        body,
      }),
      // A rename rewrites the category on every blog that used it, so the blog
      // list is stale as well.
      invalidatesTags: ["BlogCategories", "Blogs"],
    }),

    deleteBlogCategory: builder.mutation<
      IResponse<{ deletedId: string; clearedBlogs: number }>,
      { id: string; force?: boolean }
    >({
      query: ({ id, force }) => ({
        url: `/blog-categories/${id}${force ? "?force=true" : ""}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BlogCategories", "Blogs"],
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
  useGetBlogCategoriesQuery,
  useAddBlogCategoryMutation,
  useUpdateBlogCategoryMutation,
  useDeleteBlogCategoryMutation,
  useLazyCheckBlogUrlAvailabilityQuery,
  useGetBlogByIdQuery,
  useAddBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogByIdMutation,
} = blogEndpoints;
