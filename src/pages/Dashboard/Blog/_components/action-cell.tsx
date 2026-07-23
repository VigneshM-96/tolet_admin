import { DeleteModal } from "@/components/delete-modal";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { showSubmittedData } from "@/utils/show-submitted-data";
import { Edit, MoreHorizontal, Trash } from "lucide-react";
import { useState } from "react";

import type { BlogItem } from "@/common/blog.interface";
import { useDeleteBlogByIdMutation } from "@/redux/store/endpoints/blogEndpoints";
import { Link } from "react-router-dom";

interface ActionCellProps {
  blog: BlogItem;
}

const ActionCell = ({ blog }: ActionCellProps) => {
  const [deleteBlogById] = useDeleteBlogByIdMutation();

  const [openDelete, setOpenDelete] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteBlogById({ id: blog.id }).unwrap();
      showSubmittedData("Blog deleted successfully", "success");
      setOpenDelete(false);
    } catch (error) {
      console.error("Delete error:", error);
      showSubmittedData("Failed to delete blog", "error");
    }
  };

  const blogTitle = blog.blogTitle || "this blog";

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />

          <DropdownMenuItem asChild>
            <Link
              to={`/dashboard/blogs/edit/${blog.id}`}
              onClick={() => setDropdownOpen(false)}
            >
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onSelect={(e) => {
              e.preventDefault();
              setDropdownOpen(false);
              setOpenDelete(true);
            }}
          >
            <Trash className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteModal
        open={openDelete}
        onOpenChange={setOpenDelete}
        title="Delete Blog"
        description={`Are you sure you want to delete the blog "${blogTitle}"? This action cannot be undone.`}
        onDelete={handleDelete}
      />
    </>
  );
};

export default ActionCell;