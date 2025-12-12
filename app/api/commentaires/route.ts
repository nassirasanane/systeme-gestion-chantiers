// app/api/commentaires/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET - Récupérer tous les commentaires avec filtres
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const chantierId = searchParams.get('chantierId')
    const type = searchParams.get('type')
    const etape = searchParams.get('etape')

    // Construction du filtre dynamique
    const where: any = {}
    
    if (chantierId && chantierId !== 'tous') {
      where.chantierId = parseInt(chantierId)
    }

    // Note: Les filtres type et etape ne sont pas dans le schéma Prisma
    // Vous devrez les ajouter au modèle Commentaire si nécessaire

    const commentaires = await prisma.commentaire.findMany({
      where,
      include: {
        chantier: {
          select: {
            nom: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Transformation des données pour correspondre à l'interface frontend
    const commentairesFormatted = commentaires.map(comment => ({
      id: comment.id,
      chantierId: comment.chantierId,
      chantierNom: comment.chantier.nom,
      auteur: comment.auteur,
      message: comment.message,
      date: comment.createdAt.toISOString(),
      // Ces champs devront être ajoutés au schéma si nécessaire
      etape: undefined, // comment.etape
      type: 'general' as const, // comment.type
    }))

    // Filtrage côté serveur pour les champs non-DB
    let filtered = commentairesFormatted
    
    if (type && type !== 'tous') {
      filtered = filtered.filter(c => c.type === type)
    }
    
    if (etape && etape !== 'tous') {
      filtered = filtered.filter(c => c.etape === etape)
    }

    return NextResponse.json(filtered)
  } catch (error) {
    console.error('Erreur lors de la récupération des commentaires:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des commentaires' },
      { status: 500 }
    )
  }
}

// POST - Créer un nouveau commentaire
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { chantierId, message, auteur } = body

    // Validation
    if (!chantierId || !message || !auteur) {
      return NextResponse.json(
        { error: 'Champs requis manquants' },
        { status: 400 }
      )
    }

    // Vérifier que le chantier existe
    const chantierExists = await prisma.chantier.findUnique({
      where: { id: parseInt(chantierId) }
    })

    if (!chantierExists) {
      return NextResponse.json(
        { error: 'Chantier introuvable' },
        { status: 404 }
      )
    }

    // Créer le commentaire
    const nouveauCommentaire = await prisma.commentaire.create({
      data: {
        message,
        auteur,
        chantierId: parseInt(chantierId)
      },
      include: {
        chantier: {
          select: {
            nom: true
          }
        }
      }
    })

    // Formater la réponse
    const commentaireFormatted = {
      id: nouveauCommentaire.id,
      chantierId: nouveauCommentaire.chantierId,
      chantierNom: nouveauCommentaire.chantier.nom,
      auteur: nouveauCommentaire.auteur,
      message: nouveauCommentaire.message,
      date: nouveauCommentaire.createdAt.toISOString(),
      etape: undefined, // À ajouter au schéma si nécessaire
      type: 'general' as const, // À ajouter au schéma si nécessaire
    }

    return NextResponse.json(commentaireFormatted, { status: 201 })
  } catch (error) {
    console.error('Erreur lors de la création du commentaire:', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du commentaire' },
      { status: 500 }
    )
  }
}