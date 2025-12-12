import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json(
        { message: 'ID de chantier requis' },
        { status: 400 }
      );
    }

    const chantierId = parseInt(id);
    if (isNaN(chantierId) || chantierId <= 0) {
      return NextResponse.json(
        { message: 'ID de chantier invalide' },
        { status: 400 }
      );
    }

    // Récupération des données du chantier avec les relations disponibles
    const chantier = await prisma.chantier.findUnique({
      where: { id: chantierId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        equipements: true,
        documents: true,
        // Ajoutez ici d'autres relations si elles existent dans votre schéma
        // etapes: true,
        // equipe: true,
        // photos: true,
        // commentaires: true,
      }
    });

    if (!chantier) {
      return NextResponse.json(
        { message: 'Chantier non trouvé' },
        { status: 404 }
      );
    }

    // Données simulées pour les relations manquantes (adaptez selon votre schéma)
    const etapes = [
      {
        nom: "Préparation du site",
        statut: "terminee",
        dateDebut: chantier.dateDebut?.toISOString(),
        dateFin: null,
        description: "Phase de préparation initiale",
        ordre: 1
      },
      {
        nom: "Installation des équipements",
        statut: "en-cours",
        dateDebut: chantier.dateDebut?.toISOString(),
        dateFin: null,
        description: "Mise en place des équipements principaux",
        ordre: 2
      },
      {
        nom: "Tests et validation",
        statut: "non-commencee",
        dateDebut: null,
        dateFin: null,
        description: "Phase de tests et validation finale",
        ordre: 3
      }
    ];

    const equipe = [
      {
        nom: chantier.user?.name || "Responsable principal",
        specialite: "Chef de projet",
        equipe: "Direction",
        type: "chef",
        email: chantier.user?.email
      }
    ];

    // Calcul des statistiques
    const etapesTerminees = etapes.filter(etape => etape.statut === 'terminee').length;
    const statistiques = {
      totalEtapes: etapes.length,
      etapesTerminees: etapesTerminees,
      pourcentageEtapes: Math.round((etapesTerminees / etapes.length) * 100),
      nombreTechniciens: equipe.length,
      nombreEquipements: chantier.equipements?.length || 0,
      nombreCommentaires: 0 // À adapter selon vos données
    };

    // Formatage des données pour le rapport
    const rapportData = {
      chantier: {
        id: chantier.id,
        nom: chantier.nom,
        client: chantier.user?.name || 'Non spécifié',
        lieu: chantier.adresse || 'Non spécifié',
        responsable: chantier.user?.name || 'Non assigné',
        email: chantier.user?.email,
        dateDebut: chantier.dateDebut?.toISOString() || '',
        dateFin: chantier.dateFin?.toISOString() || '',
        statut: chantier.status || 'inconnu',
        avancement: chantier.avancement || 0,
        description: chantier.description
      },
      statistiques,
      etapes: etapes,
      equipe: equipe,
      equipements: (chantier.equipements || []).map(equipement => ({
        nom: equipement.nom || 'Équipement',
        type: equipement.type || 'Non spécifié',
        etat: equipement.etat || 'Opérationnel',
        numeroSerie: equipement.numeroSerie,
        derniereMaintenance: equipement.derniereMaintenance?.toISOString(),
        dernierHistorique: undefined
      })),
      photos: [],
      commentaires: [
        // Exemple de commentaire - adaptez selon vos données
        {
          date: chantier.createdAt?.toISOString() || new Date().toISOString(),
          auteur: chantier.user?.name || 'Système',
          message: chantier.description || 'Chantier créé dans le système',
          type: 'general'
        }
      ],
      metadata: {
        genereLe: new Date().toISOString(),
        version: '4.0'
      }
    };

    return NextResponse.json(rapportData);

  } catch (error) {
    console.error('Erreur lors de la récupération du rapport:', error);
    return NextResponse.json(
      { message: 'Erreur serveur interne' },
      { status: 500 }
    );
  }
}