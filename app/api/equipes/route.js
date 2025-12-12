import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const equipes = await prisma.equipe.findMany({
      include: {
        chefEquipe: true,
        chantier: true,
        // SUPPRIMÉ: membres (table EquipeMembre n'existe plus)
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
        
    return NextResponse.json(equipes, { status: 200 });
  } catch (error) {
    console.error('Error fetching equipes:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des équipes' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { nom, specialite, chefEquipeId, chantierId, nombreMembres, statut } = body;
        
    // Validation des champs obligatoires
    if (!nom || !specialite || !chefEquipeId) {
      return NextResponse.json(
        { error: 'Les champs nom, specialite et chefEquipeId sont obligatoires' },
        { status: 400 }
      );
    }

    // Validation du nombre de membres
    if (nombreMembres && (nombreMembres < 1 || nombreMembres > 20)) {
      return NextResponse.json(
        { error: 'Le nombre de membres doit être entre 1 et 20' },
        { status: 400 }
      );
    }

    // Vérifier que le chef d'équipe existe
    const chefEquipe = await prisma.technicien.findUnique({
      where: { id: parseInt(chefEquipeId) }
    });

    if (!chefEquipe) {
      return NextResponse.json(
        { error: 'Chef d\'équipe non trouvé' },
        { status: 400 }
      );
    }

    // Vérifier que le chantier existe (si fourni)
    if (chantierId) {
      const chantier = await prisma.chantier.findUnique({
        where: { id: parseInt(chantierId) }
      });
      
      if (!chantier) {
        return NextResponse.json(
          { error: 'Chantier non trouvé' },
          { status: 400 }
        );
      }
    }

    const equipe = await prisma.equipe.create({
      data: {
        nom,
        specialite,
        chefEquipeId: parseInt(chefEquipeId),
        chantierId: chantierId ? parseInt(chantierId) : null,
        nombreMembres: nombreMembres || 1,
        statut: statut || 'active',
      },
      include: {
        chefEquipe: true,
        chantier: true,
        // SUPPRIMÉ: membres
      },
    });

    return NextResponse.json(equipe, { status: 201 });
  } catch (error) {
    console.error('Error creating equipe:', error);
        
    // Gestion des erreurs Prisma spécifiques
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Une équipe avec ce nom existe déjà' },
        { status: 409 }
      );
    }
        
    if (error.code === 'P2003') {
      return NextResponse.json(
        { error: 'Référence invalide (chef d\'équipe ou chantier)' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'équipe' },
      { status: 500 }
    );
  }
}