import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST: Create loan request (any authenticated user)
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { itemId, quantity, reason } = await request.json();
    if (!itemId) {
        return NextResponse.json({ error: "Item requis" }, { status: 400 });
    }

    // Check item availability
    const item = await prisma.inventoryItem.findUnique({ where: { id: itemId } });
    if (!item) {
        return NextResponse.json({ error: "Item introuvable" }, { status: 404 });
    }
    if (item.quantity < (quantity || 1)) {
        return NextResponse.json({ error: "Stock insuffisant" }, { status: 400 });
    }

    const loan = await prisma.loanRequest.create({
        data: {
            itemId,
            userId: user.id,
            quantity: quantity || 1,
            reason: reason || "",
        },
    });

    return NextResponse.json(loan, { status: 201 });
}

// GET: List loan requests
export async function GET() {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const where: any = {};
    // Students only see their own requests
    if (user.role === "STUDENT") {
        where.userId = user.id;
    }

    const loans = await prisma.loanRequest.findMany({
        where,
        include: {
            item: true,
            user: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(loans);
}
