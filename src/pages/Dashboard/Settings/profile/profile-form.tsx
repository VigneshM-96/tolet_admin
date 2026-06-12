import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { selectUser } from '@/redux/api/authSlice'
import { useGetAdminByIdQuery } from '@/redux/store/endpoints/adminsEndpoints'
import { useUpdateUserMutation } from '@/redux/store/endpoints/userEndpoints'
import { showSubmittedData } from '@/utils/show-submitted-data'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSelector } from 'react-redux'
import { z } from 'zod'

const profileFormSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must not be longer than 50 characters."),
  email: z
    .string()
    .email("Please enter a valid email."),
  phone: z
    .string()
    .min(10, "Phone number must be at least 10 digits.")
    .max(15, "Phone number must not exceed 15 digits."),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

const defaultValues: Partial<ProfileFormValues> = {
  name: "",
  email: "admin@bitstep.com",
  phone: "",
}

export default function ProfileForm() {
  const userData = useSelector(selectUser)
  const userId = userData?.admin?.id || ""
  const { data: userInfo, refetch: userRefetch } = useGetAdminByIdQuery(
    { id: userId },
    { skip: !userId }
  )

  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues,
    mode: 'onChange',
  })

  useEffect(() => {
    if (userInfo?.data) {
      form.reset({
        name: userInfo.data.name || "",
        email: userInfo.data.email || "",
        phone: userInfo.data.phone || "",
      })
    }
  }, [userInfo, form])

  const handleSubmit = async (data: ProfileFormValues) => {
    const name = data.name.trim()
    const phone = data.phone.trim()

    try {
      await updateUser({ body: { name, phone } }).unwrap()
      showSubmittedData("User updated successfully")
      userRefetch()
    } catch (error) {
      showSubmittedData("User update failed", "error")
      console.error(error)
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-8"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="William Kim" {...field} />
              </FormControl>
              <FormDescription>Your full legal name.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Address</FormLabel>
              <FormControl>
                <Input placeholder="admin@bitstep.com" {...field} disabled />
              </FormControl>
              <FormDescription>
                This email is fixed and cannot be changed.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="+6601XXXXXXXXX" {...field} />
              </FormControl>
              <FormDescription>Your primary contact number.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full py-6"
          disabled={isUpdating || form.formState.isSubmitting}
        >
          {isUpdating ? (
            <>
              <svg
                className="mr-2 h-4 w-4 animate-spin"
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
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Updating Profile...
            </>
          ) : (
            "Update Profile"
          )}
        </Button>
      </form>
    </Form>
  )
}