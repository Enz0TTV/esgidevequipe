import type { Metadata } from "next";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
    title: "ESGI Hub — Portail Étudiant",
    description:
        "Plateforme de gestion scolaire ESGI : actualités, inventaire hacklab, et marketplace étudiante.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="fr">
            <body>
                <SessionProvider>
                    <Navbar />
                    <main className="min-h-[calc(100vh-4rem)]">{children}</main>
                </SessionProvider>
            </body>
        </html>
    );
}
