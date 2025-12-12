"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Filter, MessageSquare, User, Calendar, Loader2, AlertTriangle } from "lucide-react"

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

const etapes = ["Préparation", "Montage", "Test", "Livraison"]

export default function Commentaires() {
  const [commentaires, setCommentaires] = useState<Commentaire[]>([])
  const [chantiers, setChantiers] = useState<Chantier[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedChantier, setSelectedChantier] = useState<string>("tous")
  const [selectedType, setSelectedType] = useState<string>("tous")
  const [selectedEtape, setSelectedEtape] = useState<string>("tous")
  const [isAddingComment, setIsAddingComment] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    chantierId: "",
    message: "",
    etape: "none",
    type: "general" as const,
  })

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

  // Récupérer les commentaires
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

  // Ajouter un commentaire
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
      setCommentaires(prev => [newCommentaire, ...prev])
      setError(null)
    } catch (err) {
      console.error('Erreur ajout commentaire:', err)
      throw err
    }
  }

  // Chargement initial
  useEffect(() => {
    Promise.all([fetchChantiers(), fetchCommentaires()])
  }, [])

  // Appliquer les filtres côté client
  const filteredCommentaires = commentaires.filter((comment) => {
    const matchChantier = selectedChantier === "tous" || comment.chantierId === Number.parseInt(selectedChantier)
    const matchType = selectedType === "tous" || comment.type === selectedType
    const matchEtape = selectedEtape === "tous" || comment.etape === selectedEtape
    return matchChantier && matchType && matchEtape
  })

  // Recharger quand les filtres changent
  useEffect(() => {
    const filters = {
      chantierId: selectedChantier !== "tous" ? selectedChantier : undefined,
      type: selectedType !== "tous" ? selectedType : undefined,
      etape: selectedEtape !== "tous" ? selectedEtape : undefined,
    }
    fetchCommentaires(filters)
  }, [selectedChantier, selectedType, selectedEtape])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    
    if (!formData.chantierId || !formData.message.trim()) {
      setSubmitError("Veuillez remplir tous les champs requis")
      return
    }

    setIsSubmitting(true)
    
    try {
      await addCommentaire({
        chantierId: formData.chantierId,
        message: formData.message.trim(),
        auteur: "Utilisateur Actuel",
        etape: formData.etape || undefined,
        type: formData.type,
      })
      
      setIsAddingComment(false)
      setFormData({
        chantierId: "",
        message: "",
        etape: "none",
        type: "general",
      })
    } catch (error) {
      setSubmitError("Erreur lors de l'ajout du commentaire")
    } finally {
      setIsSubmitting(false)
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "technique": return "default"
      case "securite": return "destructive"
      case "qualite": return "secondary"
      default: return "outline"
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "technique": return "Technique"
      case "securite": return "Sécurité"
      case "qualite": return "Qualité"
      default: return "Général"
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('fr-FR'),
      time: date.toLocaleTimeString('fr-FR', { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const refreshData = () => {
    Promise.all([fetchChantiers(), fetchCommentaires()])
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Commentaires & Communication</h1>
          <p className="text-muted-foreground">Notes et remarques internes par chantier</p>
        </div>
        <Button 
          onClick={() => setIsAddingComment(true)}
          disabled={loading}
        >
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un Commentaire
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filtres */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtres
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Chantier</Label>
              <Select value={selectedChantier} onValueChange={setSelectedChantier}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tous">Tous les chantiers</SelectItem>
                  {chantiers.map((chantier) => (
                    <SelectItem key={chantier.id} value={chantier.id.toString()}>
                      {chantier.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tous">Tous les types</SelectItem>
                  <SelectItem value="general">Général</SelectItem>
                  <SelectItem value="technique">Technique</SelectItem>
                  <SelectItem value="securite">Sécurité</SelectItem>
                  <SelectItem value="qualite">Qualité</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Étape</Label>
              <Select value={selectedEtape} onValueChange={setSelectedEtape}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tous">Toutes les étapes</SelectItem>
                  {etapes.map((etape) => (
                    <SelectItem key={etape} value={etape}>
                      {etape}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Formulaire d'ajout */}
      {isAddingComment && (
        <Card>
          <CardHeader>
            <CardTitle>Ajouter un commentaire</CardTitle>
            <CardDescription>Nouvelle note ou remarque</CardDescription>
          </CardHeader>
          <CardContent>
            {submitError && (
              <Alert variant="destructive" className="mb-4">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Chantier *</Label>
                  <Select
                    value={formData.chantierId}
                    onValueChange={(value) => setFormData({ ...formData, chantierId: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un chantier" />
                    </SelectTrigger>
                    <SelectContent>
                      {chantiers.map((chantier) => (
                        <SelectItem key={chantier.id} value={chantier.id.toString()}>
                          {chantier.nom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: any) => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">Général</SelectItem>
                      <SelectItem value="technique">Technique</SelectItem>
                      <SelectItem value="securite">Sécurité</SelectItem>
                      <SelectItem value="qualite">Qualité</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Étape (optionnel)</Label>
                <Select value={formData.etape} onValueChange={(value) => setFormData({ ...formData, etape: value === "none" ? "" : value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une étape" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune étape</SelectItem>
                    {etapes.map((etape) => (
                      <SelectItem key={etape} value={etape}>
                        {etape}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Message *</Label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Votre commentaire ou remarque..."
                  className="min-h-[100px]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => {
                    setIsAddingComment(false)
                    setSubmitError(null)
                    setFormData({
                      chantierId: "",
                      message: "",
                      etape: "none",
                      type: "general",
                    })
                  }}
                  disabled={isSubmitting}
                >
                  Annuler
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Ajouter
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Liste des commentaires */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Historique des Commentaires ({filteredCommentaires.length})
          </h2>
          {!loading && (
            <Button variant="outline" onClick={refreshData}>
              Actualiser
            </Button>
          )}
        </div>

        {loading ? (
          <Card>
            <CardContent className="text-center py-8">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Chargement des commentaires...</p>
            </CardContent>
          </Card>
        ) : filteredCommentaires.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Aucun commentaire trouvé avec ces filtres</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredCommentaires.map((commentaire) => {
              const { date, time } = formatDate(commentaire.date)
              return (
                <Card key={commentaire.id}>
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-gray-500" />
                            <span className="font-medium">{commentaire.auteur}</span>
                          </div>
                          <Badge variant={getTypeColor(commentaire.type)}>
                            {getTypeLabel(commentaire.type)}
                          </Badge>
                          {commentaire.etape && <Badge variant="outline">{commentaire.etape}</Badge>}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar className="h-3 w-3" />
                          {date} à {time}
                        </div>
                      </div>

                      <div className="text-sm text-gray-600">
                        <strong>Chantier:</strong> {commentaire.chantierNom}
                      </div>

                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm">{commentaire.message}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}