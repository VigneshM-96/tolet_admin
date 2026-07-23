export interface BlogItem {
  id: string;
  blogTitle: string;
  blogUrl: string | null;
  metaDescription: string | null;
  category: string | null;
  description: string;
  coverImg: string;
  createdAt: string;
  updatedAt: string;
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
