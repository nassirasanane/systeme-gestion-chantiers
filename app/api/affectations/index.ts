import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Récupérer toutes les affectations
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const active = searchParams.get('active')
    
    // Filtrer les affectations actives si demandé
    const whereClause = active === 'true' ? {
      OR: [
        { dateFin: null }, // Affectations sans date de fin
        { dateFin: { gte: new Date() } } // Affectations qui ne sont pas encore terminées
      ]
    } : {}
    
    const affectations = await prisma.affectation.findMany({
      where: whereClause,
      include: {
        chantier: {
          select: {
            id: true,
            nom: true,
            status: true,
            adresse: true
          }
        },
        technicien: {
          select: {
            id: true,
            nom: true,
            prenom: true,
            specialite: true,
            statut: true
          }
        }
      },
      orderBy: {
        dateDebut: 'desc'
      }
    })
    
    return NextResponse.json(affectations)
  } catch (error) {
    console.error('Error fetching affectations:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des affectations' },
      { status: 500 }
    )
  }
}

// POST - Créer une nouvelle affectation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Vérifier si le technicien et le chantier existent
    const technicien = await prisma.technicien.findUnique({
      where: { id: body.technicienId }
    })
    
    const chantier = await prisma.chantier.findUnique({
      where: { id: body.chantierId }
    })
    
    if (!technicien) {
      return NextResponse.json(
        { error: 'Technicien non trouvé' },
        { status: 404 }
      )
    }
    
    if (!chantier) {
      return NextResponse.json(
        { error: 'Chantier non trouvé' },
        { status: 404 }
      )
    }
    
    const affectation = await prisma.affectation.create({
      data: {
        dateDebut: new Date(body.dateDebut),
        dateFin: body.dateFin ? new Date(body.dateFin) : null,
        heures: body.heures || 0,
        chantierId: body.chantierId,
        technicienId: body.technicienId
      },
      include: {
        chantier: {
          select: {
            id: true,
            nom: true,
            status: true,
            adresse: true
          }
        },
        technicien: {
          select: {
            id: true,
            nom: true,
            prenom: true,
            specialite: true,
            statut: true
          }
        }
      }
    })
    
    // Mettre à jour le statut du technicien si nécessaire
    await prisma.technicien.update({
      where: { id: body.technicienId },
      data: { 
        statut: 'occupe',
        chantierActuel: chantier.nom
      }
    })
    
    return NextResponse.json(affectation, { status: 201 })
  } catch (error) {
    console.error('Error creating affectation:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'affectation' },
      { status: 500 }
    )
  }
}