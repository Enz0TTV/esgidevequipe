"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
    ShoppingBag,
    ArrowLeft,
    Search,
    Plus,
    Loader2,
    Tag,
    Gamepad2,
    BookOpen,
    Laptop,
    Box,
    X,
    AlertCircle,
    Euro,
    ShoppingCart,
} from "lucide-react";
import Link from "next/link";

const categoryIcons: Record<string, any> = {
    MANGA: BookOpen,
    GAMING: Gamepad2,
    TECH: Laptop,
    OTHER: Box,
};

const categoryColors: Record<string, string> = {
    MANGA: "from-pink-500 to-rose-500",
    GAMING: "from-purple-500 to-indigo-500",
    TECH: "from-blue-500 to-cyan-500",
    OTHER: "from-gray-500 to-slate-500",
};

const categoryLabels: Record<string, string> = {
    MANGA: "Manga",
    GAMING: "Jeux Vidéo",
    TECH: "Tech / Informatique",
    OTHER: "Autre",
};

const conditionLabels: Record<string, string> = {
    NEW: "Neuf",
    LIKE_NEW: "Comme neuf",
    GOOD: "Bon état",
    FAIR: "État correct",
};

interface Product {
    id: string;
    title: string;
    description: string;
    price: number;
    category: string;
    condition: string;
    status: string;
    seller: { id: string; name: string };
    createdAt: string;
}

export default function MarketplacePage() {
    const { data: session } = useSession();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filterCategory, setFilterCategory] = useState("ALL");
    const [showSellForm, setShowSellForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });
    const [newProduct, setNewProduct] = useState({
        title: "",
        description: "",
        price: "",
        category: "OTHER",
        condition: "GOOD",
    });

    const fetchProducts = async () => {
        const res = await fetch("/api/marketplace");
        const data = await res.json();
        setProducts(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleSell = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch("/api/marketplace", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newProduct),
            });
            if (!res.ok) throw new Error("Erreur");
            setMessage({ type: "success", text: "Annonce publiée !" });
            setShowSellForm(false);
            setNewProduct({ title: "", description: "", price: "", category: "OTHER", condition: "GOOD" });
            fetchProducts();
        } catch {
            setMessage({ type: "error", text: "Erreur lors de la publication" });
        } finally {
            setSubmitting(false);
        }
    };

    const handleBuy = async (productId: string) => {
        if (!confirm("Confirmer l'achat de ce produit ?")) return;
        try {
            const res = await fetch(`/api/marketplace/${productId}`, { method: "PATCH" });
            if (!res.ok) throw new Error("Erreur");
            setMessage({ type: "success", text: "Produit marqué comme vendu !" });
            fetchProducts();
        } catch {
            setMessage({ type: "error", text: "Erreur lors de l'achat" });
        }
    };

    const filtered = products.filter((p) => {
        const matchSearch =
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.description.toLowerCase().includes(search.toLowerCase());
        const matchCategory = filterCategory === "ALL" || p.category === filterCategory;
        return matchSearch && matchCategory;
    });

    const availableProducts = filtered.filter((p) => p.status === "AVAILABLE");
    const soldProducts = filtered.filter((p) => p.status === "SOLD");

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
            <div className="glow-orb w-72 h-72 bg-pink-500 -top-10 -left-20" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <Link href="/" className="flex items-center gap-1.5 text-surface-400 hover:text-white text-sm mb-3 transition-colors">
                        <ArrowLeft size={14} />
                        Retour
                    </Link>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center">
                            <ShoppingBag size={20} className="text-white" />
                        </div>
                        Marketplace
                    </h1>
                    <p className="text-surface-400 text-sm mt-1">Achetez et vendez entre étudiants</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Rechercher..."
                            className="input-field pl-10 w-48"
                        />
                    </div>
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="input-field w-40"
                    >
                        <option value="ALL">Toutes</option>
                        <option value="MANGA">Manga</option>
                        <option value="GAMING">Jeux Vidéo</option>
                        <option value="TECH">Tech</option>
                        <option value="OTHER">Autre</option>
                    </select>
                    {session?.user && (
                        <button onClick={() => setShowSellForm(true)} className="gradient-btn flex items-center gap-2">
                            <Plus size={16} />
                            Vendre
                        </button>
                    )}
                </div>
            </div>

            {/* Messages */}
            {message.text && (
                <div
                    className={`flex items-center justify-between gap-2 p-3 rounded-xl mb-6 animate-slide-up ${message.type === "success" ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <AlertCircle size={16} className={message.type === "success" ? "text-green-400" : "text-red-400"} />
                        <span className={`text-sm ${message.type === "success" ? "text-green-300" : "text-red-300"}`}>{message.text}</span>
                    </div>
                    <button onClick={() => setMessage({ type: "", text: "" })}><X size={14} className="text-surface-500" /></button>
                </div>
            )}

            {/* Sell Modal */}
            {showSellForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card p-8 max-w-md w-full animate-slide-up">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Mettre en vente</h2>
                            <button onClick={() => setShowSellForm(false)}><X size={20} className="text-surface-400 hover:text-white" /></button>
                        </div>
                        <form onSubmit={handleSell} className="space-y-4">
                            <input type="text" value={newProduct.title} onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })} placeholder="Titre de l'annonce" className="input-field" required />
                            <textarea value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} placeholder="Description détaillée" className="input-field resize-none" rows={3} required />
                            <div className="grid grid-cols-2 gap-3">
                                <div className="relative">
                                    <Euro size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
                                    <input type="number" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} placeholder="Prix" className="input-field pl-10" min={0} step={0.01} required />
                                </div>
                                <select value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="input-field">
                                    <option value="MANGA">Manga</option>
                                    <option value="GAMING">Jeux Vidéo</option>
                                    <option value="TECH">Tech</option>
                                    <option value="OTHER">Autre</option>
                                </select>
                            </div>
                            <select value={newProduct.condition} onChange={(e) => setNewProduct({ ...newProduct, condition: e.target.value })} className="input-field">
                                <option value="NEW">Neuf</option>
                                <option value="LIKE_NEW">Comme neuf</option>
                                <option value="GOOD">Bon état</option>
                                <option value="FAIR">État correct</option>
                            </select>
                            <button type="submit" disabled={submitting} className="gradient-btn w-full flex items-center justify-center gap-2 py-3">
                                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Tag size={16} />}
                                Publier l&apos;annonce
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Products */}
            {loading ? (
                <div className="flex justify-center py-20"><Loader2 size={32} className="text-primary-400 animate-spin" /></div>
            ) : (
                <>
                    {availableProducts.length === 0 && soldProducts.length === 0 ? (
                        <div className="glass-card p-16 text-center">
                            <ShoppingBag size={56} className="text-surface-600 mx-auto mb-4" />
                            <p className="text-surface-400 text-lg">Aucune annonce pour le moment</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                                {availableProducts.map((product, i) => {
                                    const CatIcon = categoryIcons[product.category] || Box;
                                    return (
                                        <div key={product.id} className="glass-card p-5 flex flex-col animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                                            <div className={`h-36 rounded-xl bg-gradient-to-br ${categoryColors[product.category] || categoryColors.OTHER} flex items-center justify-center mb-4 relative overflow-hidden`}>
                                                <CatIcon size={48} className="text-white/30" />
                                                <div className="absolute top-3 right-3 badge badge-published">{conditionLabels[product.condition]}</div>
                                            </div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="text-xs font-semibold text-surface-400 uppercase tracking-wider">
                                                    {categoryLabels[product.category] || product.category}
                                                </span>
                                            </div>
                                            <h3 className="text-base font-bold text-white mb-2 line-clamp-1">{product.title}</h3>
                                            <p className="text-sm text-surface-400 line-clamp-2 mb-3 flex-1">{product.description}</p>
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-xl font-bold gradient-text">{product.price} €</span>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                                                        <span className="text-[8px] font-bold text-white">{product.seller.name.charAt(0)}</span>
                                                    </div>
                                                    <span className="text-xs text-surface-500">{product.seller.name}</span>
                                                </div>
                                            </div>
                                            {session?.user && session.user.id !== product.seller.id && (
                                                <button onClick={() => handleBuy(product.id)} className="gradient-btn w-full flex items-center justify-center gap-2 text-sm py-2.5">
                                                    <ShoppingCart size={14} />
                                                    Acheter
                                                </button>
                                            )}
                                            {session?.user && session.user.id === product.seller.id && (
                                                <span className="text-center text-xs text-surface-500 py-2">Votre annonce</span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {soldProducts.length > 0 && (
                                <div className="mt-12">
                                    <h2 className="text-lg font-semibold text-surface-500 mb-4">Vendus</h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 opacity-60">
                                        {soldProducts.map((product) => {
                                            const CatIcon = categoryIcons[product.category] || Box;
                                            return (
                                                <div key={product.id} className="glass-card p-5">
                                                    <div className={`h-28 rounded-xl bg-gradient-to-br ${categoryColors[product.category] || categoryColors.OTHER} flex items-center justify-center mb-4 relative grayscale`}>
                                                        <CatIcon size={40} className="text-white/30" />
                                                        <div className="absolute top-3 right-3 badge badge-rejected">Vendu</div>
                                                    </div>
                                                    <h3 className="text-base font-bold text-surface-400 mb-1 line-clamp-1">{product.title}</h3>
                                                    <span className="text-lg font-bold text-surface-500">{product.price} €</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </>
            )}
        </div>
    );
}
