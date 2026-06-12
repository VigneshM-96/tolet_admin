import { Input } from "@/components/ui/input"
import { useForgetPasswordMutation } from "@/redux/store/endpoints/userEndpoints"
import { KeyRound } from "lucide-react"
import type React from "react"
import { useState } from "react"

export default function ForgotPassword() {
    const [forgetPassword, { isLoading, isError, error }] = useForgetPasswordMutation()
    const [email, setEmail] = useState("")
    const [submitted, setSubmitted] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await forgetPassword({ email }).unwrap()
            setSubmitted(true)
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-full max-w-md">
                <div className="backdrop-blur-xl rounded-xl border border-primary-800 shadow-lg p-8">
                    {/* Header */}
                    <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                        <KeyRound className="text-white" />
                    </div>
                    <div className="text-center mb-8">
                        <h1 className="text-2xl font-bold text-black mb-2">Forgot Password</h1>
                        <p className="text-primary text-sm">
                            Enter your email and we’ll send you a reset link.
                        </p>
                    </div>

                    {/* Form */}
                    {submitted ? (
                        <div className="text-center text-primary-300 font-medium border border-primary-800 rounded-lg p-4">
                            A reset link has been sent to your email.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
                                    Email Address
                                </label>
                                <Input
                                    placeholder="admin@domain.com"
                                    id="email"
                                    type="email"
                                    onChange={(e) => setEmail(e.target.value)}
                                    value={email}
                                    required
                                />
                                {
                                    isError &&
                                    //@ts-expect-error
                                    <p className="text-xs text-destructive text-left w-full italic mt-2">* {error?.data?.message}</p>
                                }
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-primary-200 text-white py-3 px-4 rounded-xl font-medium hover:bg-primary-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center">
                                        <svg
                                            className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                                            xmlns="http://www.w3.org/2000/svg"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                        >
                                            <circle
                                                className="opacity-25"
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                            ></circle>
                                            <path
                                                className="opacity-75"
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                            ></path>
                                        </svg>
                                        Sending...
                                    </div>
                                ) : (
                                    "Send Reset Link"
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}
