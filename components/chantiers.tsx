"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, MapPin, Calendar, User, Loader2, FileText } from "lucide-react"
import { toast } from "sonner"

interface Chantier {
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
    id: number
    name: string
    email: string
  }
  equipements?: any[]
  documents?: any[]
}

export default function Chantiers() {
  const [chantiers, setChantiers] = useState<Chantier[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingChantier, setEditingChantier] = useState<Chantier | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    nom: "",
    description: "",
    status: "active",
    adresse: "",
    dateDebut: "",
    dateFin: "",
    userId: 1, // À adapter selon votre système d'auth
  })

  // Charger les chantiers au montage du composant
  useEffect(() => {
    fetchChantiers()
  }, [])

  const fetchChantiers = async () => {
    try {
      const response = await fetch('/api/chantiers')
      if (!response.ok) throw new Error('Erreur lors du chargement')
      const data = await response.json()
      
      // Formater les dates pour l'affichage
      const formattedData = data.map((chantier: any) => ({
        ...chantier,
        dateDebut: chantier.dateDebut ? new Date(chantier.dateDebut).toISOString().split('T')[0] : '',
        dateFin: chantier.dateFin ? new Date(chantier.dateFin).toISOString().split('T')[0] : ''
      }))
      
      setChantiers(formattedData)
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors du chargement des chantiers')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const method = editingChantier ? 'PUT' : 'POST'
      const url = editingChantier ? `/api/chantiers/${editingChantier.id}` : '/api/chantiers'
      
      const submitData = {
        nom: formData.nom,
        description: formData.description || null,
        status: formData.status,
        adresse: formData.adresse || null,
        dateDebut: formData.dateDebut ? new Date(formData.dateDebut).toISOString() : null,
        dateFin: formData.dateFin ? new Date(formData.dateFin).toISOString() : null,
        userId: formData.userId
      }
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde')
      }

      const savedChantier = await response.json()
      
      // Formater les dates
      const formattedChantier = {
        ...savedChantier,
        dateDebut: savedChantier.dateDebut ? new Date(savedChantier.dateDebut).toISOString().split('T')[0] : '',
        dateFin: savedChantier.dateFin ? new Date(savedChantier.dateFin).toISOString().split('T')[0] : ''
      }

      if (editingChantier) {
        setChantiers(chantiers.map(c => c.id === editingChantier.id ? formattedChantier : c))
        toast.success('Chantier modifié avec succès')
      } else {
        setChantiers([formattedChantier, ...chantiers])
        toast.success('Chantier créé avec succès')
      }

      setIsDialogOpen(false)
      setEditingChantier(null)
      setFormData({
        nom: "",
        description: "",
        status: "active",
        adresse: "",
        dateDebut: "",
        dateFin: "",
        userId: 1,
      })
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la sauvegarde')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (chantier: Chantier) => {
    setEditingChantier(chantier)
    setFormData({
      nom: chantier.nom,
      description: chantier.description || "",
      status: chantier.status,
      adresse: chantier.adresse || "",
      dateDebut: chantier.dateDebut || "",
      dateFin: chantier.dateFin || "",
      userId: chantier.userId,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce chantier ?')) return

    try {
      const response = await fetch(`/api/chantiers/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression')
      }

      setChantiers(chantiers.filter(c => c.id !== id))
      toast.success('Chantier supprimé avec succès')
    } catch (error) {
      console.error('Erreur:', error)
      toast.error('Erreur lors de la suppression')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "completed":
        return "secondary"
      case "pending":
        return "outline"
      case "cancelled":
        return "destructive"
      case "on_hold":
        return "secondary"
      default:
        return "default"
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Actif"
      case "completed":
        return "Terminé"
      case "pending":
        return "En attente"
      case "cancelled":
        return "Annulé"
      case "on_hold":
        return "En pause"
      default:
        return status
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Chantiers</h1>
          <p className="text-muted-foreground">Créer, modifier et suivre vos chantiers</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau Chantier
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingChantier ? "Modifier le chantier" : "Créer un nouveau chantier"}</DialogTitle>
              <DialogDescription>Remplissez les informations du chantier</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom du chantier</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Statut</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Actif</SelectItem>
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                      <SelectItem value="on_hold">En pause</SelectItem>
                      <SelectItem value="cancelled">Annulé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="adresse">Adresse</Label>
                  <Input
                    id="adresse"
                    value={formData.adresse}
                    onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateDebut">Date de début</Label>
                  <Input
                    id="dateDebut"
                    type="date"
                    value={formData.dateDebut}
                    onChange={(e) => setFormData({ ...formData, dateDebut: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dateFin">Date de fin</Label>
                  <Input
                    id="dateFin"
                    type="date"
                    value={formData.dateFin}
                    onChange={(e) => setFormData({ ...formData, dateFin: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Annuler
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingChantier ? "Modifier" : "Créer"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Liste des Chantiers</CardTitle>
          <CardDescription>Tous vos chantiers en un coup d'œil</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Adresse</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Responsable</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {chantiers.map((chantier) => (
                <TableRow key={chantier.id}>
                  <TableCell className="font-medium">{chantier.nom}</TableCell>
                  <TableCell>
                    {chantier.description ? (
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        {chantier.description.length > 50 
                          ? `${chantier.description.substring(0, 50)}...` 
                          : chantier.description}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Aucune description</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {chantier.adresse ? (
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {chantier.adresse}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Non renseigné</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {chantier.dateDebut || chantier.dateFin ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3" />
                        {chantier.dateDebut ? new Date(chantier.dateDebut).toLocaleDateString() : 'N/A'} - {chantier.dateFin ? new Date(chantier.dateFin).toLocaleDateString() : 'N/A'}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Non définies</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(chantier.status)}>
                      {getStatusLabel(chantier.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {chantier.user ? (
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {chantier.user.name}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Non assigné</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(chantier)}>
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(chantier.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}