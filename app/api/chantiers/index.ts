// pages/api/chantiers/index.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    switch (req.method) {
      case 'GET':
        return await getChantiers(req, res)
      case 'POST':
        return await createChantier(req, res)
      default:
        return res.status(405).json({ message: 'Method not allowed' })
    }
  } catch (error) {
    console.error('API Error:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}

async function getChantiers(req: NextApiRequest, res: NextApiResponse) {
  const { status, userId } = req.query
  
  const where: any = {}
  
  if (status) {
    where.status = status as string
  }
  
  if (userId) {
    where.userId = parseInt(userId as string)
  }
  
  const chantiers = await prisma.chantier.findMany({
    where,
    include: {
      _count: {
        select: {
          affectations: {
            where: { dateFin: null } // Compter seulement les affectations actives
          }
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  })

  return res.status(200).json(chantiers)
}

async function createChantier(req: NextApiRequest, res: NextApiResponse) {
  const { 
    nom, 
    description, 
    adresse, 
    client, 
    dateDebut, 
    dateFin, 
    userId 
  } = req.body

  if (!nom || !userId) {
    return res.status(400).json({ message: 'Nom et userId sont requis' })
  }

  const chantier = await prisma.chantier.create({
    data: {
      nom,
      description,
      adresse,
      client,
      dateDebut: dateDebut ? new Date(dateDebut) : null,
      dateFin: dateFin ? new Date(dateFin) : null,
      userId: parseInt(userId),
      status: 'active',
      avancement: 0
    }
  })

  return res.status(201).json(chantier)
}