import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Récupérer un chantier par ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chantier = await prisma.chantier.findUnique({
      where: {
        id: parseInt(params.id)
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        equipements: true,
        documents: true
      }
    })
    
    if (!chantier) {
      return NextResponse.json(
        { error: 'Chantier non trouvé' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(chantier)
  } catch (error) {
    console.error('Error fetching chantier:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du chantier' },
      { status: 500 }
    )
  }
}

// PUT - Mettre à jour un chantier
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    
    const chantier = await prisma.chantier.update({
      where: {
        id: parseInt(params.id)
      },
      data: {
        nom: body.nom,
        description: body.description,
        status: body.status,
        adresse: body.adresse,
        dateDebut: body.dateDebut ? new Date(body.dateDebut) : null,
        dateFin: body.dateFin ? new Date(body.dateFin) : null,
        userId: body.userId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        equipements: true,
        documents: true
      }
    })
    
    return NextResponse.json(chantier)
  } catch (error) {
    console.error('Error updating chantier:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du chantier' },
      { status: 500 }
    )
  }
}

// DELETE - Supprimer un chantier
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.chantier.delete({
      where: {
        id: parseInt(params.id)
      }
    })
    
    return NextResponse.json({ message: 'Chantier supprimé avec succès' })
  } catch (error) {
    console.error('Error deleting chantier:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du chantier' },
      { status: 500 }
    )
  }
}