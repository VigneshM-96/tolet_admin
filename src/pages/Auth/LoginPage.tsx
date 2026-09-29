import { InlineFormError } from "@/components/inline-form-error";
import { ToletBrand } from "@/components/shared/ToletBrand";
import { Input } from "@/components/ui/input";
import { setUser } from "@/redux/api/authSlice";
import { useLoginUserMutation } from "@/redux/store/endpoints/userEndpoints";
import { Eye, EyeClosed } from "lucide-react";
import type React from "react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { landingPathForRole } from "@/routes/paths";

type ApiErrorPayload = {
    success?: boolean;
    statusCode?: number;
    message?: string;
};

type RTKBaseQueryError =
    | { status: number; data?: ApiErrorPayload | unknown }
    | {
        status: "FETCH_ERROR" | "PARSING_ERROR" | "TIMEOUT" | "CUSTOM_ERROR";
        error: string;
    };

function getErrorMessage(err: unknown): string {
    if (typeof err === "object" && err !== null && "status" in err) {
        const anyErr = err as RTKBaseQueryError;

        if (anyErr.status === "FETCH_ERROR") {
            return "Cannot reach the server. Make sure the backend is running on port 7088.";
        }

        if (typeof anyErr.status === "number") {
            const data = (anyErr as { data?: ApiErrorPayload }).data;
            return data?.message || `Request failed (${anyErr.status})`;
        }

        if ("error" in anyErr && typeof anyErr.error === "string") {
            return anyErr.error;
        }
    }

    return "Login failed. Please try again.";
}

const LoginSchema = z.object({
    email: z.string().min(1, "Email is required").email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof LoginSchema>;
type FieldErrors = Partial<Record<keyof LoginFormData, string>>;

export default function AdminLogin() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [loginUser, { isLoading }] = useLoginUserMutation();

    const [formData, setFormData] = useState<LoginFormData>({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [serverError, setServerError] = useState<string>("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        setFormData((prev) => ({ ...prev, [id]: value }));

        if (id === "email" || id === "password") {
            setFieldErrors((prev) => ({ ...prev, [id]: "" }));
        }

        if (serverError) setServerError("");
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError("");
        setFieldErrors({});

        const parseResult = LoginSchema.safeParse(formData);
        if (!parseResult.success) {
            const errors: FieldErrors = {};
            for (const issue of parseResult.error.issues) {
                const key = issue.path[0] as keyof LoginFormData | undefined;
                if (key && !errors[key]) errors[key] = issue.message;
            }
            setFieldErrors(errors);
            return;
        }

        try {
            const data = await loginUser({
                email: formData.email.trim(),
                password: formData.password,
            }).unwrap();

            localStorage.setItem("token", data.token);
            dispatch(setUser(data));
            // Managers have no dashboard home — send each role to its own landing page.
            navigate(landingPathForRole(data?.admin?.role));
        } catch (err) {
            setServerError(getErrorMessage(err));
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="backdrop-blur-lg rounded-lg border border-[#0b8be0]/20 bg-white/95 shadow-lg p-8">
                    <div className="flex justify-center mb-6">
                        <ToletBrand height={36} />
                    </div>

                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-[#191c1e] mb-2">Admin Login</h1>
                        <p className="text-[#6b7280] text-sm">
                            Welcome back! Please sign in to continue.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-[#191c1e] mb-2">
                                Email Address
                            </label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@tolet.city"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                            <InlineFormError message={fieldErrors.email || ""} />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-[#191c1e] mb-2">
                                Password
                            </label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#6b7280] hover:text-[#191c1e] transition-colors"
                                >
                                    {showPassword ? (
                                        <Eye className="w-5 h-5 text-[#0b8be0]" />
                                    ) : (
                                        <EyeClosed className="w-5 h-5 text-[#0b8be0]" />
                                    )}
                                </button>
                            </div>
                            <div className="mt-2">
                                <InlineFormError message={fieldErrors.password || ""} />
                                <InlineFormError message={serverError} />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#0b8be0] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#0979c6] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0b8be0] focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
