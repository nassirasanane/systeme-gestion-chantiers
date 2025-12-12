"use client";

import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Upload,
  FileText,
  Image,
  Download,
  Eye,
  Trash2,
} from "lucide-react";

interface Document {
  id: number;
  nom: string;
  type: "plan" | "rapport" | "photo" | "autre";
  chantierId: number;
  chantierNom: string;
  taille: string;
  dateUpload: string;
  version: number;
  url: string;
}

interface Chantier {
  id: number;
  nom: string;
}

export default function GestionDocuments() {
  const [allDocuments, setAllDocuments] = useState<Document[]>([]);
  const [chantiers, setChantiers] = useState<Chantier[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedChantier, setSelectedChantier] = useState<string>("tous");
  const [selectedType, setSelectedType] = useState<string>("tous");
  const [formData, setFormData] = useState({
    nom: "",
    type: "plan" as const,
    chantierId: "",
    chantierNom: "",
  });
  const [loading, setLoading] = useState(false);

  async function fetchChantiers() {
    try {
      const res = await fetch("/api/chantiers");
      if (!res.ok) throw new Error("Erreur chargement chantiers");
      const data = await res.json();
      setChantiers(data);
    } catch (error) {
      console.error(error);
      alert("Erreur lors du chargement des chantiers");
    }
  }

  async function fetchDocuments() {
    setLoading(true);
    try {
      const res = await fetch(`/api/documents`);
      if (!res.ok) throw new Error("Erreur chargement documents");
      const data = await res.json();
      setAllDocuments(data);
    } catch (error) {
      console.error(error);
      alert("Erreur lors du chargement des documents");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchChantiers();
    fetchDocuments();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.chantierId) {
      alert("Veuillez sélectionner un chantier");
      return;
    }
    try {
      const chantier = chantiers.find(
        (c) => c.id === Number(formData.chantierId)
      );
      if (!chantier) {
        alert("Chantier invalide");
        return;
      }

      const body = {
        nom: formData.nom,
        type: formData.type,
        chantierId: Number(formData.chantierId),
        url: "/placeholder.svg",
        taille: 1024 * 1024,
      };

      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Erreur lors de l'ajout du document");
      const newDoc = await res.json();

      setAllDocuments((docs) => [
        {
          ...newDoc,
          chantierNom: chantier.nom,
          taille: ((newDoc.taille || 0) / (1024 * 1024)).toFixed(2) + " MB",
          dateUpload: new Date(newDoc.createdAt).toISOString().split("T")[0],
          version: 1,
          url: newDoc.url || "/placeholder.svg",
        },
        ...docs,
      ]);

      setIsDialogOpen(false);
      setFormData({ nom: "", type: "plan", chantierId: "", chantierNom: "" });
    } catch (error) {
      alert("Erreur lors de l'ajout du document");
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Confirmer la suppression ?")) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (res.status === 204) {
        setAllDocuments((docs) => docs.filter((d) => d.id !== id));
      } else {
        throw new Error("Erreur suppression");
      }
    } catch {
      alert("Impossible de supprimer le document");
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "plan":
        return <FileText className="h-4 w-4 text-blue-600" />;
      case "rapport":
        return <FileText className="h-4 w-4 text-green-600" />;
      case "photo":
        return <Image className="h-4 w-4 text-purple-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "plan":
        return "default";
      case "rapport":
        return "secondary";
      case "photo":
        return "outline";
      default:
        return "outline";
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "plan":
        return "Plan";
      case "rapport":
        return "Rapport";
      case "photo":
        return "Photo";
      default:
        return "Autre";
    }
  };

  const filteredDocuments = allDocuments.filter((doc) => {
    const matchChantier =
      selectedChantier === "tous" ||
      doc.chantierId === Number(selectedChantier);
    const matchType = selectedType === "tous" || doc.type === selectedType;
    return matchChantier && matchType;
  });

  const documentsByChantier = chantiers
    .filter((chantier) =>
      selectedChantier === "tous" || chantier.id === Number(selectedChantier)
    )
    .map((chantier) => ({
      ...chantier,
      documents: filteredDocuments.filter((doc) => doc.chantierId === chantier.id),
    }))
    .filter((chantier) => chantier.documents.length > 0);

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Documents</h1>
          <p className="text-muted-foreground">
            Upload et organisation des documents par chantier
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Uploader un Document
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Uploader un document</DialogTitle>
              <DialogDescription>
                Ajouter un nouveau document à un chantier
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nom">Nom du document</Label>
                <Input
                  id="nom"
                  value={formData.nom}
                  onChange={(e) =>
                    setFormData({ ...formData, nom: e.target.value })
                  }
                  placeholder="ex: Plan_Installation_V1.pdf"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type de document</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plan">Plan</SelectItem>
                    <SelectItem value="rapport">Rapport</SelectItem>
                    <SelectItem value="photo">Photo</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="chantier">Chantier</Label>
                <Select
                  value={formData.chantierId}
                  onValueChange={(value) => {
                    const chantier = chantiers.find(
                      (c) => c.id === Number(value)
                    );
                    setFormData({
                      ...formData,
                      chantierId: value,
                      chantierNom: chantier?.nom || "",
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un chantier" />
                  </SelectTrigger>
                  <SelectContent>
                    {chantiers.map((chantier) => (
                      <SelectItem
                        key={chantier.id}
                        value={chantier.id.toString()}
                      >
                        {chantier.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="file">Fichier</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Annuler
                </Button>
                <Button type="button" onClick={handleSubmit}>
                  Uploader
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 items-center bg-muted p-4 rounded-lg">
        <div className="flex items-center gap-2">
          <Label>Chantier:</Label>
          <Select value={selectedChantier} onValueChange={setSelectedChantier}>
            <SelectTrigger className="w-48">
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
        <div className="flex items-center gap-2">
          <Label>Type:</Label>
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tous">Tous</SelectItem>
              <SelectItem value="plan">Plans</SelectItem>
              <SelectItem value="rapport">Rapports</SelectItem>
              <SelectItem value="photo">Photos</SelectItem>
              <SelectItem value="autre">Autres</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Badge variant="secondary" className="ml-auto">
          {filteredDocuments.length} document(s)
        </Badge>
      </div>

      {loading && (
        <div className="text-center py-8">
          <p>Chargement des documents...</p>
        </div>
      )}

      <div className="space-y-4">
        {!loading && documentsByChantier.length > 0 ? (
          documentsByChantier.map((chantier) => (
            <Card key={chantier.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {chantier.nom}
                  <Badge variant="outline">
                    {chantier.documents.length} document(s)
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {chantier.documents.map((doc) => (
                    <Card key={doc.id} className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            {getTypeIcon(doc.type)}
                            <div className="min-w-0 flex-1">
                              <h3 className="font-medium text-sm truncate">
                                {doc.nom}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                {doc.taille}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant={getTypeColor(doc.type)}
                            className="text-xs"
                          >
                            {getTypeLabel(doc.type)}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Uploadé le{" "}
                          {new Date(doc.dateUpload).toLocaleDateString()}
                          {doc.version > 1 && ` • v${doc.version}`}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(doc.url, "_blank")}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement("a");
                              link.href = doc.url;
                              link.download = doc.nom;
                              document.body.appendChild(link);
                              link.click();
                              link.remove();
                            }}
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(doc.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : !loading ? (
          <Card>
            <CardContent className="py-8">
              <p className="text-muted-foreground text-center">
                Aucun document trouvé avec les filtres sélectionnés
              </p>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tous les Documents</CardTitle>
          <CardDescription>
            Liste complète avec filtres appliqués
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredDocuments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Chantier</TableHead>
                  <TableHead>Taille</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDocuments.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getTypeIcon(doc.type)}
                        <span className="font-medium">{doc.nom}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getTypeColor(doc.type)}>
                        {getTypeLabel(doc.type)}
                      </Badge>
                    </TableCell>
                    <TableCell>{doc.chantierNom}</TableCell>
                    <TableCell>{doc.taille}</TableCell>
                    <TableCell>
                      {new Date(doc.dateUpload).toLocaleDateString()}
                    </TableCell>
                    <TableCell>v{doc.version}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(doc.url, "_blank")}
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const link = document.createElement("a");
                            link.href = doc.url;
                            link.download = doc.nom;
                            document.body.appendChild(link);
                            link.click();
                            link.remove();
                          }}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(doc.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              Aucun document trouvé
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}