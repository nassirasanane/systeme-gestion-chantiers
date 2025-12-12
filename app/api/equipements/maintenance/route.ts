import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { equipementId, type, description } = await req.json();

    // Validation des données
    if (!equipementId || !type || !description) {
      return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
    }

    const now = new Date();
    const prochaineMaintenance = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    // Transaction pour assurer la cohérence des données
    const result = await prisma.$transaction(async (prisma) => {
      // 1. Créer l'entrée d'historique
      await prisma.historiqueEquipement.create({
        data: {
          date: now,
          type,
          description,
          equipementId: Number(equipementId),
        },
      });

      // 2. Mettre à jour l'équipement
      const updatedEquipement = await prisma.equipement.update({
        where: { id: Number(equipementId) },
        data: {
          dateDerniereMaintenance: now,
          prochaineMaintenance,
          // Si c'est une réparation, remettre l'équipement en état fonctionnel
          ...(type === "reparation" && { etat: "fonctionnel" }),
        },
        include: {
          historique: { 
            orderBy: { date: "desc" },
            include: {
              chantier: true // Inclure les infos du chantier si nécessaire
            }
          },
          chantier: true,
        },
      });

      return updatedEquipement;
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Erreur lors de la maintenance:", error);
    return NextResponse.json({ 
      error: "Erreur serveur lors de la maintenance",
      details: error instanceof Error ? error.message : "Erreur inconnue"
    }, { status: 500 });
  }
}