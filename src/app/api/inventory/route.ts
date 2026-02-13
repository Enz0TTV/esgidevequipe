import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET: List inventory items
export async function GET() {
    const items = await prisma.inventoryItem.findMany({
        include: {
            loanRequests: {
                include: { user: { select: { id: true, name: true } } },
                orderBy: { createdAt: "desc" },
            },
        },
        orderBy: { name: "asc" },
    });

    return NextResponse.json(items);
}

// POST: Add inventory item (RP/Admin only)
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user || (user.role !== "ADMIN" && user.role !== "RP")) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
    }

    const { name, description, category, quantity } = await request.json();
    if (!name) {
        return NextResponse.json({ error: "Nom requis" }, { status: 400 });
    }

    const item = await prisma.inventoryItem.create({
        data: {
            name,
            description: description || "",
            category: category || "OTHER",
            quantity: quantity || 0,
        },
    });

    return NextResponse.json(item, { status: 201 });
}
