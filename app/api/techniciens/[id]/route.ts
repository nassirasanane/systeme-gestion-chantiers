import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Récupérer un technicien par ID
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const technicien = await prisma.technicien.findUnique({
      where: {
        id: parseInt(params.id)
      },
      include: {
        affectations: {
          include: {
            chantier: {
              select: {
                id: true,
                nom: true,
                status: true,
                adresse: true
              }
            }
          },
          orderBy: {
            dateDebut: 'desc'
          }
        }
      }
    })
    
    if (!technicien) {
      return NextResponse.json(
        { error: 'Technicien non trouvé' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(technicien)
  } catch (error) {
    console.error('Error fetching technicien:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du technicien' },
      { status: 500 }
    )
  }
}

// PUT - Mettre à jour un technicien
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    
    const technicien = await prisma.technicien.update({
      where: {
        id: parseInt(params.id)
      },
      data: {
        nom: body.nom,
        prenom: body.prenom,
        specialite: body.specialite,
        statut: body.statut,
        chantierActuel: body.chantierActuel,
        heures: body.heures
      },
      include: {
        affectations: {
          include: {
            chantier: {
              select: {
                id: true,
                nom: true,
                status: true,
                adresse: true
              }
            }
          }
        }
      }
    })
    
    return NextResponse.json(technicien)
  } catch (error) {
    console.error('Error updating technicien:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du technicien' },
      { status: 500 }
    )
  }
}

// DELETE - Supprimer un technicien
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier s'il a des affectations actives
    const affectationsActives = await prisma.affectation.findMany({
      where: {
        technicienId: parseInt(params.id),
        OR: [
          { dateFin: null },
          { dateFin: { gte: new Date() } }
        ]
      }
    })
    
    if (affectationsActives.length > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un technicien avec des affectations actives' },
        { status: 400 }
      )
    }
    
    await prisma.technicien.delete({
      where: {
        id: parseInt(params.id)
      }
    })
    
    return NextResponse.json({ message: 'Technicien supprimé avec succès' })
  } catch (error) {
    console.error('Error deleting technicien:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du technicien' },
      { status: 500 }
    )
  }
}