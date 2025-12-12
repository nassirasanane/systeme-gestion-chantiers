import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// POST - Créer les étapes par défaut pour un chantier
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chantierId = parseInt(params.id)
    
    // Vérifier si le chantier existe
    const chantier = await prisma.chantier.findUnique({
      where: { id: chantierId },
      include: { etapes: true }
    })

    if (!chantier) {
      return NextResponse.json({ error: 'Chantier non trouvé' }, { status: 404 })
    }

    // Si les étapes existent déjà, ne pas les recréer
    if (chantier.etapes.length > 0) {
      return NextResponse.json({ message: 'Les étapes existent déjà' }, { status: 400 })
    }

    // Créer les étapes par défaut
    const etapesParDefaut = [
      { nom: 'Préparation', ordre: 1 },
      { nom: 'Montage', ordre: 2 },
      { nom: 'Test', ordre: 3 },
      { nom: 'Livraison', ordre: 4 }
    ]

    const etapesCrees = await Promise.all(
      etapesParDefaut.map(etape =>
        prisma.etape.create({
          data: {
            nom: etape.nom,
            ordre: etape.ordre,
            chantierId: chantierId,
            statut: 'non-commencee'
          }
        })
      )
    )

    return NextResponse.json(etapesCrees)
  } catch (error) {
    console.error('Erreur lors de la création des étapes:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// GET - Récupérer les étapes d'un chantier
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chantierId = parseInt(params.id)
    
    const etapes = await prisma.etape.findMany({
      where: { chantierId },
      orderBy: { ordre: 'asc' }
    })

    return NextResponse.json(etapes)
  } catch (error) {
    console.error('Erreur lors de la récupération des étapes:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}