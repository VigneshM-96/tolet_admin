import { createSlice } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";
import type { ILoginData } from "@/common/common.interface";

interface AuthState {
    user: ILoginData | null;
    initialized: boolean;
}

const savedUser = localStorage.getItem("user");

const initialState: AuthState = {
    user: savedUser ? JSON.parse(savedUser) : null,
    initialized: false,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
            localStorage.setItem("token", action.payload.token || "");
            localStorage.setItem("userRole", action.payload.admin?.role || "");
            localStorage.setItem("user", JSON.stringify(action.payload));
        },
        clearUser: (state) => {
            state.user = null;
            localStorage.removeItem("token");
            localStorage.removeItem("userRole");
            localStorage.removeItem("user");
        },
        setInitialized: (state, action) => {
            state.initialized = action.payload as boolean;
        },
    },
});

export const { setUser, clearUser, setInitialized } = authSlice.actions;
export default authSlice.reducer;

export const selectUser = (state: RootState) => state.user.user;
export const selectInitialized = (state: RootState) => state.user.initialized;
export const selectRole = (state: RootState) => state.user.user?.admin?.role ?? "";
