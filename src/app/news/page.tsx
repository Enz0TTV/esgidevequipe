import { prisma } from "@/lib/prisma";
import Link from "next/link";
import {
    Newspaper,
    Calendar,
    Folder,
    Star,
    PenSquare,
    ArrowLeft,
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

export default async function NewsPage() {
    const news = await prisma.news.findMany({
        where: { status: "PUBLISHED" },
        include: { author: true },
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
            <div className="glow-orb w-80 h-80 bg-primary-500 -top-20 -right-20" />

            <div className="flex items-center justify-between mb-8">
                <div>
                    <Link
                        href="/"
                        className="flex items-center gap-1.5 text-surface-400 hover:text-white text-sm mb-3 transition-colors"
                    >
                        <ArrowLeft size={14} />
                        Retour
                    </Link>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                            <Newspaper size={20} className="text-white" />
                        </div>
                        Actualités
                    </h1>
                </div>
                <Link href="/news/propose" className="gradient-btn flex items-center gap-2">
                    <PenSquare size={16} />
                    Proposer un article
                </Link>
            </div>

            {news.length === 0 ? (
                <div className="glass-card p-16 text-center">
                    <Newspaper size={56} className="text-surface-600 mx-auto mb-4" />
                    <p className="text-surface-400 text-lg">Aucune actualité publiée</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {news.map((article: any, i: number) => {
                        const CatIcon = categoryIcons[article.category] || Newspaper;
                        return (
                            <article
                                key={article.id}
                                className="glass-card p-6 flex flex-col animate-slide-up"
                                style={{ animationDelay: `${i * 60}ms` }}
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
                                <h3 className="text-lg font-bold text-white mb-3">{article.title}</h3>
                                <p className="text-sm text-surface-400 mb-4 flex-1 leading-relaxed">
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
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </span>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
