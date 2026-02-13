"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Newspaper,
    Package,
    CheckCircle,
    XCircle,
    Clock,
    Loader2,
    RotateCcw,
    Users,
    TrendingUp,
    AlertTriangle,
} from "lucide-react";

interface NewsItem {
    id: string;
    title: string;
    content: string;
    category: string;
    status: string;
    author: { name: string };
    createdAt: string;
}

interface LoanItem {
    id: string;
    quantity: number;
    status: string;
    reason: string;
    item: { name: string; quantity: number };
    user: { name: string; email: string };
    createdAt: string;
}

export default function DashboardPage() {
    const { data: session, status: authStatus } = useSession();
    const router = useRouter();
    const [pendingNews, setPendingNews] = useState<NewsItem[]>([]);
    const [loanRequests, setLoanRequests] = useState<LoanItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [tab, setTab] = useState<"news" | "loans">("news");

    const role = (session?.user as any)?.role;

    useEffect(() => {
        if (authStatus === "unauthenticated") {
            router.push("/login");
            return;
        }
        if (authStatus === "authenticated" && role !== "ADMIN" && role !== "RP") {
            router.push("/");
            return;
        }

        if (authStatus === "authenticated") {
            fetchData();
        }
    }, [authStatus, role]);

    const fetchData = async () => {
        setLoading(true);
        const [newsRes, loansRes] = await Promise.all([
            fetch("/api/news?status=PENDING"),
            fetch("/api/inventory/loan"),
        ]);
        const newsData = await newsRes.json();
        const loansData = await loansRes.json();
        setPendingNews(Array.isArray(newsData) ? newsData : []);
        setLoanRequests(Array.isArray(loansData) ? loansData : []);
        setLoading(false);
    };

    const handleNewsAction = async (id: string, status: "PUBLISHED" | "REJECTED") => {
        setActionLoading(id);
        try {
            await fetch(`/api/news/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            fetchData();
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    };

    const handleLoanAction = async (id: string, status: "APPROVED" | "REJECTED" | "RETURNED") => {
        setActionLoading(id);
        try {
            await fetch(`/api/inventory/loan/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            fetchData();
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    };

    if (authStatus === "loading" || loading) {
        return (
            <div className="flex justify-center items-center min-h-[60vh]">
                <Loader2 size={32} className="text-primary-400 animate-spin" />
            </div>
        );
    }

    const pendingLoans = loanRequests.filter((l) => l.status === "PENDING");
    const approvedLoans = loanRequests.filter((l) => l.status === "APPROVED");

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
            <div className="glow-orb w-72 h-72 bg-primary-500 -top-10 -left-20" />

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                        <LayoutDashboard size={20} className="text-white" />
                    </div>
                    Dashboard {role === "RP" ? "RP" : "Admin"}
                </h1>
                <p className="text-surface-400 mt-1">Gérez les validations et le suivi</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
                {[
                    { icon: Clock, label: "Articles en attente", value: pendingNews.length, color: "from-yellow-500 to-amber-500" },
                    { icon: Package, label: "Emprunts en attente", value: pendingLoans.length, color: "from-blue-500 to-cyan-500" },
                    { icon: CheckCircle, label: "Emprunts actifs", value: approvedLoans.length, color: "from-green-500 to-emerald-500" },
                    { icon: TrendingUp, label: "Total demandes", value: loanRequests.length, color: "from-purple-500 to-pink-500" },
                ].map((stat, i) => (
                    <div key={i} className="glass-card p-5 animate-slide-up" style={{ animationDelay: `${i * 80}ms` }}>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                            <stat.icon size={20} className="text-white" />
                        </div>
                        <div className="text-2xl font-bold text-white">{stat.value}</div>
                        <div className="text-xs text-surface-400 mt-1">{stat.label}</div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                <button
                    onClick={() => setTab("news")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === "news" ? "bg-primary-500/20 text-primary-300" : "text-surface-400 hover:text-white glass-light"
                        }`}
                >
                    <Newspaper size={16} />
                    Articles ({pendingNews.length})
                </button>
                <button
                    onClick={() => setTab("loans")}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${tab === "loans" ? "bg-primary-500/20 text-primary-300" : "text-surface-400 hover:text-white glass-light"
                        }`}
                >
                    <Package size={16} />
                    Emprunts ({pendingLoans.length + approvedLoans.length})
                </button>
            </div>

            {/* News Tab */}
            {tab === "news" && (
                <div className="space-y-4 animate-fade-in">
                    {pendingNews.length === 0 ? (
                        <div className="glass-card p-12 text-center">
                            <CheckCircle size={48} className="text-green-500/50 mx-auto mb-3" />
                            <p className="text-surface-400">Aucun article en attente de validation</p>
                        </div>
                    ) : (
                        pendingNews.map((article) => (
                            <div key={article.id} className="glass-card p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="badge badge-pending">{article.category}</span>
                                            <span className="text-xs text-surface-500">
                                                par {article.author.name} •{" "}
                                                {new Date(article.createdAt).toLocaleDateString("fr-FR")}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-white mb-2">{article.title}</h3>
                                        <p className="text-sm text-surface-400 line-clamp-3">{article.content}</p>
                                    </div>
                                    <div className="flex gap-2 flex-shrink-0">
                                        <button
                                            onClick={() => handleNewsAction(article.id, "PUBLISHED")}
                                            disabled={actionLoading === article.id}
                                            className="gradient-btn-success gradient-btn flex items-center gap-1.5 text-sm py-2 px-4"
                                        >
                                            {actionLoading === article.id ? (
                                                <Loader2 size={14} className="animate-spin" />
                                            ) : (
                                                <CheckCircle size={14} />
                                            )}
                                            Valider
                                        </button>
                                        <button
                                            onClick={() => handleNewsAction(article.id, "REJECTED")}
                                            disabled={actionLoading === article.id}
                                            className="gradient-btn-danger gradient-btn flex items-center gap-1.5 text-sm py-2 px-4"
                                        >
                                            <XCircle size={14} />
                                            Refuser
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Loans Tab */}
            {tab === "loans" && (
                <div className="space-y-4 animate-fade-in">
                    {/* Pending Loans */}
                    {pendingLoans.length > 0 && (
                        <>
                            <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider flex items-center gap-2">
                                <AlertTriangle size={14} className="text-yellow-500" />
                                En attente de validation
                            </h3>
                            {pendingLoans.map((loan) => (
                                <div key={loan.id} className="glass-card p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="badge badge-pending">En attente</span>
                                                <span className="text-xs text-surface-500">
                                                    {loan.user.name} • {new Date(loan.createdAt).toLocaleDateString("fr-FR")}
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-white">
                                                {loan.item.name}{" "}
                                                <span className="text-surface-400 font-normal text-sm">
                                                    × {loan.quantity}
                                                </span>
                                            </h3>
                                            {loan.reason && (
                                                <p className="text-sm text-surface-400 mt-1">
                                                    Motif : {loan.reason}
                                                </p>
                                            )}
                                            <p className="text-xs text-surface-500 mt-1">
                                                Stock actuel : {loan.item.quantity}
                                            </p>
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <button
                                                onClick={() => handleLoanAction(loan.id, "APPROVED")}
                                                disabled={actionLoading === loan.id}
                                                className="gradient-btn-success gradient-btn flex items-center gap-1.5 text-sm py-2 px-4"
                                            >
                                                {actionLoading === loan.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                                                Valider
                                            </button>
                                            <button
                                                onClick={() => handleLoanAction(loan.id, "REJECTED")}
                                                disabled={actionLoading === loan.id}
                                                className="gradient-btn-danger gradient-btn flex items-center gap-1.5 text-sm py-2 px-4"
                                            >
                                                <XCircle size={14} />
                                                Refuser
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </>
                    )}

                    {/* Approved / Active Loans */}
                    {approvedLoans.length > 0 && (
                        <>
                            <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider flex items-center gap-2 mt-6">
                                <CheckCircle size={14} className="text-green-500" />
                                Emprunts en cours
                            </h3>
                            {approvedLoans.map((loan) => (
                                <div key={loan.id} className="glass-card p-6">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="badge badge-approved">En cours</span>
                                                <span className="text-xs text-surface-500">
                                                    {loan.user.name} • {new Date(loan.createdAt).toLocaleDateString("fr-FR")}
                                                </span>
                                            </div>
                                            <h3 className="font-bold text-white">
                                                {loan.item.name}{" "}
                                                <span className="text-surface-400 font-normal text-sm">× {loan.quantity}</span>
                                            </h3>
                                        </div>
                                        <button
                                            onClick={() => handleLoanAction(loan.id, "RETURNED")}
                                            disabled={actionLoading === loan.id}
                                            className="gradient-btn flex items-center gap-1.5 text-sm py-2 px-4"
                                        >
                                            {actionLoading === loan.id ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                                            Retourné
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </>
                    )}

                    {pendingLoans.length === 0 && approvedLoans.length === 0 && (
                        <div className="glass-card p-12 text-center">
                            <CheckCircle size={48} className="text-green-500/50 mx-auto mb-3" />
                            <p className="text-surface-400">Aucune demande d&apos;emprunt</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
