import type { ChangePasswordPayload } from "@/common/common.interface"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { useChangePasswordMutation } from "@/redux/store/endpoints/userEndpoints"
import { useMemo, useState } from "react"
import PasswordStrengthChecker from "./password-strength"
import { useToast } from "@/utils/use-toast"

const PasswordChangeForm = () => {
    const [changePassword] = useChangePasswordMutation()
    const [oldPassword, setOldPassword] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [error, setError] = useState("")
    const { toast } = useToast()

    const passwordsMatch = useMemo(() => password === confirmPassword, [password, confirmPassword])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")

        if (!passwordsMatch) {
            setError("New passwords do not match!")
            return
        }

        try {
            const payload: ChangePasswordPayload = {
                old_password: oldPassword,
                new_password: password,
            }
            await changePassword(payload).unwrap()
            toast({
                title: "Password updated successfully!",
                type: "success"
            })
            setOldPassword("")
            setPassword("")
            setConfirmPassword("")

        } catch (err: any) {
            toast({
                title: "Failed to update password!",
                type: "error"
            })
            if (err?.data?.message) {
                setError(err.data.message)
            } else {
                setError("Failed to update password!")
            }
        }
    }

    return (
        <div className="w-full h-full">
            <Card className="shadow-none rounded-2xl border-none p-0 bg-transparent">
                <CardHeader className="p-0">
                    <CardTitle className="text-2xl font-semibold">Change Password</CardTitle>
                </CardHeader>
                <Separator />
                <CardContent className="space-y-4 my-0 p-0">
                    <p className="text-sm text-muted-foreground">
                        For security, use a strong password. Strength indicator below will help.
                    </p>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="oldPassword">Old Password</Label>
                            <Input
                                id="oldPassword"
                                type="password"
                                placeholder="Enter old password"
                                value={oldPassword}
                                onChange={(e) => setOldPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <PasswordStrengthChecker password={password} setPassword={setPassword} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="Re-enter new password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}
                        <Button
                            type="submit"
                            className="w-full py-6"
                            disabled={!oldPassword || !password || !confirmPassword || !passwordsMatch}
                        >
                            Update Password
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

export default PasswordChangeForm
