import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET: List marketplace products
export async function GET() {
    const products = await prisma.product.findMany({
        include: { seller: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
}

// POST: Create a marketplace listing
export async function POST(request: Request) {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const { title, description, price, category, condition } = await request.json();
    if (!title || !description || price == null) {
        return NextResponse.json({ error: "Titre, description et prix requis" }, { status: 400 });
    }

    const product = await prisma.product.create({
        data: {
            title,
            description,
            price: parseFloat(price),
            category: category || "OTHER",
            condition: condition || "GOOD",
            sellerId: user.id,
        },
    });

    return NextResponse.json(product, { status: 201 });
}
