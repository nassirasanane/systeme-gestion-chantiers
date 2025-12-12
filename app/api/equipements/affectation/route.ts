// app/api/equipements/affectation/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { equipementId, chantierId, chantierNom } = await req.json();

    // Validation des données
    if (!equipementId || (!chantierId && !chantierNom)) {
      return NextResponse.json({ 
        error: "equipementId et chantierId (ou chantierNom) sont requis" 
      }, { status: 400 });
    }

    const now = new Date();
    let chantierIdToUse = chantierId;

    // Si on a seulement le nom du chantier, on trouve son ID
    if (!chantierId && chantierNom) {
      const chantier = await prisma.chantier.findFirst({
        where: { nom: chantierNom }
      });
      
      if (!chantier) {
        return NextResponse.json({ 
          error: `Chantier "${chantierNom}" non trouvé` 
        }, { status: 404 });
      }
      
      chantierIdToUse = chantier.id;
    }

    // Vérifier que l'équipement existe et est fonctionnel
    const equipement = await prisma.equipement.findUnique({
      where: { id: Number(equipementId) }
    });

    if (!equipement) {
      return NextResponse.json({ 
        error: "Équipement non trouvé" 
      }, { status: 404 });
    }

    if (equipement.etat !== "fonctionnel") {
      return NextResponse.json({ 
        error: "Seuls les équipements fonctionnels peuvent être affectés" 
      }, { status: 400 });
    }

    // Vérifier que le chantier existe
    const chantierExists = await prisma.chantier.findUnique({
      where: { id: Number(chantierIdToUse) }
    });

    if (!chantierExists) {
      return NextResponse.json({ 
        error: "Chantier non trouvé" 
      }, { status: 404 });
    }

    // Transaction pour créer l'historique et mettre à jour l'équipement
    const result = await prisma.$transaction(async (tx) => {
      // Créer l'entrée historique
      await tx.historiqueEquipement.create({
        data: {
          date: now,
          type: "affectation",
          description: `Affecté au chantier ${chantierExists.nom}`,
          equipementId: Number(equipementId),
          chantierId: Number(chantierIdToUse), // Utiliser chantierId, pas chantier
        },
      });

      // Mettre à jour l'équipement avec le chantierId (pas chantierActuel)
      const updatedEquipement = await tx.equipement.update({
        where: { id: Number(equipementId) },
        data: { 
          chantierId: Number(chantierIdToUse) // Utiliser chantierId selon le schéma
        },
        include: {
          chantier: true, // Inclure les données du chantier
          historique: { 
            orderBy: { date: "desc" },
            include: {
              chantier: true // Inclure le chantier dans l'historique
            }
          },
        },
      });

      return updatedEquipement;
    });

    return NextResponse.json(result);

  } catch (error) {
    console.error("Erreur lors de l'affectation:", error);
    
    // Gestion d'erreurs plus spécifique
    if (error instanceof Error) {
      return NextResponse.json({ 
        error: `Erreur lors de l'affectation: ${error.message}` 
      }, { status: 500 });
    }
    
    return NextResponse.json({ 
      error: "Erreur serveur lors de l'affectation" 
    }, { status: 500 });
  }
}