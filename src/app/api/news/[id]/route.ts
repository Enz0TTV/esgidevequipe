import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// PATCH: Validate or reject a news article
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
    if (!["PUBLISHED", "REJECTED"].includes(status)) {
        return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    const news = await prisma.news.update({
        where: { id: params.id },
        data: {
            status,
            validatedById: user.id,
        },
    });

    return NextResponse.json(news);
}
