// Types globaux de l'application
export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "manager" | "technician"
  avatar?: string
  lastLogin?: string
}

export interface Chantier {
  id: number
  nom: string
  client: string
  lieu: string
  type: "Installation" | "Maintenance" | "Rénovation" | "Extension"
  dateDebut: string
  dateFin: string
  statut: "En préparation" | "En cours" | "Terminé" | "En retard" | "Suspendu"
  responsable: string
  avancement: number
  priorite: "basse" | "moyenne" | "haute" | "critique"
  budget?: number
  description?: string
  etapes: Etape[]
  equipe: string[]
  equipements: string[]
  documents: string[]
}

export interface Etape {
  id: string
  nom: string
  statut: "non-commencee" | "en-cours" | "terminee" | "bloquee"
  dateDebut?: string
  dateFin?: string
  description?: string
  prerequis?: string[]
}

export interface Technicien {
  id: number
  nom: string
  prenom: string
  email: string
  telephone?: string
  specialite: string
  statut: "disponible" | "occupe" | "conge" | "formation"
  chantierActuel?: string
  heures: number
  competences: string[]
  certifications?: string[]
}

export interface Equipement {
  id: number
  nom: string
  type: string
  numeroSerie: string
  etat: "fonctionnel" | "a-reparer" | "en-maintenance" | "hors-service"
  chantierActuel?: string
  dateDerniereMaintenance: string
  prochaineMaintenance: string
  historique: HistoriqueEntry[]
  specifications?: Record<string, any>
}

export interface HistoriqueEntry {
  id: number
  date: string
  type: "affectation" | "maintenance" | "reparation" | "inspection"
  description: string
  chantier?: string
  technicien?: string
  cout?: number
}

export interface Document {
  id: number
  nom: string
  type: "plan" | "rapport" | "photo" | "certificat" | "autre"
  chantierId: number
  chantierNom: string
  taille: string
  dateUpload: string
  version: number
  url: string
  uploadedBy: string
  tags?: string[]
}

export interface Notification {
  id: number
  type: "info" | "warning" | "success" | "error"
  title: string
  message: string
  date: string
  read: boolean
  priority: "haute" | "moyenne" | "basse"
  category: "chantier" | "equipe" | "equipement" | "document" | "systeme"
  actionUrl?: string
}

export interface Commentaire {
  id: number
  chantierId: number
  chantierNom: string
  auteur: string
  message: string
  date: string
  etape?: string
  type: "general" | "technique" | "securite" | "qualite"
  attachments?: string[]
}

export interface DashboardStats {
  chantiers: {
    total: number
    enCours: number
    termines: number
    enRetard: number
  }
  equipe: {
    total: number
    disponibles: number
    occupes: number
  }
  equipements: {
    total: number
    fonctionnels: number
    enMaintenance: number
  }
  documents: {
    total: number
    recents: number
  }
}
