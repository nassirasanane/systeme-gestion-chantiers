// app/api/etapes/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// PATCH - Mettre à jour le statut d'une étape
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const etapeId = parseInt(params.id)
    const { statut } = await request.json()

    console.log('Mise à jour étape:', etapeId, 'nouveau statut:', statut)

    // Validation du statut
    if (!['non-commencee', 'en-cours', 'terminee'].includes(statut)) {
      return NextResponse.json({ error: 'Statut invalide' }, { status: 400 })
    }

    // Préparer les données de mise à jour
    const updateData: any = { statut }
    
    if (statut === 'en-cours') {
      updateData.dateDebut = new Date()
      updateData.dateFin = null
    } else if (statut === 'terminee') {
      updateData.dateFin = new Date()
      // Si pas de date de début, l'ajouter
      const etapeActuelle = await prisma.etape.findUnique({
        where: { id: etapeId }
      })
      if (etapeActuelle && !etapeActuelle.dateDebut) {
        updateData.dateDebut = new Date()
      }
    } else if (statut === 'non-commencee') {
      updateData.dateDebut = null
      updateData.dateFin = null
    }

    // Mettre à jour l'étape
    const etapeUpdated = await prisma.etape.update({
      where: { id: etapeId },
      data: updateData,
      include: {
        chantier: {
          include: {
            etapes: true
          }
        }
      }
    })

    // Calculer le nouvel avancement du chantier
    const etapesTerminees = etapeUpdated.chantier.etapes.filter(
      e => e.statut === 'terminee'
    ).length
    const totalEtapes = etapeUpdated.chantier.etapes.length
    const nouvelAvancement = Math.round((etapesTerminees / totalEtapes) * 100)

    // Mettre à jour l'avancement du chantier
    await prisma.chantier.update({
      where: { id: etapeUpdated.chantierId },
      data: { avancement: nouvelAvancement }
    })

    console.log('Étape mise à jour avec succès')

    return NextResponse.json({
      ...etapeUpdated,
      chantier: {
        ...etapeUpdated.chantier,
        avancement: nouvelAvancement
      }
    })
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'étape:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}