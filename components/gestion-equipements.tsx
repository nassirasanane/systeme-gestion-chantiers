"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import {
  Plus,
  Wrench,
  AlertTriangle,
  CheckCircle,
  History,
  Loader2,
  Edit,
  Trash2,
} from "lucide-react"
import { Package } from "lucide-react"


interface Equipement {
  id: number
  nom: string
  type: string
  numeroSerie: string
  etat: "fonctionnel" | "a-reparer" | "en-maintenance" | "hors-service"
  description?: string
  dateDerniereMaintenance: string
  prochaineMaintenance: string
  chantierId?: number
  chantier?: Chantier
  historique: HistoriqueEntry[]
}

interface HistoriqueEntry {
  id: number
  date: string
  type: "affectation" | "maintenance" | "reparation"
  description: string
  chantier?: Chantier
}

interface Chantier {
  id: number
  nom: string
  description?: string
  dateDebut?: string
  dateFin?: string
  status?: string
}


export default function GestionEquipements() {
  const [equipements, setEquipements] = useState<Equipement[]>([])
  const [chantiers, setChantiers] = useState<Chantier[]>([])
  const [loading, setLoading] = useState(true)
  const [chantiersLoading, setChantiersLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Dialogs controls
  const [isDialogOpen, setIsDialogOpen] = useState(false) // ajout
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false) // modif
  const [isAffectationDialogOpen, setIsAffectationDialogOpen] = useState(false)
  const [isMaintenanceDialogOpen, setIsMaintenanceDialogOpen] = useState(false)
  const [selectedEquipement, setSelectedEquipement] = useState<Equipement | null>(null)

  // Pour modifier, garder l'id de l'équipement en édition
  const [editingEquipementId, setEditingEquipementId] = useState<number | null>(null)

  // Formulaire (partagé ajout/modif)
  const [formData, setFormData] = useState({
    nom: "",
    type: "",
    numeroSerie: "",
    etat: "fonctionnel" as const,
    description: "",
    prochaineMaintenance: "",
  })

  const [affectationData, setAffectationData] = useState({
    equipementId: "",
    chantierId: "",
    chantierNom: "",
  })

  const [maintenanceData, setMaintenanceData] = useState({
    equipementId: "",
    type: "maintenance" as const,
    description: "",
  })

  useEffect(() => {
    fetchEquipements()
  }, [])

  const fetchEquipements = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/equipements')
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des équipements')
      }
      const data = await response.json()
      setEquipements(data)
    } catch (error) {
      console.error('Erreur:', error)
      alert('Impossible de charger les équipements')
    } finally {
      setLoading(false)
    }
  }

  const fetchChantiers = async () => {
    try {
      setChantiersLoading(true)
      const response = await fetch('/api/chantiers')
      if (!response.ok) {
        throw new Error('Erreur lors du chargement des chantiers')
      }
      const data = await response.json()
      setChantiers(data)
    } catch (error) {
      console.error('Erreur:', error)
      alert('Impossible de charger les chantiers')
    } finally {
      setChantiersLoading(false)
    }
  }


  // -------- AJOUTER --------
  const handleSubmitEquipement = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      if (!formData.prochaineMaintenance) {
        alert('La date de prochaine maintenance est requise')
        setSubmitting(false)
        return
      }

      const response = await fetch('/api/equipements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          prochaineMaintenance: new Date(formData.prochaineMaintenance).toISOString(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erreur lors de la création de l'équipement")
      }

      const newEquipement = await response.json()
      setEquipements([...equipements, newEquipement])
      setIsDialogOpen(false)

      setFormData({
        nom: "",
        type: "",
        numeroSerie: "",
        etat: "fonctionnel",
        description: "",
        prochaineMaintenance: "",
      })

      alert("Équipement ajouté avec succès")

      if (newEquipement.etat !== "fonctionnel") {
        if (confirm("L'équipement est dans un état non fonctionnel. Voulez-vous programmer une réparation maintenant ?")) {
          setMaintenanceData({ equipementId: newEquipement.id.toString(), type: "reparation", description: "" })
          setIsMaintenanceDialogOpen(true)
        }
      }
    } catch (error) {
      console.error('Erreur:', error)
      alert(error instanceof Error ? error.message : "Impossible d'ajouter l'équipement")
    } finally {
      setSubmitting(false)
    }
  }


  // -------- MODIFIER --------

  // Ouvrir dialog modif et pré-remplir formData
  const openEditDialog = (equipement: Equipement) => {
    setEditingEquipementId(equipement.id)
    setFormData({
      nom: equipement.nom,
      type: equipement.type,
      numeroSerie: equipement.numeroSerie,
      etat: equipement.etat,
      description: equipement.description || "",
      prochaineMaintenance: equipement.prochaineMaintenance.split("T")[0], // format yyyy-mm-dd
    })
    setIsEditDialogOpen(true)
  }

  const handleSubmitEditEquipement = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingEquipementId === null) return
    setSubmitting(true)

    try {
      if (!formData.prochaineMaintenance) {
        alert('La date de prochaine maintenance est requise')
        setSubmitting(false)
        return
      }

      const response = await fetch(`/api/equipements/${editingEquipementId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          prochaineMaintenance: new Date(formData.prochaineMaintenance).toISOString(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Erreur lors de la modification de l'équipement")
      }

      const updatedEquipement = await response.json()

      setEquipements(equipements.map(eq => eq.id === updatedEquipement.id ? updatedEquipement : eq))

      setIsEditDialogOpen(false)
      setEditingEquipementId(null)
      setFormData({
        nom: "",
        type: "",
        numeroSerie: "",
        etat: "fonctionnel",
        description: "",
        prochaineMaintenance: "",
      })

      alert("Équipement modifié avec succès")
    } catch (error) {
      console.error('Erreur:', error)
      alert(error instanceof Error ? error.message : "Impossible de modifier l'équipement")
    } finally {
      setSubmitting(false)
    }
  }


  // -------- SUPPRIMER --------
  const handleDeleteEquipement = async (equipementId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet équipement ? Cette action est irréversible.")) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/equipements/${equipementId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error("Erreur lors de la suppression de l'équipement")
      }

      setEquipements(equipements.filter(eq => eq.id !== equipementId))
      alert("Équipement supprimé avec succès")
    } catch (error) {
      console.error('Erreur:', error)
      alert("Impossible de supprimer l'équipement")
    } finally {
      setSubmitting(false)
    }
  }


  // -------- AFFECTATION --------
  const handleAffectation = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const chantier = chantiers.find((c) => c.id === Number.parseInt(affectationData.chantierId))
      if (!chantier) {
        throw new Error('Chantier non trouvé')
      }

      const response = await fetch('/api/equipements/affectation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipementId: affectationData.equipementId,
          chantierNom: chantier.nom,
        }),
      })

      if (!response.ok) {
        throw new Error("Erreur lors de l'affectation")
      }

      const updatedEquipement = await response.json()
      setEquipements(equipements.map(eq => eq.id === updatedEquipement.id ? updatedEquipement : eq))

      setIsAffectationDialogOpen(false)
      setAffectationData({ equipementId: "", chantierId: "", chantierNom: "" })

      alert("Équipement affecté avec succès")
    } catch (error) {
      console.error('Erreur:', error)
      alert("Impossible d'affecter l'équipement")
    } finally {
      setSubmitting(false)
    }
  }


  // -------- MAINTENANCE --------
  const handleMaintenance = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const response = await fetch('/api/equipements/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          equipementId: Number.parseInt(maintenanceData.equipementId),
          type: maintenanceData.type,
          description: maintenanceData.description,
        }),
      })

      if (!response.ok) {
        throw new Error("Erreur lors de l'enregistrement de la maintenance")
      }

      const updatedEquipement = await response.json()
      setEquipements(equipements.map(eq => eq.id === updatedEquipement.id ? updatedEquipement : eq))

      setIsMaintenanceDialogOpen(false)
      setMaintenanceData({ equipementId: "", type: "maintenance", description: "" })

      alert("Maintenance enregistrée avec succès")
    } catch (error) {
      console.error('Erreur:', error)
      alert("Impossible d'enregistrer la maintenance")
    } finally {
      setSubmitting(false)
    }
  }


  // -------- Icônes et labels --------
  const getEtatIcon = (etat: string) => {
    switch (etat) {
      case "fonctionnel":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "a-reparer":
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      case "en-maintenance":
        return <Wrench className="h-4 w-4 text-blue-600" />
      case "hors-service":
        return <AlertTriangle className="h-4 w-4 text-gray-600" />
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />
    }
  }

  const getEtatColor = (etat: string) => {
    switch (etat) {
      case "fonctionnel":
        return "secondary"
      case "a-reparer":
        return "destructive"
      case "en-maintenance":
        return "default"
      case "hors-service":
        return "outline"
      default:
        return "outline"
    }
  }

  const getEtatLabel = (etat: string) => {
    switch (etat) {
      case "fonctionnel":
        return "Fonctionnel"
      case "a-reparer":
        return "À réparer"
      case "en-maintenance":
        return "En maintenance"
      case "hors-service":
        return "Hors service"
      default:
        return etat
    }
  }

  const equipementsFonctionnels = equipements.filter((eq) => eq.etat === "fonctionnel")
  const equipementsAReparer = equipements.filter((eq) => eq.etat === "a-reparer")

  const getChantierName = (equipement: Equipement) => {
    return equipement.chantier?.nom || "-"
  }


  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des équipements...</span>
      </div>
    )
  }


  return (
    <div className="space-y-6">
      {/* En-tête & boutons */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Équipements</h1>
          <p className="text-muted-foreground">Suivi des équipements, affectations et maintenance</p>
        </div>
        <div className="flex gap-2">
          {/* Dialog Ajout Équipement */}
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) setFormData({nom:"",type:"",numeroSerie:"",etat:"fonctionnel",description:"",prochaineMaintenance:""}) }}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Nouvel Équipement
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ajouter un équipement</DialogTitle>
                <DialogDescription>Enregistrer un nouvel équipement</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitEquipement} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nom">Nom de l'équipement *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Outillage">Outillage</SelectItem>
                      <SelectItem value="Engin de levage">Engin de levage</SelectItem>
                      <SelectItem value="Véhicule">Véhicule</SelectItem>
                      <SelectItem value="Matériel électrique">Matériel électrique</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="etat">État *</Label>
                  <Select
                    value={formData.etat}
                    onValueChange={(value) => setFormData({ ...formData, etat: value })}
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner l'état" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fonctionnel">Fonctionnel</SelectItem>
                      <SelectItem value="a-reparer">À réparer</SelectItem>
                      <SelectItem value="en-maintenance">En maintenance</SelectItem>
                      <SelectItem value="hors-service">Hors service</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="numeroSerie">Numéro de série *</Label>
                  <Input
                    id="numeroSerie"
                    value={formData.numeroSerie}
                    onChange={(e) => setFormData({ ...formData, numeroSerie: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description optionnelle de l'équipement"
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prochaineMaintenance">Prochaine maintenance *</Label>
                  <Input
                    id="prochaineMaintenance"
                    type="date"
                    value={formData.prochaineMaintenance}
                    onChange={(e) => setFormData({ ...formData, prochaineMaintenance: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} disabled={submitting}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Ajouter
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Dialog Modifier Équipement */}
          <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
            setIsEditDialogOpen(open);
            if (!open) {
              setFormData({ nom:"", type:"", numeroSerie:"", etat:"fonctionnel", description:"", prochaineMaintenance:"" })
              setEditingEquipementId(null)
            }
          }}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier un équipement</DialogTitle>
                <DialogDescription>Mettre à jour les informations de l'équipement</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmitEditEquipement} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nom-edit">Nom de l'équipement *</Label>
                  <Input
                    id="nom-edit"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type-edit">Type *</Label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) => setFormData({ ...formData, type: value })}
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Outillage">Outillage</SelectItem>
                      <SelectItem value="Engin de levage">Engin de levage</SelectItem>
                      <SelectItem value="Véhicule">Véhicule</SelectItem>
                      <SelectItem value="Matériel électrique">Matériel électrique</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="etat-edit">État *</Label>
                  <Select
                    value={formData.etat}
                    onValueChange={(value) => setFormData({ ...formData, etat: value })}
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner l'état" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fonctionnel">Fonctionnel</SelectItem>
                      <SelectItem value="a-reparer">À réparer</SelectItem>
                      <SelectItem value="en-maintenance">En maintenance</SelectItem>
                      <SelectItem value="hors-service">Hors service</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="numeroSerie-edit">Numéro de série *</Label>
                  <Input
                    id="numeroSerie-edit"
                    value={formData.numeroSerie}
                    onChange={(e) => setFormData({ ...formData, numeroSerie: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description-edit">Description</Label>
                  <Textarea
                    id="description-edit"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Description optionnelle de l'équipement"
                    disabled={submitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prochaineMaintenance-edit">Prochaine maintenance *</Label>
                  <Input
                    id="prochaineMaintenance-edit"
                    type="date"
                    value={formData.prochaineMaintenance}
                    onChange={(e) => setFormData({ ...formData, prochaineMaintenance: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={submitting}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Enregistrer
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>

          {/* Dialog Affectation */}
          <Dialog open={isAffectationDialogOpen} onOpenChange={setIsAffectationDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={fetchChantiers}>
                <Wrench className="h-4 w-4 mr-2" />
                Affecter Équipement
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Affecter un équipement</DialogTitle>
                <DialogDescription>Assigner un équipement à un chantier</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleAffectation} className="space-y-4">
                <div className="space-y-2">
                  <Label>Équipement</Label>
                  <Select
                    value={affectationData.equipementId}
                    onValueChange={(value) => setAffectationData({ ...affectationData, equipementId: value })}
                    disabled={submitting}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un équipement" />
                    </SelectTrigger>
                    <SelectContent>
                      {equipementsFonctionnels.map((eq) => (
                        <SelectItem key={eq.id} value={eq.id.toString()}>
                          {eq.nom} - {eq.numeroSerie}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Chantier</Label>
                  <Select
                    value={affectationData.chantierId}
                    onValueChange={(value) => {
                      const chantier = chantiers.find((c) => c.id === Number.parseInt(value))
                      setAffectationData({ ...affectationData, chantierId: value, chantierNom: chantier?.nom || "" })
                    }}
                    disabled={submitting || chantiersLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={chantiersLoading ? "Chargement..." : "Sélectionner un chantier"} />
                    </SelectTrigger>
                    <SelectContent>
                      {chantiersLoading ? (
                        <SelectItem value="loading" disabled>
                          <div className="flex items-center">
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Chargement...
                          </div>
                        </SelectItem>
                      ) : (
                        chantiers.map((chantier) => (
                          <SelectItem key={chantier.id} value={chantier.id.toString()}>
                            <div>
                              <div className="font-medium">{chantier.nom}</div>
                              {chantier.description && (
                                <div className="text-sm text-muted-foreground">{chantier.description}</div>
                              )}
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {chantiers.length === 0 && !chantiersLoading && (
                    <p className="text-sm text-muted-foreground">
                      Aucun chantier disponible. Créez d'abord un chantier dans l'interface chantiers.
                    </p>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsAffectationDialogOpen(false)} disabled={submitting}>
                    Annuler
                  </Button>
                  <Button type="submit" disabled={submitting || chantiersLoading || chantiers.length === 0}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Affecter
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Équipements</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{equipements.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fonctionnels</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{equipementsFonctionnels.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">À Réparer</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{equipementsAReparer.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Service</CardTitle>
            <Wrench className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{equipements.filter((eq) => eq.chantier).length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Alertes maintenance */}
      {equipementsAReparer.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="h-5 w-5" />
              Équipements nécessitant une intervention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {equipementsAReparer.map((eq) => (
                <div key={eq.id} className="flex items-center justify-between p-2 bg-white rounded">
                  <span className="font-medium">{eq.nom}</span>
                  <Button
                    size="sm"
                    onClick={() => {
                      setMaintenanceData({ ...maintenanceData, equipementId: eq.id.toString() })
                      setIsMaintenanceDialogOpen(true)
                    }}
                  >
                    Programmer Réparation
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Liste équipements */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des Équipements</CardTitle>
          <CardDescription>Tous vos équipements et leur état</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Équipement</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>N° Série</TableHead>
                <TableHead>État</TableHead>
                <TableHead>Chantier Actuel</TableHead>
                <TableHead>Dernière Maintenance</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {equipements.map((eq) => (
                <TableRow key={eq.id}>
                  <TableCell className="font-medium">{eq.nom}</TableCell>
                  <TableCell>{eq.type}</TableCell>
                  <TableCell className="font-mono text-sm">{eq.numeroSerie}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getEtatIcon(eq.etat)}
                      <Badge variant={getEtatColor(eq.etat)}>{getEtatLabel(eq.etat)}</Badge>
                    </div>
                  </TableCell>
                  <TableCell>{getChantierName(eq)}</TableCell>
                  <TableCell>{new Date(eq.dateDerniereMaintenance).toLocaleDateString()}</TableCell>
                  <TableCell className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(eq)}
                      disabled={submitting}
                      title="Modifier"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteEquipement(eq.id)}
                      disabled={submitting}
                      title="Supprimer"
                      className="text-red-600 border-red-600 hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedEquipement(eq)}
                      disabled={submitting}
                      title="Voir l'historique"
                    >
                      <History className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog Maintenance */}
      <Dialog open={isMaintenanceDialogOpen} onOpenChange={setIsMaintenanceDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enregistrer une intervention</DialogTitle>
            <DialogDescription>Maintenance ou réparation d'équipement</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMaintenance} className="space-y-4">
            <div className="space-y-2">
              <Label>Équipement</Label>
              <Select
                value={maintenanceData.equipementId}
                onValueChange={(value) => setMaintenanceData({ ...maintenanceData, equipementId: value })}
                disabled={submitting}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un équipement" />
                </SelectTrigger>
                <SelectContent>
                  {equipements.map((eq) => (
                    <SelectItem key={eq.id} value={eq.id.toString()}>
                      {eq.nom} - {eq.numeroSerie}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Type d'intervention</Label>
              <Select
                value={maintenanceData.type}
                onValueChange={(value: any) => setMaintenanceData({ ...maintenanceData, type: value })}
                disabled={submitting}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="maintenance">Maintenance préventive</SelectItem>
                  <SelectItem value="reparation">Réparation</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={maintenanceData.description}
                onChange={(e) => setMaintenanceData({ ...maintenanceData, description: e.target.value })}
                placeholder="Détails de l'intervention..."
                required
                disabled={submitting}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsMaintenanceDialogOpen(false)}
                disabled={submitting}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Enregistrer
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Historique */}
      {selectedEquipement && (
        <Dialog open={!!selectedEquipement} onOpenChange={() => setSelectedEquipement(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Historique - {selectedEquipement.nom}</DialogTitle>
              <DialogDescription>Historique d'utilisation et de maintenance</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded">
                <div>
                  <p className="text-sm font-medium">Numéro de série</p>
                  <p className="font-mono">{selectedEquipement.numeroSerie}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">État actuel</p>
                  <Badge variant={getEtatColor(selectedEquipement.etat)}>{getEtatLabel(selectedEquipement.etat)}</Badge>
                </div>
                <div>
                  <p className="text-sm font-medium">Dernière maintenance</p>
                  <p>{new Date(selectedEquipement.dateDerniereMaintenance).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Prochaine maintenance</p>
                  <p>{new Date(selectedEquipement.prochaineMaintenance).toLocaleDateString()}</p>
                </div>
              </div>
              <div>
                <h3 className="font-medium mb-2">Historique des interventions</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {selectedEquipement.historique.map((entry) => (
                    <div key={entry.id} className="p-3 border rounded">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{entry.description}</p>
                          {entry.chantier && (
                            <p className="text-sm text-muted-foreground">Chantier: {entry.chantier.nom}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">
                            {entry.type === "affectation"
                              ? "Affectation"
                              : entry.type === "maintenance"
                              ? "Maintenance"
                              : "Réparation"}
                          </Badge>
                          <p className="text-sm text-muted-foreground mt-1">{new Date(entry.date).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
