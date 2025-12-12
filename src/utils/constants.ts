// Constantes de l'application
export const APP_CONFIG = {
  name: "Chantiers Industriels",
  version: "4.0.0",
  description: "Plateforme de gestion de chantiers industriels",
}

export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  CHANTIERS: "/chantiers",
  EQUIPES: "/equipes",
  EQUIPEMENTS: "/equipements",
  DOCUMENTS: "/documents",
  RAPPORTS: "/rapports",
  NOTIFICATIONS: "/notifications",
  PROFILE: "/profile",
} as const

export const CHANTIER_STATUTS = ["En préparation", "En cours", "Terminé", "En retard", "Suspendu"] as const

export const CHANTIER_TYPES = ["Installation", "Maintenance", "Rénovation", "Extension"] as const

export const TECHNICIEN_SPECIALITES = [
  "Électricien",
  "Mécanicien",
  "Soudeur",
  "Plombier",
  "Charpentier",
  "Maçon",
  "Peintre",
] as const

export const EQUIPEMENT_TYPES = [
  "Outillage",
  "Engin de levage",
  "Véhicule",
  "Matériel électrique",
  "Matériel de sécurité",
] as const

export const DOCUMENT_TYPES = ["plan", "rapport", "photo", "certificat", "autre"] as const

export const NOTIFICATION_TYPES = ["info", "warning", "success", "error"] as const

export const PRIORITIES = ["basse", "moyenne", "haute", "critique"] as const
