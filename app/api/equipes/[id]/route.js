import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { nom, specialite, chefEquipeId, chantierId, nombreMembres, statut } = body;

    // Validation
    if (!nom || !specialite || !chefEquipeId) {
      return NextResponse.json(
        { error: 'Les champs nom, specialite et chefEquipeId sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier que l'équipe existe
    const equipeExistante = await prisma.equipe.findUnique({
      where: { id: parseInt(id) }
    });

    if (!equipeExistante) {
      return NextResponse.json(
        { error: 'Équipe non trouvée' },
        { status: 404 }
      );
    }

    // Mettre à jour l'équipe
    const equipeModifiee = await prisma.equipe.update({
      where: { id: parseInt(id) },
      data: {
        nom,
        specialite,
        chefEquipeId: parseInt(chefEquipeId),
        chantierId: chantierId ? parseInt(chantierId) : null,
        nombreMembres: parseInt(nombreMembres),
        statut,
      },
      include: {
        chefEquipe: true,
        chantier: true,
      },
    });

    return NextResponse.json(equipeModifiee);

  } catch (error) {
    console.error('Error updating equipe:', error);
    
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Une équipe avec ce nom existe déjà' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'Erreur lors de la modification de l\'équipe' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    // Vérifier que l'équipe existe
    const equipeExistante = await prisma.equipe.findUnique({
      where: { id: parseInt(id) }
    });

    if (!equipeExistante) {
      return NextResponse.json(
        { error: 'Équipe non trouvée' },
        { status: 404 }
      );
    }

    // Supprimer l'équipe
    await prisma.equipe.delete({
      where: { id: parseInt(id) }
    });

    return NextResponse.json(
      { message: 'Équipe supprimée avec succès' },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error deleting equipe:', error);

    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'équipe' },
      { status: 500 }
    );
  }
}