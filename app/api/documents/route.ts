import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const chantierId = searchParams.get("chantierId");
    const type = searchParams.get("type");

    const filters: any = {};
    if (chantierId && chantierId !== "tous") filters.chantierId = Number(chantierId);
    if (type && type !== "tous") filters.type = type;

    const documents = await prisma.document.findMany({
      where: filters,
      include: {
        chantier: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formatted = documents.map((doc) => ({
      id: doc.id,
      nom: doc.nom,
      type: doc.type,
      chantierId: doc.chantierId,
      chantierNom: doc.chantier?.nom ?? "",
      taille: doc.taille ? (doc.taille / (1024 * 1024)).toFixed(2) + " MB" : "N/A",
      dateUpload: doc.createdAt.toISOString().split("T")[0],
      version: 1,
      url: doc.url,
    }));

    return NextResponse.json(formatted);
  } catch (error) {
    return NextResponse.json({ error: "Erreur lors de la récupération des documents." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nom, type, chantierId, url, taille } = body;

    if (!nom || !type || !chantierId || !url) {
      return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 });
    }

    const chantier = await prisma.chantier.findUnique({
      where: { id: Number(chantierId) },
    });

    if (!chantier) {
      return NextResponse.json({ error: "Chantier non trouvé" }, { status: 400 });
    }

    const document = await prisma.document.create({
      data: {
        nom,
        type,
        url,
        taille: taille || null,
        chantierId: Number(chantierId),
      },
    });

    return NextResponse.json(document, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Erreur à la création du document" }, { status: 500 });
  }
}
