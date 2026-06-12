import type { Admin } from "./admin.interface";

export interface IResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface ILoginData {
    message: string;
    token: string;
    admin: Admin;
}

export interface ILoginValue {
    email: string;
    password: string;
}


export interface ChangePasswordPayload {
    old_password: string
    new_password: string
    userId?: string
}

export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    pages: number;
    has_next: boolean;
    has_prev: boolean;
}
