"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
    Home,
    Newspaper,
    Package,
    ShoppingBag,
    LayoutDashboard,
    LogIn,
    LogOut,
    Menu,
    X,
    User,
} from "lucide-react";

export default function Navbar() {
    const { data: session } = useSession();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const role = (session?.user as any)?.role;

    const links = [
        { href: "/", label: "Accueil", icon: Home },
        { href: "/news", label: "Actualités", icon: Newspaper },
        { href: "/inventory", label: "Inventaire", icon: Package },
        { href: "/marketplace", label: "Marketplace", icon: ShoppingBag },
    ];

    if (role === "ADMIN" || role === "RP") {
        links.push({ href: "/dashboard", label: "Dashboard", icon: LayoutDashboard });
    }

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname.startsWith(href);

    return (
        <nav className="glass sticky top-0 z-50 border-b border-primary-500/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold text-white text-sm group-hover:shadow-lg group-hover:shadow-primary-500/30 transition-all">
                            E
                        </div>
                        <span className="font-bold text-lg hidden sm:block">
                            <span className="gradient-text">ESGI</span>{" "}
                            <span className="text-surface-400 font-normal">Hub</span>
                        </span>
                    </Link>

                    {/* Desktop navigation */}
                    <div className="hidden md:flex items-center gap-1">
                        {links.map((link) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${isActive(link.href)
                                            ? "bg-primary-500/20 text-primary-300 shadow-inner"
                                            : "text-surface-400 hover:text-white hover:bg-surface-800/50"
                                        }`}
                                >
                                    <Icon size={16} />
                                    {link.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* User section */}
                    <div className="hidden md:flex items-center gap-3">
                        {session?.user ? (
                            <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 glass-light rounded-xl px-3 py-1.5">
                                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                        <User size={14} className="text-white" />
                                    </div>
                                    <div className="text-sm">
                                        <span className="text-surface-300 font-medium">
                                            {session.user.name}
                                        </span>
                                        <span className="ml-2 badge badge-published text-[10px] py-0.5 px-2">
                                            {role}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => signOut({ callbackUrl: "/" })}
                                    className="flex items-center gap-1.5 text-surface-400 hover:text-red-400 text-sm font-medium transition-colors px-3 py-2 rounded-xl hover:bg-red-500/10"
                                >
                                    <LogOut size={16} />
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="gradient-btn flex items-center gap-2 text-sm"
                            >
                                <LogIn size={16} />
                                Connexion
                            </Link>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="md:hidden p-2 rounded-xl text-surface-400 hover:text-white hover:bg-surface-800/50 transition-colors"
                    >
                        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="md:hidden glass border-t border-primary-500/10 animate-slide-up">
                    <div className="px-4 py-3 space-y-1">
                        {links.map((link) => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive(link.href)
                                            ? "bg-primary-500/20 text-primary-300"
                                            : "text-surface-400 hover:text-white hover:bg-surface-800/50"
                                        }`}
                                >
                                    <Icon size={18} />
                                    {link.label}
                                </Link>
                            );
                        })}
                        <div className="border-t border-surface-700/50 pt-2 mt-2">
                            {session?.user ? (
                                <button
                                    onClick={() => signOut({ callbackUrl: "/" })}
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 w-full transition-colors"
                                >
                                    <LogOut size={18} />
                                    Déconnexion
                                </button>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-primary-300 hover:bg-primary-500/10 transition-colors"
                                >
                                    <LogIn size={18} />
                                    Connexion
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
}
