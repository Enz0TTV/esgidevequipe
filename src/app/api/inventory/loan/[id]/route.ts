import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// PATCH: Approve/Reject/Return a loan request (RP/Admin only)
export async function PATCH(
    request: Request,
    { params }: { params: { id: string } }
) {
    const session = await getServerSession(authOptions);
    const user = session?.user as any;
    if (!user || (user.role !== "ADMIN" && user.role !== "RP")) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
    }

    const { status } = await request.json();
    if (!["APPROVED", "REJECTED", "RETURNED"].includes(status)) {
        return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    const loan = await prisma.loanRequest.findUnique({
        where: { id: params.id },
        include: { item: true },
    });

    if (!loan) {
        return NextResponse.json({ error: "Demande introuvable" }, { status: 404 });
    }

    // Auto-adjust stock
    if (status === "APPROVED" && loan.status === "PENDING") {
        // Check stock
        if (loan.item.quantity < loan.quantity) {
            return NextResponse.json({ error: "Stock insuffisant" }, { status: 400 });
        }
        // Decrease stock
        await prisma.inventoryItem.update({
            where: { id: loan.itemId },
            data: { quantity: { decrement: loan.quantity } },
        });
    } else if (status === "RETURNED" && loan.status === "APPROVED") {
        // Increase stock back
        await prisma.inventoryItem.update({
            where: { id: loan.itemId },
            data: { quantity: { increment: loan.quantity } },
        });
    }

    const updatedLoan = await prisma.loanRequest.update({
        where: { id: params.id },
        data: { status },
        include: { item: true, user: { select: { name: true } } },
    });

    return NextResponse.json(updatedLoan);
}
