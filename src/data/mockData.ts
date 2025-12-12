// Données de démonstration
import type { Chantier, Technicien, Equipement, Document, Notification } from "@/types"

export const mockChantiers: Chantier[] = [
  {
    id: 1,
    nom: "Installation Usine A",
    client: "TechCorp",
    lieu: "Lyon",
    type: "Installation",
    dateDebut: "2024-01-15",
    dateFin: "2024-03-15",
    statut: "En cours",
    responsable: "Jean Dupont",
    avancement: 75,
    priorite: "haute",
    budget: 250000,
    description: "Installation complète d'une nouvelle ligne de production",
    etapes: [
      { id: "1", nom: "Préparation", statut: "terminee", dateDebut: "2024-01-15", dateFin: "2024-01-20" },
      { id: "2", nom: "Montage", statut: "terminee", dateDebut: "2024-01-21", dateFin: "2024-02-15" },
      { id: "3", nom: "Test", statut: "en-cours", dateDebut: "2024-02-16" },
      { id: "4", nom: "Livraison", statut: "non-commencee" },
    ],
    equipe: ["Jean Dupont", "Marie Martin"],
    equipements: ["Perceuse Pro-X1", "Compresseur 200L"],
    documents: ["Plan_Installation.pdf", "Rapport_Avancement.pdf"],
  },
  {
    id: 2,
    nom: "Maintenance Ligne B",
    client: "IndusPro",
    lieu: "Marseille",
    type: "Maintenance",
    dateDebut: "2024-02-01",
    dateFin: "2024-02-28",
    statut: "Terminé",
    responsable: "Paul Bernard",
    avancement: 100,
    priorite: "moyenne",
    budget: 75000,
    etapes: [
      { id: "1", nom: "Diagnostic", statut: "terminee", dateDebut: "2024-02-01", dateFin: "2024-02-05" },
      { id: "2", nom: "Réparation", statut: "terminee", dateDebut: "2024-02-06", dateFin: "2024-02-20" },
      { id: "3", nom: "Test", statut: "terminee", dateDebut: "2024-02-21", dateFin: "2024-02-25" },
      { id: "4", nom: "Validation", statut: "terminee", dateDebut: "2024-02-26", dateFin: "2024-02-28" },
    ],
    equipe: ["Paul Bernard"],
    equipements: ["Grue Mobile 50T"],
    documents: ["Plan_Maintenance.pdf"],
  },
]

export const mockTechniciens: Technicien[] = [
  {
    id: 1,
    nom: "Dupont",
    prenom: "Jean",
    email: "jean.dupont@entreprise.com",
    telephone: "06.12.34.56.78",
    specialite: "Électricien",
    statut: "occupe",
    chantierActuel: "Installation Usine A",
    heures: 35,
    competences: ["Installation électrique", "Maintenance", "Dépannage"],
    certifications: ["Habilitation électrique B2V"],
  },
  {
    id: 2,
    nom: "Martin",
    prenom: "Marie",
    email: "marie.martin@entreprise.com",
    specialite: "Mécanicien",
    statut: "disponible",
    heures: 0,
    competences: ["Mécanique industrielle", "Hydraulique", "Pneumatique"],
  },
]

export const mockEquipements: Equipement[] = [
  {
    id: 1,
    nom: "Perceuse Industrielle Pro-X1",
    type: "Outillage",
    numeroSerie: "PX1-2024-001",
    etat: "fonctionnel",
    chantierActuel: "Installation Usine A",
    dateDerniereMaintenance: "2024-01-01",
    prochaineMaintenance: "2024-04-01",
    historique: [
      {
        id: 1,
        date: "2024-01-15",
        type: "affectation",
        description: "Affecté au chantier Installation Usine A",
        chantier: "Installation Usine A",
      },
    ],
    specifications: {
      puissance: "2000W",
      vitesse: "3000 tr/min",
      poids: "5.2 kg",
    },
  },
]

export const mockDocuments: Document[] = [
  {
    id: 1,
    nom: "Plan_Installation_Usine_A.pdf",
    type: "plan",
    chantierId: 1,
    chantierNom: "Installation Usine A",
    taille: "2.5 MB",
    dateUpload: "2024-01-15",
    version: 1,
    url: "/documents/plan_installation.pdf",
    uploadedBy: "Jean Dupont",
    tags: ["installation", "technique"],
  },
]

export const mockNotifications: Notification[] = [
  {
    id: 1,
    type: "warning",
    title: "Chantier en retard",
    message: "Le chantier 'Rénovation Site C' accuse un retard de 3 jours.",
    date: "2024-01-07T10:30:00",
    read: false,
    priority: "haute",
    category: "chantier",
  },
  {
    id: 2,
    type: "info",
    title: "Nouveau document",
    message: "Un nouveau plan technique a été uploadé.",
    date: "2024-01-07T09:15:00",
    read: false,
    priority: "moyenne",
    category: "document",
  },
]
