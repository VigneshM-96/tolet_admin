
export interface BlogItem {
  id: string;
  title: string;
  content: string;
  image: string;
  url: string;
  category: string;
  created_at: string;
  updated_at: string;
}

export interface BlogsPagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

export interface BlogsResponse {
  success: boolean;
  statusCode: number;
  data: BlogItem[];
  pagination: BlogsPagination;
}

export interface AddBlogPayload {
  title: string;
  content: string;
  url: string;
  image: File;
}

export interface UpdateBlogPayload {
  id: string;
  title?: string;
  content?: string;
  url?: string;
  image?: File;
}

export interface BlogCategoryItem {
  id?: string;
  name: string;
  slug?: string;
}
