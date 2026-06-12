// import Input from "@/components/form/InputField"
// import { KeyRound } from "lucide-react"
// import type React from "react"
// import { useState } from "react"

// export default function OtpPage() {
//     const [otp, setOtp] = useState(Array(4).fill(""));
//     const [isLoading, setIsLoading] = useState(false)
//     const [isVerified, setIsVerified] = useState(false)

//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault()
//         setIsLoading(true)

//         // Simulate API call
//         await new Promise((resolve) => setTimeout(resolve, 1000))

//         setIsLoading(false)
//         setIsVerified(true)
//     }

//     return (
//         <div className="min-h-screen flex items-center justify-center">
//             <div className="w-full max-w-md">
//                 <div className="bg-white rounded-xl border border-primary-800 shadow-lg p-8">
//                     {/* Header */}
//                     <div className="w-16 h-16 bg-primary-100 rounded-xl flex items-center justify-center mx-auto mb-4">
//                         <KeyRound className="text-white" />
//                     </div>
//                     <div className="text-center mb-8">
//                         <h1 className="text-2xl font-bold text-black mb-2">OTP</h1>
//                         <p className="text-secondary text-sm">
//                             Enter your email and we’ll send you a reset link.
//                         </p>
//                     </div>

//                     {/* Form */}
//                     {isVerified ? (
//                         <div className="text-center text-green-600 font-medium">
//                             ✅ Your account has been verified successfully
//                         </div>
//                     ) : (
//                         <form onSubmit={handleSubmit} className="space-y-6">
//                             <div>
//                                 <label htmlFor="email" className="block text-sm font-medium text-black mb-2">
//                                     Email Address
//                                 </label>
//                                 <div className="grid grid-cols-4 gap-6">
//                                     {otp.map((digit, index) => (
//                                         <Input
//                                             key={index}
//                                             type="text"
//                                             maxLength={1}
//                                             value={digit}
//                                             // onChange={handleInput}
//                                             // onKeyDown={handleKeyDown}
//                                             // onFocus={handleFocus}
//                                             // onPaste={handlePaste}
//                                             // ref={(el) => (inputRefs.current[index] = el)}
//                                             className="shadow-xs flex w-[64px] items-center justify-center rounded-lg border border-stroke bg-white p-2 text-center text-2xl font-medium text-gray-5 outline-none sm:text-4xl dark:border-dark-3 dark:bg-white/5"
//                                         />
//                                     ))}
//                                 </div>

//                             </div>

//                             <button
//                                 type="submit"
//                                 disabled={isLoading}
//                                 className="w-full bg-primary-200 text-white py-3 px-4 rounded-xl font-medium hover:bg-primary-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
//                             >
//                                 {isLoading ? (
//                                     <div className="flex items-center justify-center">
//                                         <svg
//                                             className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
//                                             xmlns="http://www.w3.org/2000/svg"
//                                             fill="none"
//                                             viewBox="0 0 24 24"
//                                         >
//                                             <circle
//                                                 className="opacity-25"
//                                                 cx="12"
//                                                 cy="12"
//                                                 r="10"
//                                                 stroke="currentColor"
//                                                 strokeWidth="4"
//                                             ></circle>
//                                             <path
//                                                 className="opacity-75"
//                                                 fill="currentColor"
//                                                 d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                                             ></path>
//                                         </svg>
//                                         Sending...
//                                     </div>
//                                 ) : (
//                                     "Send Reset Link"
//                                 )}
//                             </button>
//                         </form>
//                     )}
//                 </div>
//             </div>
//         </div>
//     )
// }
