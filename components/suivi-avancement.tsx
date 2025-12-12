"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CheckCircle, Circle, Clock, ArrowRight, Loader2 } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface Etape {
  id: number
  nom: string
  statut: "non-commencee" | "en-cours" | "terminee"
  ordre: number
  dateDebut?: string
  dateFin?: string
}

interface ChantierAvancement {
  id: number
  nom: string
  client: string
  avancement: number
  etapes: Etape[]
  status: string
}

export default function SuiviAvancement() {
  const [chantiers, setChantiers] = useState<ChantierAvancement[]>([])
  const [selectedChantier, setSelectedChantier] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  // Charger les chantiers au montage du composant
  useEffect(() => {
    fetchChantiers()
  }, [])

  const fetchChantiers = async () => {
    try {
      const response = await fetch('/api/chantiers/avancement')
      if (!response.ok) throw new Error('Erreur lors du chargement')
      
      const data = await response.json()
      setChantiers(data)
      
      // Sélectionner le premier chantier par défaut
      if (data.length > 0 && selectedChantier === null) {
        setSelectedChantier(data[0].id)
      }
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de charger les chantiers",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const chantierActuel = chantiers.find((c) => c.id === selectedChantier)

  const updateEtapeStatut = async (etapeId: number, nouveauStatut: "non-commencee" | "en-cours" | "terminee") => {
    setUpdating(etapeId.toString())
    
    try {
      const response = await fetch(`/api/etapes/${etapeId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ statut: nouveauStatut }),
      })

      if (!response.ok) throw new Error('Erreur lors de la mise à jour')

      const etapeUpdated = await response.json()
      
      // Mettre à jour l'état local
      setChantiers(chantiers.map(chantier => {
        if (chantier.id === selectedChantier) {
          return {
            ...chantier,
            avancement: etapeUpdated.chantier.avancement,
            etapes: chantier.etapes.map(etape => 
              etape.id === etapeId 
                ? { ...etape, statut: nouveauStatut, dateDebut: etapeUpdated.dateDebut, dateFin: etapeUpdated.dateFin }
                : etape
            )
          }
        }
        return chantier
      }))

      toast({
        title: "Succès",
        description: "Étape mise à jour avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour l'étape",
        variant: "destructive"
      })
    } finally {
      setUpdating(null)
    }
  }

  const createDefaultEtapes = async (chantierId: number) => {
    try {
      const response = await fetch(`/api/chantiers/${chantierId}/etapes`, {
        method: 'POST',
      })

      if (!response.ok) throw new Error('Erreur lors de la création des étapes')

      // Recharger les chantiers
      await fetchChantiers()
      
      toast({
        title: "Succès",
        description: "Étapes créées avec succès",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de créer les étapes",
        variant: "destructive"
      })
    }
  }

  const getStatutIcon = (statut: string) => {
    switch (statut) {
      case "terminee":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "en-cours":
        return <Clock className="h-5 w-5 text-blue-600" />
      default:
        return <Circle className="h-5 w-5 text-gray-400" />
    }
  }

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case "terminee":
        return "secondary"
      case "en-cours":
        return "default"
      default:
        return "outline"
    }
  }

  const getStatutText = (statut: string) => {
    switch (statut) {
      case "terminee":
        return "Terminé"
      case "en-cours":
        return "En cours"
      default:
        return "À faire"
    }
  }

  const canStartEtape = (etapeIndex: number) => {
    if (!chantierActuel) return false
    
    // La première étape peut toujours être démarrée
    if (etapeIndex === 0) return true
    
    const sortedEtapes = [...chantierActuel.etapes].sort((a, b) => a.ordre - b.ordre)
    const previousEtape = sortedEtapes[etapeIndex - 1]
    
    // L'étape précédente doit être terminée
    return previousEtape.statut === "terminee"
  }

  const canFinishEtape = (etapeIndex: number) => {
    if (!chantierActuel) return false
    
    const sortedEtapes = [...chantierActuel.etapes].sort((a, b) => a.ordre - b.ordre)
    
    // Toutes les étapes précédentes doivent être terminées
    for (let i = 0; i < etapeIndex; i++) {
      if (sortedEtapes[i].statut !== "terminee") {
        return false
      }
    }
    
    return true
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Suivi d'Avancement</h1>
        <p className="text-muted-foreground">Visualisation et mise à jour du workflow des chantiers</p>
      </div>

      <div className="flex gap-4 items-center">
        <Select
          value={selectedChantier?.toString() || ""}
          onValueChange={(value) => setSelectedChantier(Number.parseInt(value))}
        >
          <SelectTrigger className="w-64">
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

      {chantierActuel && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>{chantierActuel.nom}</CardTitle>
              <CardDescription>
                {chantierActuel.client && `Client: ${chantierActuel.client}`}
                {chantierActuel.status && (
                  <Badge variant="outline" className="ml-2">
                    {chantierActuel.status}
                  </Badge>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Avancement global</span>
                    <span className="text-sm font-medium">{chantierActuel.avancement}%</span>
                  </div>
                  <Progress value={chantierActuel.avancement} className="h-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          {chantierActuel.etapes.length === 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Aucune étape configurée</CardTitle>
                <CardDescription>Ce chantier n'a pas encore d'étapes configurées</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => createDefaultEtapes(chantierActuel.id)}>
                  Créer les étapes par défaut
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Workflow du Chantier</CardTitle>
                  <CardDescription>
                    {chantierActuel.etapes.map(e => e.nom).join(' → ')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {/* Workflow visuel */}
                    <div className="flex items-center justify-between">
                      {chantierActuel.etapes
                        .sort((a, b) => a.ordre - b.ordre)
                        .map((etape, index) => (
                        <div key={etape.id} className="flex items-center">
                          <div className="flex flex-col items-center">
                            {getStatutIcon(etape.statut)}
                            <span className="text-sm font-medium mt-2">{etape.nom}</span>
                            <Badge variant={getStatutColor(etape.statut)} className="mt-1">
                              {getStatutText(etape.statut)}
                            </Badge>
                          </div>
                          {index < chantierActuel.etapes.length - 1 && (
                            <ArrowRight className="h-4 w-4 text-gray-400 mx-4" />
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Détails des étapes */}
                    <div className="grid gap-4">
                      {chantierActuel.etapes
                        .sort((a, b) => a.ordre - b.ordre)
                        .map((etape, index) => {
                          const canStart = canStartEtape(index)
                          const canFinish = canFinishEtape(index)
                          
                          return (
                        <Card key={etape.id} className="p-4">
                          <div className="flex justify-between items-center">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                {getStatutIcon(etape.statut)}
                                <h3 className="font-medium">{etape.nom}</h3>
                              </div>
                              {etape.dateDebut && (
                                <p className="text-sm text-muted-foreground">
                                  Début: {new Date(etape.dateDebut).toLocaleDateString()}
                                  {etape.dateFin && ` - Fin: ${new Date(etape.dateFin).toLocaleDateString()}`}
                                </p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateEtapeStatut(etape.id, "en-cours")}
                                disabled={etape.statut === "en-cours" || etape.statut === "terminee" || !canStart || updating === etape.id.toString()}
                                title={!canStart ? "L'étape précédente doit être terminée" : etape.statut === "terminee" ? "Cette étape est déjà terminée" : ""}
                              >
                                {updating === etape.id.toString() ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  "Démarrer"
                                )}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateEtapeStatut(etape.id, "terminee")}
                                disabled={etape.statut === "terminee" || !canFinish || updating === etape.id.toString()}
                                title={!canFinish ? "Toutes les étapes précédentes doivent être terminées" : ""}
                              >
                                {updating === etape.id.toString() ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  "Terminer"
                                )}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      )
                        })}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Historique */}
              <Card>
                <CardHeader>
                  <CardTitle>Historique des Étapes</CardTitle>
                  <CardDescription>Étapes validées et leurs dates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {chantierActuel.etapes
                      .filter((etape) => etape.statut === "terminee")
                      .sort((a, b) => a.ordre - b.ordre)
                      .map((etape) => (
                        <div key={etape.id} className="flex items-center justify-between p-2 bg-green-50 rounded">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <span className="font-medium">{etape.nom}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {etape.dateFin && `Terminé le ${new Date(etape.dateFin).toLocaleDateString()}`}
                          </span>
                        </div>
                      ))}
                    {chantierActuel.etapes.filter(e => e.statut === "terminee").length === 0 && (
                      <p className="text-sm text-muted-foreground">Aucune étape terminée</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </div>
  )
}