import type { IResponse, PaginationMeta } from "./common.interface";

export interface UnsubscriberItem {
  id: string;
  email: string;
  name: string;
  reason: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export type UnsubscribersResponse = IResponse<UnsubscriberItem[]> & {
  pagination: PaginationMeta;
};
