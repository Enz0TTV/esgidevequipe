import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
    Newspaper,
    Package,
    ShoppingBag,
    ArrowRight,
    Sparkles,
    Calendar,
    Folder,
    Star,
} from "lucide-react";

const categoryIcons: Record<string, any> = {
    EVENT: Calendar,
    PROJECT: Folder,
    HIGHLIGHT: Star,
    GENERAL: Newspaper,
};

const categoryLabels: Record<string, string> = {
    EVENT: "Événement",
    PROJECT: "Projet",
    HIGHLIGHT: "Mise en avant",
    GENERAL: "Général",
};

const categoryColors: Record<string, string> = {
    EVENT: "from-blue-500 to-cyan-500",
    PROJECT: "from-orange-500 to-amber-500",
    HIGHLIGHT: "from-pink-500 to-rose-500",
    GENERAL: "from-primary-500 to-accent-500",
};

export default async function HomePage() {
    const news = await prisma.news.findMany({
        where: { status: "PUBLISHED" },
        include: { author: true },
        orderBy: { createdAt: "desc" },
        take: 6,
    });

    const stats = {
        news: await prisma.news.count({ where: { status: "PUBLISHED" } }),
        items: await prisma.inventoryItem.count(),
        products: await prisma.product.count({ where: { status: "AVAILABLE" } }),
    };

    return (
        <div className="relative">
            {/* Background orbs */}
            <div className="glow-orb w-96 h-96 bg-primary-500 top-20 -left-48" />
            <div className="glow-orb w-80 h-80 bg-accent-500 top-40 right-0" />
            <div className="glow-orb w-64 h-64 bg-pink-500 bottom-20 left-1/3" />

            {/* Hero Section */}
            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
                <div className="text-center animate-fade-in">
                    <div className="inline-flex items-center gap-2 glass-light rounded-full px-4 py-1.5 mb-6">
                        <Sparkles size={14} className="text-primary-400" />
                        <span className="text-sm text-surface-300">
                            Portail Étudiant ESGI
                        </span>
                    </div>
                    <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6">
                        <span className="gradient-text">ESGI Hub</span>
                    </h1>
                    <p className="text-lg sm:text-xl text-surface-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Votre espace centralisé pour les actualités, l&apos;inventaire du hacklab et le marketplace étudiant.
                    </p>

                    {/* Stats cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-16">
                        {[
                            {
                                icon: Newspaper,
                                label: "Articles publiés",
                                value: stats.news,
                                color: "from-primary-500 to-primary-600",
                            },
                            {
                                icon: Package,
                                label: "Matériel disponible",
                                value: stats.items,
                                color: "from-accent-500 to-accent-600",
                            },
                            {
                                icon: ShoppingBag,
                                label: "Annonces actives",
                                value: stats.products,
                                color: "from-pink-500 to-rose-500",
                            },
                        ].map((stat, i) => (
                            <div
                                key={i}
                                className="glass-card p-5 text-center animate-slide-up"
                                style={{ animationDelay: `${i * 100}ms` }}
                            >
                                <div
                                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-3`}
                                >
                                    <stat.icon size={20} className="text-white" />
                                </div>
                                <div className="text-2xl font-bold text-white">{stat.value}</div>
                                <div className="text-xs text-surface-400 mt-1">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* News Section */}
            <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <Newspaper size={16} className="text-white" />
                        </div>
                        Dernières Actualités
                    </h2>
                    <Link
                        href="/news"
                        className="flex items-center gap-1.5 text-sm text-primary-400 hover:text-primary-300 font-medium transition-colors"
                    >
                        Tout voir
                        <ArrowRight size={14} />
                    </Link>
                </div>

                {news.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <Newspaper size={48} className="text-surface-600 mx-auto mb-4" />
                        <p className="text-surface-400">Aucune actualité publiée pour le moment.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {news.map((article: any, i: number) => {
                            const CatIcon = categoryIcons[article.category] || Newspaper;
                            return (
                                <article
                                    key={article.id}
                                    className="glass-card p-6 flex flex-col animate-slide-up"
                                    style={{ animationDelay: `${i * 80}ms` }}
                                >
                                    <div className="flex items-center gap-2 mb-4">
                                        <div
                                            className={`w-8 h-8 rounded-lg bg-gradient-to-br ${categoryColors[article.category] || categoryColors.GENERAL
                                                } flex items-center justify-center`}
                                        >
                                            <CatIcon size={14} className="text-white" />
                                        </div>
                                        <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                                            {categoryLabels[article.category] || article.category}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-3 line-clamp-2">
                                        {article.title}
                                    </h3>
                                    <p className="text-sm text-surface-400 line-clamp-3 mb-4 flex-1 leading-relaxed">
                                        {article.content}
                                    </p>
                                    <div className="flex items-center justify-between pt-4 border-t border-surface-700/50">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                                <span className="text-[10px] font-bold text-white">
                                                    {article.author.name.charAt(0)}
                                                </span>
                                            </div>
                                            <span className="text-xs text-surface-500">
                                                {article.author.name}
                                            </span>
                                        </div>
                                        <span className="text-xs text-surface-600">
                                            {new Date(article.createdAt).toLocaleDateString("fr-FR", {
                                                day: "numeric",
                                                month: "short",
                                            })}
                                        </span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}
