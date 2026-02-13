"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Send, Loader2, FileText, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function ProposeNewsPage() {
    const { data: session } = useSession();
    const router = useRouter();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState("GENERAL");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    if (!session?.user) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-20 text-center">
                <div className="glass-card p-10">
                    <AlertCircle size={48} className="text-yellow-500 mx-auto mb-4" />
                    <p className="text-surface-300 text-lg mb-4">
                        Vous devez être connecté pour proposer un article.
                    </p>
                    <Link href="/login" className="gradient-btn inline-flex items-center gap-2">
                        Se connecter
                    </Link>
                </div>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch("/api/news", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, content, category }),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Erreur lors de la soumission");
            }

            setSuccess(true);
            setTimeout(() => router.push("/news"), 2000);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fade-in">
                <div className="glass-card p-10">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-4">
                        <Send size={28} className="text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Article soumis !</h2>
                    <p className="text-surface-400">
                        {(session.user as any).role === "ADMIN" || (session.user as any).role === "RP"
                            ? "Votre article a été publié directement."
                            : "Votre article est en attente de validation par un administrateur."}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 relative">
            <div className="glow-orb w-64 h-64 bg-accent-500 -top-10 -left-20" />

            <Link
                href="/news"
                className="flex items-center gap-1.5 text-surface-400 hover:text-white text-sm mb-6 transition-colors"
            >
                <ArrowLeft size={14} />
                Retour aux actualités
            </Link>

            <div className="glass-card p-8 animate-fade-in">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                        <FileText size={24} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Proposer un article</h1>
                        <p className="text-sm text-surface-400">
                            {(session.user as any).role === "STUDENT"
                                ? "Votre article sera soumis à validation"
                                : "Votre article sera publié directement"}
                        </p>
                    </div>
                </div>

                {error && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 mb-6">
                        <AlertCircle size={16} className="text-red-400" />
                        <span className="text-sm text-red-300">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-surface-300 mb-2">
                            Titre
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Le titre de votre article..."
                            className="input-field"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-surface-300 mb-2">
                            Catégorie
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="input-field"
                        >
                            <option value="GENERAL">Général</option>
                            <option value="EVENT">Événement</option>
                            <option value="PROJECT">Projet</option>
                            <option value="HIGHLIGHT">Mise en avant</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-surface-300 mb-2">
                            Contenu
                        </label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Le contenu de votre article..."
                            rows={8}
                            className="input-field resize-none"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="gradient-btn w-full flex items-center justify-center gap-2 py-3 text-base disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 size={18} className="animate-spin" />
                        ) : (
                            <Send size={18} />
                        )}
                        {loading ? "Envoi en cours..." : "Soumettre l'article"}
                    </button>
                </form>
            </div>
        </div>
    );
}
