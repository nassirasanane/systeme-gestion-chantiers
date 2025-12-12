export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "manager" | "user"
  lastLogin: string
  createdAt?: string
}

export interface Chantier {
  id: number
  nom: string
  description?: string
  status: string
  adresse?: string
  dateDebut?: string
  dateFin?: string
  createdAt: string
  updatedAt: string
  userId: number
  user?: {
    name: string
    email: string
  }
  equipements?: Equipement[]
  documents?: Document[]
}

export interface Equipement {
  id: number
  nom: string
  type: string
  status: string
  description?: string
  createdAt: string
  chantierId: number
}

export interface Document {
  id: number
  nom: string
  type: string
  url: string
  taille?: number
  createdAt: string
  chantierId: number
}