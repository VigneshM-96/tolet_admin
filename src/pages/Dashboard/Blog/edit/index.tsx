import BlogForm from "../_components/blog-form";
import { TableSkeleton } from "@/components/table-loader";
import { useGetBlogByIdQuery } from "@/redux/store/endpoints/blogEndpoints";
import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function EditBlogPage() {
  const navigate = useNavigate();
  const params = useParams();
//#endregion
  const blogId = String(params?.id || "");

  const {
    data: blogResponse,
    isLoading,
    isFetching,
    isError,
  } = useGetBlogByIdQuery({ id: blogId }, { skip: !blogId });

  const initialData = useMemo(() => {
    const blog = blogResponse?.data;
    if (!blog) return undefined;

    return {
      id: blog.id,
      blogTitle: blog.blogTitle,
      description: blog.description,
      blogUrl: blog.blogUrl ?? "",
      coverImg: blog.coverImg,
      category: blog.category ?? "",
      metaTitle: blog.metaTitle ?? "",
      metaDescription: blog.metaDescription ?? "",
      keywords: blog.keywords ?? [],
      faqs: blog.faqs ?? [],
      status: blog.status,
      publishedAt: blog.publishedAt,
    };
  }, [blogResponse]);

  if (isLoading || isFetching) {
    return <TableSkeleton />;
  }

  if (isError || !initialData) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-600">
        Failed to load blog details.
      </div>
    );
  }

  return (
    <BlogForm
      mode="edit"
      initialData={initialData}
      onCancel={() => navigate(-1)}
      onSuccess={() => navigate("/dashboard/blogs")}
    />
  );
}
