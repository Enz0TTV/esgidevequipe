"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import {
    Package,
    ArrowLeft,
    Search,
    Plus,
    Loader2,
    AlertCircle,
    Cpu,
    Wrench,
    CircuitBoard,
    Box,
    Send,
    X,
} from "lucide-react";
import Link from "next/link";

const categoryIcons: Record<string, any> = {
    ELECTRONICS: Cpu,
    TOOLS: Wrench,
    COMPONENTS: CircuitBoard,
    OTHER: Box,
};

const categoryColors: Record<string, string> = {
    ELECTRONICS: "from-blue-500 to-cyan-500",
    TOOLS: "from-orange-500 to-amber-500",
    COMPONENTS: "from-green-500 to-emerald-500",
    OTHER: "from-purple-500 to-pink-500",
};

const categoryLabels: Record<string, string> = {
    ELECTRONICS: "Électronique",
    TOOLS: "Outils",
    COMPONENTS: "Composants",
    OTHER: "Autre",
};

interface InventoryItem {
    id: string;
    name: string;
    description: string;
    category: string;
    quantity: number;
    loanRequests: any[];
}

export default function InventoryPage() {
    const { data: session } = useSession();
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
    const [loanReason, setLoanReason] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newItem, setNewItem] = useState({ name: "", description: "", category: "OTHER", quantity: 1 });
    const [message, setMessage] = useState({ type: "", text: "" });

    const role = (session?.user as any)?.role;

    const fetchItems = async () => {
        const res = await fetch("/api/inventory");
        const data = await res.json();
        setItems(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleLoanRequest = async () => {
        if (!selectedItem) return;
        setSubmitting(true);
        try {
            const res = await fetch("/api/inventory/loan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    itemId: selectedItem.id,
                    quantity: 1,
                    reason: loanReason,
                }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error);
            }
            setMessage({ type: "success", text: "Demande d'emprunt envoyée !" });
            setSelectedItem(null);
            setLoanReason("");
            fetchItems();
        } catch (err: any) {
            setMessage({ type: "error", text: err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const handleAddItem = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch("/api/inventory", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newItem),
            });
            if (!res.ok) throw new Error("Erreur");
            setMessage({ type: "success", text: "Matériel ajouté !" });
            setShowAddForm(false);
            setNewItem({ name: "", description: "", category: "OTHER", quantity: 1 });
            fetchItems();
        } catch (err: any) {
            setMessage({ type: "error", text: err.message });
        } finally {
            setSubmitting(false);
        }
    };

    const filtered = items.filter(
        (item) =>
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            item.category.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
            <div className="glow-orb w-72 h-72 bg-accent-500 -top-10 right-0" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div>
                    <Link
                        href="/"
                        className="flex items-center gap-1.5 text-surface-400 hover:text-white text-sm mb-3 transition-colors"
                    >
                        <ArrowLeft size={14} />
                        Retour
                    </Link>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-500 to-pink-500 flex items-center justify-center">
                            <Package size={20} className="text-white" />
                        </div>
                        Inventaire Hacklab
                    </h1>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Rechercher..."
                            className="input-field pl-10 w-64"
                        />
                    </div>
                    {(role === "ADMIN" || role === "RP") && (
                        <button onClick={() => setShowAddForm(true)} className="gradient-btn flex items-center gap-2">
                            <Plus size={16} />
                            Ajouter
                        </button>
                    )}
                </div>
            </div>

            {/* Messages */}
            {message.text && (
                <div
                    className={`flex items-center justify-between gap-2 p-3 rounded-xl mb-6 animate-slide-up ${message.type === "success"
                            ? "bg-green-500/10 border border-green-500/20"
                            : "bg-red-500/10 border border-red-500/20"
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <AlertCircle size={16} className={message.type === "success" ? "text-green-400" : "text-red-400"} />
                        <span className={`text-sm ${message.type === "success" ? "text-green-300" : "text-red-300"}`}>
                            {message.text}
                        </span>
                    </div>
                    <button onClick={() => setMessage({ type: "", text: "" })} className="text-surface-500 hover:text-white">
                        <X size={14} />
                    </button>
                </div>
            )}

            {/* Add Item Modal */}
            {showAddForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card p-8 max-w-md w-full animate-slide-up">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Ajouter du matériel</h2>
                            <button onClick={() => setShowAddForm(false)} className="text-surface-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAddItem} className="space-y-4">
                            <input
                                type="text"
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                placeholder="Nom du matériel"
                                className="input-field"
                                required
                            />
                            <textarea
                                value={newItem.description}
                                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                                placeholder="Description"
                                className="input-field resize-none"
                                rows={3}
                            />
                            <select
                                value={newItem.category}
                                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                                className="input-field"
                            >
                                <option value="ELECTRONICS">Électronique</option>
                                <option value="TOOLS">Outils</option>
                                <option value="COMPONENTS">Composants</option>
                                <option value="OTHER">Autre</option>
                            </select>
                            <input
                                type="number"
                                value={newItem.quantity}
                                onChange={(e) => setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })}
                                placeholder="Quantité"
                                className="input-field"
                                min={0}
                            />
                            <button type="submit" disabled={submitting} className="gradient-btn w-full flex items-center justify-center gap-2 py-3">
                                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
                                Ajouter
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Loan Request Modal */}
            {selectedItem && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="glass-card p-8 max-w-md w-full animate-slide-up">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Demande d&apos;emprunt</h2>
                            <button onClick={() => setSelectedItem(null)} className="text-surface-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="glass-light rounded-xl p-4 mb-6">
                            <h3 className="font-semibold text-white">{selectedItem.name}</h3>
                            <p className="text-sm text-surface-400 mt-1">{selectedItem.description}</p>
                            <p className="text-sm text-primary-400 mt-2">Stock disponible : {selectedItem.quantity}</p>
                        </div>
                        <textarea
                            value={loanReason}
                            onChange={(e) => setLoanReason(e.target.value)}
                            placeholder="Motif de l'emprunt (projet, TP, etc.)"
                            className="input-field resize-none mb-4"
                            rows={3}
                        />
                        <button
                            onClick={handleLoanRequest}
                            disabled={submitting || selectedItem.quantity < 1}
                            className="gradient-btn w-full flex items-center justify-center gap-2 py-3 disabled:opacity-50"
                        >
                            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                            Envoyer la demande
                        </button>
                    </div>
                </div>
            )}

            {/* Items Grid */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 size={32} className="text-primary-400 animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="glass-card p-16 text-center">
                    <Package size={56} className="text-surface-600 mx-auto mb-4" />
                    <p className="text-surface-400 text-lg">Aucun matériel trouvé</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map((item, i) => {
                        const CatIcon = categoryIcons[item.category] || Box;
                        return (
                            <div
                                key={item.id}
                                className="glass-card p-6 animate-slide-up"
                                style={{ animationDelay: `${i * 60}ms` }}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div
                                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${categoryColors[item.category] || categoryColors.OTHER
                                            } flex items-center justify-center`}
                                    >
                                        <CatIcon size={20} className="text-white" />
                                    </div>
                                    <span className={`badge ${item.quantity > 0 ? "badge-published" : "badge-rejected"}`}>
                                        {item.quantity > 0 ? `${item.quantity} dispo` : "Rupture"}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2">{item.name}</h3>
                                <p className="text-sm text-surface-400 mb-1">
                                    {categoryLabels[item.category] || item.category}
                                </p>
                                <p className="text-sm text-surface-500 mb-4 line-clamp-2">
                                    {item.description}
                                </p>
                                {session?.user && item.quantity > 0 && (
                                    <button
                                        onClick={() => setSelectedItem(item)}
                                        className="gradient-btn w-full flex items-center justify-center gap-2 text-sm py-2.5"
                                    >
                                        <Send size={14} />
                                        Demander un emprunt
                                    </button>
                                )}
                                {!session?.user && (
                                    <Link
                                        href="/login"
                                        className="gradient-btn w-full flex items-center justify-center gap-2 text-sm py-2.5 text-center"
                                    >
                                        Connectez-vous pour emprunter
                                    </Link>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
