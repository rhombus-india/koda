import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import api from "~/lib/api";
import { useAuthStore } from "~/store/auth-store";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const navigate = useNavigate();
    const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem("auth_token");
            if (!token) {
                setIsAuthorized(false);
                navigate("/auth", { replace: true });
                return;
            }

            try {
                // Verify with /users/me (more secure)
                const response = await api.get("/users/me");
                // Sync with store
                useAuthStore.getState().setUser(response.data);
                setIsAuthorized(true);
            } catch (error) {
                console.error("Authorization failed:", error);
                useAuthStore.getState().clearAuth();
                setIsAuthorized(false);
                navigate("/auth", { replace: true });
            }
        };

        checkAuth();
    }, [navigate]);

    if (isAuthorized === null) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                    <p className="text-sm font-medium text-slate-500">Checking authorization...</p>
                </div>
            </div>
        );
    }

    return isAuthorized ? <>{children}</> : null;
}
