// app/api/chantiers/avancement/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET - Récupérer tous les chantiers avec leur avancement
export async function GET(request: NextRequest) {
  try {
    console.log('Récupération des chantiers avec avancement...')
    
    const chantiers = await prisma.chantier.findMany({
      include: {
        etapes: {
          orderBy: { ordre: 'asc' }
        }
      }
    })

    console.log(`${chantiers.length} chantiers trouvés`)

    return NextResponse.json(chantiers)
  } catch (error) {
    console.error('Erreur lors de la récupération des chantiers:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}