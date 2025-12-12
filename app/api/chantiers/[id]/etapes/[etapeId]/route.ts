import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// PATCH - Mettre à jour le statut d'une étape
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const etapeId = parseInt(params.id)
    const { statut } = await request.json()

    // Récupère l’étape et toutes celles du chantier associé
    const etape = await prisma.etape.findUnique({
      where: { id: etapeId },
      include: { chantier: { include: { etapes: true } } },
    })

    if (!etape) {
      return NextResponse.json({ error: 'Étape introuvable' }, { status: 404 })
    }

    const etapesPrecedentes = etape.chantier.etapes.filter(e => e.ordre < etape.ordre)

    // 🚫 Empêche de terminer si une précédente n’est pas terminée
    if (statut === 'terminee') {
      const incomplete = etapesPrecedentes.find(e => e.statut !== 'terminee')
      if (incomplete) {
        return NextResponse.json(
          {
            error: `Impossible de terminer "${etape.nom}" avant que "${incomplete.nom}" ne soit terminée.`,
          },
          { status: 400 }
        )
      }
    }

    // 🚫 Empêche de démarrer si la précédente n’est pas terminée
    if (statut === 'en-cours' && etapesPrecedentes.length > 0) {
      const derniere = etapesPrecedentes.sort((a, b) => b.ordre - a.ordre)[0]
      if (derniere.statut !== 'terminee') {
        return NextResponse.json(
          {
            error: `Impossible de démarrer "${etape.nom}" tant que "${derniere.nom}" n’est pas terminée.`,
          },
          { status: 400 }
        )
      }
    }

    // Prépare les champs dynamiques
    const data: any = { statut }
    if (statut === 'en-cours' && !etape.dateDebut) data.dateDebut = new Date()
    if (statut === 'terminee') data.dateFin = new Date()

    // Met à jour l’étape
    const etapeUpdated = await prisma.etape.update({
      where: { id: etapeId },
      data,
    })

    // 🔄 Recalcule l’avancement du chantier
    const total = etape.chantier.etapes.length
    const terminees = etape.chantier.etapes.filter(e =>
      e.id === etapeId ? statut === 'terminee' : e.statut === 'terminee'
    ).length
    const avancement = Math.round((terminees / total) * 100)

    await prisma.chantier.update({
      where: { id: etape.chantier.id },
      data: { avancement },
    })

    return NextResponse.json(etapeUpdated)
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l’étape:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
