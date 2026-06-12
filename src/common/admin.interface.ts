export type Role = 'admin' | 'superadmin' | 'manager' | 'all' | '';

export type AdminCreatePayload = {
  name: string;
  email: string;
  phone: string;
  role: Role; 
  password: string;
};

export type AdminUpdatePayload = {
  name?: string;
  email?: string;
  phone?: string;
  role?: Role;
  is_active?: boolean;
};

export interface AdminCreateResponse {
  newAdmin: {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: Role;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    created_by: string;
  };
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  is_active: boolean;
  last_login: string | null; 
  created_at: string; 
  updated_at: string;
  created_by: string;
}

export type AdminList = Admin[];