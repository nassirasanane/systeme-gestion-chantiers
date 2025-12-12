import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET - Récupérer l'avancement d'un chantier
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chantierId = parseInt(params.id)
    
    const chantier = await prisma.chantier.findUnique({
      where: { id: chantierId },
      include: {
        etapes: {
          orderBy: { ordre: 'asc' }
        }
      }
    })

    if (!chantier) {
      return NextResponse.json({ error: 'Chantier non trouvé' }, { status: 404 })
    }

    return NextResponse.json(chantier)
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'avancement:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}