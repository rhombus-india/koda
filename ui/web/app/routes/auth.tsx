import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import * as z from 'zod'
import api from '~/lib/api'
import { useAuthStore } from '~/store/auth-store'

import { Button } from '~/components/ui/button'
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '~/components/ui/form'
import { Alert, AlertDescription } from '~/components/ui/alert' // I should add alert component if needed

const authSchema = z.object({
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
    full_name: z.string().optional(),
})

type AuthFormValues = z.infer<typeof authSchema>

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()

    const form = useForm<AuthFormValues>({
        resolver: zodResolver(authSchema),
        defaultValues: {
            email: '',
            password: '',
            full_name: '',
        },
    })

    async function onSubmit(values: AuthFormValues) {
        setError(null)
        setIsLoading(true)
        try {
            if (isLogin) {
                const response = await api.post('/auth/signin', {
                    email: values.email,
                    password: values.password,
                })
                // Store in Zustand
                useAuthStore.getState().setAuth(response.data.user, response.data.token.access_token)
                console.log('Login success:', response.data)
                navigate('/')
            } else {
                const response = await api.post('/auth/signup', {
                    email: values.email,
                    password: values.password,
                    full_name: values.full_name,
                })
                console.log('Signup success:', response.data)
                // Store token if returned
                if (response.data.token?.access_token) {
                    useAuthStore.getState().setAuth(response.data.user, response.data.token.access_token)
                    navigate('/')
                } else {
                    setIsLogin(true)
                }
            }
        } catch (err: any) {
            console.error('Auth error:', err)
            setError(
                err.response?.data?.detail ||
                'An error occurred. Please check your credentials and try again.'
            )
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-gray-900 sm:px-6 lg:px-8">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1 text-center">
                    <CardTitle className="text-2xl font-bold">
                        {isLogin ? 'Sign in to your account' : 'Create an account'}
                    </CardTitle>
                    <CardDescription>
                        {isLogin
                            ? 'Enter your email below to login to your account'
                            : 'Enter your details below to create your account'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {error && (
                        <div className="mb-4 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                            {error}
                        </div>
                    )}
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            {!isLogin && (
                                <FormField
                                    control={form.control}
                                    name="full_name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl>
                                                <Input placeholder="John Doe" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            )}
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input placeholder="m@example.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Password</FormLabel>
                                        <FormControl>
                                            <Input type="password" placeholder="••••••••" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
                            </Button>
                        </form>
                    </Form>
                </CardContent>
                <CardFooter className="flex flex-col space-y-2 text-center text-sm">
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin)
                            setError(null)
                            form.reset()
                        }}
                        className="text-primary hover:underline"
                    >
                        {isLogin
                            ? "Don't have an account? Sign Up"
                            : 'Already have an account? Sign In'}
                    </button>
                </CardFooter>
            </Card>
        </div>
    )
}
