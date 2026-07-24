import { useNavigate } from "react-router-dom";
import BlogForm from "../_components/blog-form";

export default function AddBlogPage() {
   const navigate = useNavigate();
//#endregion
   return (
      <BlogForm
         mode="create"
         onCancel={() => navigate(-1)}
         onSuccess={() => navigate("/dashboard/blogs")}
      />
   );
}