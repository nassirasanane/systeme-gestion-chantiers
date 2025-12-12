// hooks/useCommentaires.ts
import { useState, useEffect } from 'react'

interface Commentaire {
  id: number
  chantierId: number
  chantierNom: string
  auteur: string
  message: string
  date: string
  etape?: string
  type: "general" | "technique" | "securite" | "qualite"
}

interface Chantier {
  id: number
  nom: string
}

interface UseCommentairesReturn {
  commentaires: Commentaire[]
  chantiers: Chantier[]
  loading: boolean
  error: string | null
  addCommentaire: (data: {
    chantierId: string
    message: string
    auteur: string
    etape?: string
    type?: string
  }) => Promise<void>
  fetchCommentaires: (filters?: {
    chantierId?: string
    type?: string
    etape?: string
  }) => Promise<void>
  refreshData: () => Promise<void>
}

export function useCommentaires(): UseCommentairesReturn {
  const [commentaires, setCommentaires] = useState<Commentaire[]>([])
  const [chantiers, setChantiers] = useState<Chantier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Récupérer les chantiers
  const fetchChantiers = async () => {
    try {
      const response = await fetch('/api/chantiers')
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des chantiers')
      }
      const data = await response.json()
      setChantiers(data)
    } catch (err) {
      console.error('Erreur chantiers:', err)
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    }
  }

  // Récupérer les commentaires avec filtres
  const fetchCommentaires = async (filters?: {
    chantierId?: string
    type?: string
    etape?: string
  }) => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      
      if (filters?.chantierId) params.append('chantierId', filters.chantierId)
      if (filters?.type) params.append('type', filters.type)
      if (filters?.etape) params.append('etape', filters.etape)

      const response = await fetch(`/api/commentaires?${params.toString()}`)
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des commentaires')
      }
      
      const data = await response.json()
      setCommentaires(data)
      setError(null)
    } catch (err) {
      console.error('Erreur commentaires:', err)
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
    } finally {
      setLoading(false)
    }
  }

  // Ajouter un nouveau commentaire
  const addCommentaire = async (data: {
    chantierId: string
    message: string
    auteur: string
    etape?: string
    type?: string
  }) => {
    try {
      const response = await fetch('/api/commentaires', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erreur lors de l\'ajout du commentaire')
      }

      const newCommentaire = await response.json()
      
      // Ajouter le nouveau commentaire en tête de liste
      setCommentaires(prev => [newCommentaire, ...prev])
      setError(null)
    } catch (err) {
      console.error('Erreur ajout commentaire:', err)
      setError(err instanceof Error ? err.message : 'Erreur inconnue')
      throw err // Re-throw pour que le composant puisse gérer l'erreur
    }
  }

  // Actualiser toutes les données
  const refreshData = async () => {
    await Promise.all([
      fetchChantiers(),
      fetchCommentaires()
    ])
  }

  // Chargement initial
  useEffect(() => {
    refreshData()
  }, [])

  return {
    commentaires,
    chantiers,
    loading,
    error,
    addCommentaire,
    fetchCommentaires,
    refreshData
  }
}