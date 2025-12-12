// pages/api/rapports/[id]/pdf.ts
import { NextApiRequest, NextApiResponse } from 'next'
import { PrismaClient } from '@prisma/client'
// Vous devrez installer jsPDF : npm install jspdf
// import jsPDF from 'jspdf'

const prisma = new PrismaClient()

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const { id } = req.query

  if (!id || isNaN(Number(id))) {
    return res.status(400).json({ message: 'ID de chantier invalide' })
  }

  try {
    // Récupération des mêmes données que l'API rapport
    const chantier = await prisma.chantier.findUnique({
      where: { id: parseInt(id as string) },
      include: {
        user: {
          select: { name: true, email: true }
        },
        etapes: {
          orderBy: { ordre: 'asc' }
        },
        equipements: true,
        documents: {
          where: {
            type: { in: ['photo', 'image'] }
          },
          orderBy: { createdAt: 'desc' }
        },
        affectations: {
          include: {
            technicien: true
          },
          where: {
            OR: [
              { dateFin: null },
              { dateFin: { gte: new Date() } }
            ]
          }
        }
      }
    })

    if (!chantier) {
      return res.status(404).json({ message: 'Chantier non trouvé' })
    }

    const commentaires = await prisma.commentaire.findMany({
      where: { chantierId: parseInt(id as string) },
      orderBy: { createdAt: 'desc' }
    })

    // Version simplifiée sans jsPDF pour l'instant
    // Vous pouvez remplacer ceci par une vraie génération PDF
    const htmlContent = generateHTMLReport({
      chantier: {
        id: chantier.id,
        nom: chantier.nom,
        client: chantier.client || 'Non spécifié',
        lieu: chantier.adresse || 'Non spécifié',
        responsable: chantier.user.name,
        dateDebut: chantier.dateDebut?.toISOString().split('T')[0] || '',
        dateFin: chantier.dateFin?.toISOString().split('T')[0] || '',
        statut: chantier.status,
        avancement: chantier.avancement
      },
      etapes: chantier.etapes.map(etape => ({
        nom: etape.nom,
        statut: etape.statut,
        dateDebut: etape.dateDebut?.toISOString().split('T')[0],
        dateFin: etape.dateFin?.toISOString().split('T')[0]
      })),
      equipe: chantier.affectations.map(affectation => ({
        nom: `${affectation.technicien.prenom} ${affectation.technicien.nom}`,
        specialite: affectation.technicien.specialite,
        heures: affectation.heures
      })),
      equipements: chantier.equipements.map(equipement => ({
        nom: equipement.nom,
        type: equipement.type,
        etat: equipement.etat,
        numeroSerie: equipement.numeroSerie
      })),
      commentaires: commentaires.map(commentaire => ({
        date: commentaire.createdAt.toISOString().split('T')[0],
        auteur: commentaire.auteur,
        message: commentaire.message
      }))
    })

    // Pour l'instant, on retourne le HTML
    // Dans une vraie implémentation, vous utiliseriez puppeteer ou jsPDF
    res.setHeader('Content-Type', 'text/html')
    res.setHeader('Content-Disposition', `attachment; filename=rapport_${chantier.nom}.html`)
    res.status(200).send(htmlContent)

  } catch (error) {
    console.error('Erreur lors de la génération PDF:', error)
    res.status(500).json({ message: 'Erreur serveur' })
  } finally {
    await prisma.$disconnect()
  }
}

function generateHTMLReport(data: any): string {
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Rapport - ${data.chantier.nom}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
        .section { margin-bottom: 30px; }
        .section-title { background: #f5f5f5; padding: 10px; border-left: 4px solid #007bff; margin-bottom: 15px; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .card { border: 1px solid #ddd; padding: 15px; border-radius: 5px; }
        .progress-bar { background: #f0f0f0; height: 20px; border-radius: 10px; overflow: hidden; }
        .progress-fill { background: #007bff; height: 100%; }
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; }
        .badge-success { background: #d4edda; color: #155724; }
        .badge-warning { background: #fff3cd; color: #856404; }
        .badge-secondary { background: #e2e3e5; color: #383d41; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f5f5f5; }
        @media print { body { margin: 0; } }
    </style>
</head>
<body>
    <div class="header">
        <h1>RAPPORT DE CHANTIER</h1>
        <h2>${data.chantier.nom}</h2>
        <p>Généré le ${new Date().toLocaleDateString()}</p>
    </div>

    <div class="section">
        <h3 class="section-title">Informations du Chantier</h3>
        <div class="grid">
            <div class="card">
                <p><strong>Client:</strong> ${data.chantier.client}</p>
                <p><strong>Lieu:</strong> ${data.chantier.lieu}</p>
                <p><strong>Responsable:</strong> ${data.chantier.responsable}</p>
            </div>
            <div class="card">
                <p><strong>Période:</strong> ${data.chantier.dateDebut} - ${data.chantier.dateFin}</p>
                <p><strong>Statut:</strong> <span class="badge badge-warning">${data.chantier.statut}</span></p>
                <p><strong>Avancement:</strong></p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${data.chantier.avancement}%"></div>
                </div>
                <span>${data.chantier.avancement}%</span>
            </div>
        </div>
    </div>

    ${data.etapes.length > 0 ? `
    <div class="section">
        <h3 class="section-title">Avancement par Étapes</h3>
        <table>
            <thead>
                <tr>
                    <th>Étape</th>
                    <th>Statut</th>
                    <th>Date début</th>
                    <th>Date fin</th>
                </tr>
            </thead>
            <tbody>
                ${data.etapes.map((etape: any) => `
                <tr>
                    <td>${etape.nom}</td>
                    <td><span class="badge ${getBadgeClass(etape.statut)}">${formatStatut(etape.statut)}</span></td>
                    <td>${etape.dateDebut || 'Non défini'}</td>
                    <td>${etape.dateFin || 'Non défini'}</td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    ` : ''}

    ${data.equipe.length > 0 ? `
    <div class="section">
        <h3 class="section-title">Équipe Mobilisée</h3>
        <div class="grid">
            ${data.equipe.map((membre: any) => `
            <div class="card">
                <h4>${membre.nom}</h4>
                <p><strong>Spécialité:</strong> ${membre.specialite}</p>
                <p><strong>Heures effectuées:</strong> ${membre.heures}h</p>
            </div>
            `).join('')}
        </div>
    </div>
    ` : ''}

    ${data.equipements.length > 0 ? `
    <div class="section">
        <h3 class="section-title">Équipements Utilisés</h3>
        <table>
            <thead>
                <tr>
                    <th>Nom</th>
                    <th>Type</th>
                    <th>N° Série</th>
                    <th>État</th>
                </tr>
            </thead>
            <tbody>
                ${data.equipements.map((equipement: any) => `
                <tr>
                    <td>${equipement.nom}</td>
                    <td>${equipement.type}</td>
                    <td>${equipement.numeroSerie || 'N/A'}</td>
                    <td><span class="badge badge-success">${equipement.etat}</span></td>
                </tr>
                `).join('')}
            </tbody>
        </table>
    </div>
    ` : ''}

    ${data.commentaires.length > 0 ? `
    <div class="section">
        <h3 class="section-title">Remarques et Commentaires</h3>
        ${data.commentaires.map((commentaire: any) => `
        <div class="card" style="margin-bottom: 15px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <strong>${commentaire.auteur}</strong>
                <span style="color: #666; font-size: 12px;">${commentaire.date}</span>
            </div>
            <p>${commentaire.message}</p>
        </div>
        `).join('')}
    </div>
    ` : ''}

    <div class="section" style="border-top: 1px solid #ddd; padding-top: 20px; margin-top: 40px;">
        <div style="display: flex; justify-content: space-between;">
            <div>
                <p style="color: #666; font-size: 12px;">Rapport généré automatiquement</p>
                <p style="color: #666; font-size: 12px;">Système de Gestion de Chantiers Industriels</p>
            </div>
            <div style="text-align: right;">
                <p><strong>Responsable de chantier</strong></p>
                <p style="color: #666;">${data.chantier.responsable}</p>
                <div style="border-top: 1px solid #333; width: 150px; margin-top: 30px;"></div>
                <p style="color: #666; font-size: 10px; margin-top: 5px;">Signature</p>
            </div>
        </div>
    </div>
</body>
</html>
  `
}

function getBadgeClass(statut: string): string {
  switch (statut) {
    case 'terminee':
    case 'completed':
      return 'badge-success'
    case 'en-cours':
    case 'active':
      return 'badge-warning'
    default:
      return 'badge-secondary'
  }
}

function formatStatut(statut: string): string {
  switch (statut) {
    case 'terminee':
    case 'completed':
      return 'Terminé'
    case 'en-cours':
    case 'active':
      return 'En cours'
    case 'non-commencee':
      return 'À faire'
    default:
      return statut
  }
}