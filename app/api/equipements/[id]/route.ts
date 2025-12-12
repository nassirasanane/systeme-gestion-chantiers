// app/api/equipements/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const equipementId = parseInt(params.id);
    
    if (isNaN(equipementId)) {
      return NextResponse.json({ error: "ID d'équipement invalide" }, { status: 400 });
    }

    const body = await req.json();
    console.log("PUT /api/equipements/[id] - données reçues :", body);

    const { nom, type, numeroSerie, etat, description, prochaineMaintenance } = body;

    // Validation des champs obligatoires
    if (!nom || !type || !numeroSerie || !etat || !prochaineMaintenance) {
      console.log("PUT /api/equipements/[id] - champs manquants :", { nom, type, numeroSerie, etat, prochaineMaintenance });
      return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 });
    }

    // Validation de l'état
    const etatsValides = ["fonctionnel", "a-reparer", "en-maintenance", "hors-service"];
    if (!etatsValides.includes(etat)) {
      console.log("PUT /api/equipements/[id] - état invalide :", etat);
      return NextResponse.json({ error: "État invalide" }, { status: 400 });
    }

    // Vérifier que l'équipement existe
    const equipementExistant = await prisma.equipement.findUnique({
      where: { id: equipementId }
    });

    if (!equipementExistant) {
      return NextResponse.json({ error: "Équipement non trouvé" }, { status: 404 });
    }

    // Mise à jour de l'équipement
    const equipementMisAJour = await prisma.equipement.update({
      where: { id: equipementId },
      data: {
        nom,
        type,
        numeroSerie,
        etat,
        description: description || null,
        prochaineMaintenance: new Date(prochaineMaintenance),
        // Note: on ne met pas à jour dateDerniereMaintenance lors d'une simple modification
      },
      include: {
        chantier: true,
        historique: {
          orderBy: { date: "desc" },
          include: { chantier: true },
        },
      },
    });

    return NextResponse.json(equipementMisAJour);
  } catch (error: any) {
    console.error("Erreur PUT /api/equipements/[id]:", error);
    
    // Gestion erreur contrainte unique numéro de série
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Numéro de série déjà utilisé par un autre équipement." }, { status: 400 });
    }
    
    return NextResponse.json({ error: "Erreur serveur lors de la modification" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const equipementId = parseInt(params.id);
    
    if (isNaN(equipementId)) {
      return NextResponse.json({ error: "ID d'équipement invalide" }, { status: 400 });
    }

    // Vérifier que l'équipement existe
    const equipementExistant = await prisma.equipement.findUnique({
      where: { id: equipementId }
    });

    if (!equipementExistant) {
      return NextResponse.json({ error: "Équipement non trouvé" }, { status: 404 });
    }

    // Supprimer d'abord l'historique associé (si pas de cascade dans Prisma)
    await prisma.historiqueEquipement.deleteMany({
      where: { equipementId: equipementId }
    });

    // Supprimer l'équipement
    await prisma.equipement.delete({
      where: { id: equipementId }
    });

    return NextResponse.json({ message: "Équipement supprimé avec succès" });
  } catch (error: any) {
    console.error("Erreur DELETE /api/equipements/[id]:", error);
    return NextResponse.json({ error: "Erreur serveur lors de la suppression" }, { status: 500 });
  }
}