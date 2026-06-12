import React, { useEffect } from "react";
import AppRoutes from "@/routes/routeConfig";
import { useDispatch } from "react-redux";
import { setUser, clearUser, setInitialized, selectInitialized } from "@/redux/api/authSlice";
import { useCheckTokenExpiryQuery } from "@/redux/api/api";
import { useSelector } from "react-redux";
import { isJwtExpired } from "@/utils/jwt";
import { ToletBrand } from "@/components/shared/ToletBrand";

const AppInitializer: React.FC = () => {
    const dispatch = useDispatch();
    const token = localStorage.getItem("token") || "";
    const skipQuery = !token || isJwtExpired(token);

    const { data, isFetching, isError } = useCheckTokenExpiryQuery(undefined, {
        skip: skipQuery,
    });

    useEffect(() => {
        if (!token) {
            dispatch(clearUser());
            dispatch(setInitialized(true));
            return;
        }

        if (isJwtExpired(token)) {
            dispatch(clearUser());
            dispatch(setInitialized(true));
            return;
        }

        if (!isFetching) {
            if (data?.data) {
                dispatch(setUser(data.data));
            }
            if (isError) {
                dispatch(clearUser());
            }
            dispatch(setInitialized(true));
        }
    }, [token, data, isFetching, isError, dispatch]);

    const isInitialized = useSelector(selectInitialized);

    if (!isInitialized) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-[#f9f9f9]">
                <ToletBrand height={40} />
                <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
        );
    }

    return <AppRoutes />;
};

export default AppInitializer;
