import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// PATCH: Mark product as sold
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const product = await prisma.product.findUnique({
        where: { id: params.id },
    });

    if (!product) {
        return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });
    }

    if (product.status !== "AVAILABLE") {
        return NextResponse.json({ error: "Produit non disponible" }, { status: 400 });
    }

    const updated = await prisma.product.update({
        where: { id: params.id },
        data: { status: "SOLD" },
    });

    return NextResponse.json(updated);
}

// DELETE: Delete a product (only seller or admin)
export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const product = await prisma.product.findUnique({
        where: { id: params.id },
    });

    if (!product) {
        return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });
    }

    if (product.sellerId !== user.id && user.role !== "ADMIN") {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
    }

    await prisma.product.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
}
