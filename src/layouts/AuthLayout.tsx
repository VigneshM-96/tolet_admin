import { Outlet } from "react-router-dom";

export default function AuthLayout() {
    return (
        <div className="relative min-h-screen bg-gradient-to-br from-[#eff8ff] via-white to-[#dae2ff]">
            <div className="absolute inset-0 -z-10 opacity-40">
                <div className="absolute left-1/2 top-24 h-72 w-72 -translate-x-1/2 rounded-full bg-[#0b8be0]/20 blur-3xl" />
                <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-[#003d9b]/10 blur-3xl" />
            </div>
            <Outlet />
        </div>
    );
}
