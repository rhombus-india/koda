import { Link, useLocation } from "react-router";
import {
    LayoutDashboard,
    Folder,
    Search,
    Bell,
    Moon,
    Plus,
    ChevronDown,
    X
} from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Separator } from "~/components/ui/separator";
import { useAuthStore } from "~/store/auth-store";

interface DashboardLayoutProps {
    children: React.ReactNode;
}

const navItems = [
    { name: "Dashboard", icon: LayoutDashboard, href: "/" },
    { name: "Projects", icon: Folder, href: "/projects" },
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
    const location = useLocation();
    const user = useAuthStore((state) => state.user);

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            {/* Sidebar */}
            <aside className="hidden w-64 flex-col border-r bg-slate-950 text-slate-50 md:flex">
                <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                            <div className="h-4 w-4 bg-white rounded-sm rotate-45" />
                        </div>
                        <span className="text-xl font-bold">DataFlow</span>
                    </div>
                    <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                <ScrollArea className="flex-1 px-3 py-4">
                    <div className="mb-4">
                        <Button variant="ghost" className="w-full justify-between font-semibold text-slate-400 hover:text-white hover:bg-slate-800 px-3">
                            My Workspace
                            <ChevronDown className="h-4 w-4" />
                        </Button>
                        <div className="mt-2 space-y-1">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    to={item.href}
                                    className={cn(
                                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-slate-800",
                                        location.pathname === item.href
                                            ? "bg-blue-600 text-white hover:bg-blue-700"
                                            : "text-slate-400 hover:text-white"
                                    )}
                                >
                                    <item.icon className="h-4 w-4" />
                                    {item.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </ScrollArea>

                <div className="mt-auto border-t border-slate-800 p-4">
                    <div
                        className="flex items-center gap-3 px-2 py-3 rounded-lg hover:bg-slate-800 cursor-pointer transition-colors group"
                        onClick={() => useAuthStore.getState().clearAuth()}
                    >
                        <Avatar className="h-9 w-9 border border-slate-700">
                            <AvatarImage src="" />
                            <AvatarFallback className="bg-slate-700 text-slate-200">
                                {user?.full_name?.split(' ').map(n => n[0]).join('') || user?.email[0].toUpperCase() || 'U'}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col flex-1 min-w-0">
                            <span className="text-sm font-semibold truncate text-white">{user?.full_name || 'User'}</span>
                            <span className="text-xs text-slate-500 truncate group-hover:text-slate-400">{user?.email || 'user@example.com'}</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Header */}
                <header className="flex h-16 items-center justify-between border-b bg-white px-8 dark:bg-slate-950">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search projects, jobs, workflows..."
                            className="pl-10 h-10 w-full bg-slate-50 border-none dark:bg-slate-900"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" className="text-muted-foreground">
                            <Moon className="h-5 w-5" />
                        </Button>
                        <div className="relative">
                            <Button variant="ghost" size="icon" className="text-muted-foreground">
                                <Bell className="h-5 w-5" />
                            </Button>
                            <span className="absolute top-2 right-2 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white">
                                3
                            </span>
                        </div>
                        <Separator orientation="vertical" className="h-6" />
                        <div className="h-8 w-8 rounded-full bg-slate-200" />
                    </div>
                </header>

                {/* Dashboard Content */}
                <main className="flex-1 overflow-y-auto bg-slate-50/50 p-8 dark:bg-slate-900/50">
                    {children}
                </main>
            </div>
        </div>
    );
}
