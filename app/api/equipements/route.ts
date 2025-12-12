// app/api/equipements/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Récupère tous les équipements avec leur historique et chantier associé
    const equipements = await prisma.equipement.findMany({
      include: {
        historique: {
          orderBy: { date: "desc" },
          include: { chantier: true },
        },
        chantier: true,
      },
      orderBy: { id: "asc" },
    });
    return NextResponse.json(equipements);
  } catch (error) {
    console.error("Erreur GET /api/equipements:", error);
    return NextResponse.json({ error: "Erreur serveur lors de la récupération" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("POST /api/equipements - données reçues :", body);

    const { nom, type, numeroSerie, etat, description, prochaineMaintenance, chantierId } = body;

    // Validation des champs obligatoires
    if (!nom || !type || !numeroSerie || !etat || !prochaineMaintenance) {
      console.log("POST /api/equipements - champs manquants :", { nom, type, numeroSerie, etat, prochaineMaintenance });
      return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
    }

    // Optionnel : validation stricte de l'état si tu utilises un enum côté Prisma
    const etatsValides = ["fonctionnel", "a-reparer", "en-maintenance", "hors-service"];
    if (!etatsValides.includes(etat)) {
      console.log("POST /api/equipements - état invalide :", etat);
      return NextResponse.json({ error: "État invalide" }, { status: 400 });
    }

    const dateDerniereMaintenance = new Date();

    // Création de l'équipement en base
    const equipement = await prisma.equipement.create({
      data: {
        nom,
        type,
        numeroSerie,
        etat,
        description,
        dateDerniereMaintenance,
        prochaineMaintenance: new Date(prochaineMaintenance),
        chantierId: chantierId || null,
      },
      include: {
        chantier: true,
        historique: true,
      },
    });

    return NextResponse.json(equipement, { status: 201 });
  } catch (error: any) {
    console.error("Erreur POST /api/equipements:", error);
    // Gestion erreur contrainte unique numéro de série
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Numéro de série déjà utilisé." }, { status: 400 });
    }
    return NextResponse.json({ error: "Erreur serveur lors de la création" }, { status: 500 });
  }
}
