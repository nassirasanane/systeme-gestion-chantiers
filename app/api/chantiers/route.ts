import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Récupérer tous les chantiers
export async function GET() {
  try {
    const chantiers = await prisma.chantier.findMany({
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    })
    
    return NextResponse.json(chantiers)
  } catch (error) {
    console.error('Error fetching chantiers:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des chantiers' },
      { status: 500 }
    )
  }
}

// POST - Créer un nouveau chantier
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const chantier = await prisma.chantier.create({
      data: {
        nom: body.nom,
        description: body.description,
        status: body.status || 'active',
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
    
    return NextResponse.json(chantier, { status: 201 })
  } catch (error) {
    console.error('Error creating chantier:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du chantier' },
      { status: 500 }
    )
  }
}