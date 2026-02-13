import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET: List published news (or all for admin/RP)
export async function GET(request: Request) {
    const session = await getServerSession(authOptions);
    const role = (session?.user as any)?.role;
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: any = {};
    if (status && (role === "ADMIN" || role === "RP")) {
        where.status = status;
    } else {
        where.status = "PUBLISHED";
    }

    const news = await prisma.news.findMany({
        where,
        include: { author: { select: { id: true, name: true, avatar: true } }, validatedBy: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(news);
}

// POST: Create a news article (any authenticated user)
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const user = session.user as any;
    const { title, content, category } = await request.json();
    if (!title || !content) {
        return NextResponse.json({ error: "Titre et contenu requis" }, { status: 400 });
    }

    // Admins/RP can publish directly, students need validation
    const status = user.role === "ADMIN" || user.role === "RP" ? "PUBLISHED" : "PENDING";

    const news = await prisma.news.create({
        data: {
            title,
            content,
            category: category || "GENERAL",
            status,
            authorId: user.id,
            validatedById: status === "PUBLISHED" ? user.id : undefined,
        },
    });

    return NextResponse.json(news, { status: 201 });
}
