import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

if (!baseUrl) {
    console.warn("API URL is missing in .env file");
}

export const baseApi = createApi({
    baseQuery: fetchBaseQuery({
        baseUrl,
        credentials: "include",
        prepareHeaders: (headers) => {
            return headers;
        },
    }),
    tagTypes: ["User", "Post", "Products", "Category", "Order"],
    endpoints: () => ({}),
});
