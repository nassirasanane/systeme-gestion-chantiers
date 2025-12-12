import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, Download, Eye, Calendar, MapPin, User, Loader, AlertTriangle, Building2, Clock, Briefcase } from "lucide-react";

interface Chantier {
  id: number;
  nom: string;
  client?: string;
  status: string;
  avancement: number;
}

interface RapportData {
  chantier: {
    id: number;
    nom: string;
    client: string;
    lieu: string;
    responsable: string;
    email?: string;
    dateDebut: string;
    dateFin: string;
    statut: string;
    avancement: number;
    description?: string;
  };
  statistiques?: {
    totalEtapes: number;
    etapesTerminees: number;
    pourcentageEtapes: number;
    totalHeures: number;
    nombreTechniciens: number;
    nombreEquipements: number;
    nombrePhotos: number;
    nombreCommentaires: number;
  };
  etapes: {
    nom: string;
    statut: string;
    dateDebut?: string;
    dateFin?: string;
    description?: string;
    ordre?: number;
  }[];
  equipe: {
    nom: string;
    specialite: string;
    heures: number;
    equipe?: string;
    type?: string;
    email?: string;
    periode?: {
      debut: string;
      fin: string;
    };
  }[];
  equipements: {
    nom: string;
    type: string;
    etat: string;
    numeroSerie?: string;
    derniereMaintenance?: string;
    dernierHistorique?: {
      date: string;
      type: string;
      description: string;
    };
  }[];
  photos: {
    nom: string;
    date: string;
    description: string;
    url?: string;
    type?: string;
  }[];
  commentaires: {
    date: string;
    auteur: string;
    message: string;
    type?: string;
  }[];
  metadata?: {
    genereLe: string;
    version: string;
  };
}

const fallbackChantiers: Chantier[] = [
  { id: 0, nom: "Aucun chantier disponible", client: "Vérifiez votre connexion", status: "inactive", avancement: 0 }
];

export default function Rapports() {
  const [selectedChantier, setSelectedChantier] = useState<string>("0");
  const [chantiers, setChantiers] = useState<Chantier[]>([]);
  const [rapportData, setRapportData] = useState<RapportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [chantiersLoading, setChantiersLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChantiers();
  }, []);

  useEffect(() => {
    if (selectedChantier !== "0") {
      fetchRapportData(selectedChantier);
    }
  }, [selectedChantier]);

  const fetchChantiers = async () => {
    try {
      setChantiersLoading(true);
      setError(null);
      
      const response = await fetch('/api/chantiers');
      if (response.ok) {
        const data = await response.json();
        setChantiers(data);
        if (data.length > 0) {
          setSelectedChantier(data[0].id.toString());
        }
      } else {
        setError(`Erreur ${response.status}: ${response.statusText}`);
        setChantiers(fallbackChantiers);
      }
    } catch (error) {
      setError("Impossible de se connecter au serveur");
      setChantiers(fallbackChantiers);
    } finally {
      setChantiersLoading(false);
    }
  };

  const fetchRapportData = async (chantierId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/rapports/${chantierId}`);
      if (response.ok) {
        const data = await response.json();
        setRapportData(data);
      } else {
        setError(`Erreur ${response.status}: Impossible de charger le rapport`);
      }
    } catch (error) {
      setError("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
  };

  const previewRapport = () => {
    window.print();
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case "terminee":
      case "completed":
        return "default";
      case "en-cours":
      case "active":
        return "secondary";
      case "non-commencee":
        return "outline";
      default:
        return "outline";
    }
  };

  const formatStatutText = (statut: string) => {
    switch (statut) {
      case "terminee":
      case "completed":
        return "Terminé";
      case "en-cours":
      case "active":
        return "En cours";
      case "non-commencee":
        return "À faire";
      default:
        return statut;
    }
  };

  const handleRefresh = () => {
    fetchChantiers();
    if (selectedChantier !== "0") {
      fetchRapportData(selectedChantier);
    }
  };

  if (chantiersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-slate-600">Chargement des chantiers...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="space-y-6 p-6 max-w-6xl mx-auto">
        {/* En-tête avec actions */}
        <div className="bg-white rounded-lg shadow-sm border p-6 print:hidden">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Rapport de Chantier</h1>
              <p className="text-slate-600">Génération automatique de rapports professionnels</p>
            </div>
            <div className="flex gap-4 items-center">
              <Select value={selectedChantier} onValueChange={setSelectedChantier}>
                <SelectTrigger className="w-72 h-11">
                  <SelectValue placeholder="Sélectionner un chantier" />
                </SelectTrigger>
                <SelectContent>
                  {chantiers.map((chantier) => (
                    <SelectItem key={chantier.id} value={chantier.id.toString()}>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        <span>{chantier.nom}</span>
                        {chantier.client && <span className="text-slate-500">- {chantier.client}</span>}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {loading && <Loader className="h-5 w-5 animate-spin text-blue-600" />}
            </div>
          </div>
          
          {rapportData && (
            <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
              <Button variant="outline" onClick={previewRapport} className="gap-2">
                <Eye className="h-4 w-4" />
                Aperçu
              </Button>
              <Button onClick={previewRapport} className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Download className="h-4 w-4" />
                Télécharger PDF
              </Button>
            </div>
          )}
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="flex items-center justify-between pt-6">
              <div className="flex items-center gap-2 text-red-800">
                <AlertTriangle className="h-5 w-5" />
                <span className="font-medium">{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={handleRefresh} className="border-red-300 text-red-700 hover:bg-red-100">
                Réessayer
              </Button>
            </CardContent>
          </Card>
        )}

        {selectedChantier === "0" && (
          <Card className="border-amber-200 bg-amber-50">
            <CardContent className="pt-6">
              <div className="text-center space-y-4 py-8">
                <AlertTriangle className="h-16 w-16 text-amber-600 mx-auto" />
                <h3 className="text-xl font-semibold text-amber-900">Aucun chantier sélectionné</h3>
                <p className="text-amber-700">Veuillez sélectionner un chantier pour générer le rapport</p>
              </div>
            </CardContent>
          </Card>
        )}

        {rapportData && selectedChantier !== "0" && (
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            {/* En-tête du rapport avec design professionnel */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-12">
              <div className="border-l-4 border-blue-500 pl-6">
                <div className="flex items-center gap-3 mb-3">
                  <FileText className="h-8 w-8" />
                  <h1 className="text-4xl font-bold tracking-tight">RAPPORT DE CHANTIER</h1>
                </div>
                <div className="text-blue-200 text-lg font-medium mt-4">{rapportData.chantier.nom}</div>
                <div className="flex items-center gap-4 mt-4 text-slate-300 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Généré le {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{new Date().toLocaleTimeString('fr-FR')}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-12 space-y-8">
              {/* Informations du chantier - Style professionnel */}
              <div>
                <div className="border-l-4 border-blue-600 pl-4 mb-6">
                  <h2 className="text-2xl font-bold text-slate-900">Informations Générales</h2>
                </div>
                
                <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-5">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg mt-1">
                          <Briefcase className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Client</p>
                          <p className="text-base font-semibold text-slate-900">{rapportData.chantier.client}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-green-100 rounded-lg mt-1">
                          <MapPin className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Localisation</p>
                          <p className="text-base font-semibold text-slate-900">{rapportData.chantier.lieu}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg mt-1">
                          <User className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Responsable</p>
                          <p className="text-base font-semibold text-slate-900">{rapportData.chantier.responsable}</p>
                          {rapportData.chantier.email && (
                            <p className="text-sm text-slate-600 mt-1">{rapportData.chantier.email}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-5">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-orange-100 rounded-lg mt-1">
                          <Calendar className="h-5 w-5 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Période d'exécution</p>
                          <p className="text-base font-semibold text-slate-900">
                            {rapportData.chantier.dateDebut && new Date(rapportData.chantier.dateDebut).toLocaleDateString('fr-FR')}
                            <span className="mx-2 text-slate-400">→</span>
                            {rapportData.chantier.dateFin && new Date(rapportData.chantier.dateFin).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>

                      <div className="bg-white rounded-lg p-4 border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Statut du Projet</p>
                          <Badge variant={getStatutColor(rapportData.chantier.statut)} className="text-sm px-3 py-1">
                            {formatStatutText(rapportData.chantier.statut)}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-600 font-medium">Avancement Global</span>
                            <span className="text-slate-900 font-bold">{rapportData.chantier.avancement}%</span>
                          </div>
                          <Progress value={rapportData.chantier.avancement} className="h-3 bg-slate-200" />
                        </div>
                      </div>

                      {rapportData.chantier.description && (
                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                          <p className="text-xs font-semibold text-blue-900 uppercase tracking-wide mb-2">Description</p>
                          <p className="text-sm text-blue-900 leading-relaxed">{rapportData.chantier.description}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Équipe Mobilisée */}
              {rapportData.equipe.length > 0 && (
                <div>
                  <div className="border-l-4 border-green-600 pl-4 mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Équipe Mobilisée</h2>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {rapportData.equipe.map((membre, index) => (
                      <div key={index} className="bg-slate-50 rounded-lg p-5 border border-slate-200 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-bold text-slate-900 text-lg">{membre.nom}</h3>
                            <p className="text-slate-600 text-sm mt-1">{membre.specialite}</p>
                          </div>
                          {membre.type === 'chef' && (
                            <Badge className="bg-green-100 text-green-800 border-green-300">Chef</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 pt-3 border-t border-slate-200">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-blue-600" />
                            <span className="text-sm font-semibold text-slate-900">{membre.heures}h</span>
                          </div>
                          {membre.equipe && (
                            <div className="text-xs text-slate-500">Équipe: {membre.equipe}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Équipements Utilisés */}
              {rapportData.equipements.length > 0 && (
                <div>
                  <div className="border-l-4 border-orange-600 pl-4 mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Équipements Utilisés</h2>
                  </div>
                  
                  <div className="overflow-hidden border border-slate-200 rounded-lg">
                    <table className="w-full">
                      <thead className="bg-slate-100">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Équipement</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">N° Série</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">Maintenance</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                        {rapportData.equipements.map((equipement, index) => (
                          <tr key={index} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <span className="font-semibold text-slate-900">{equipement.nom}</span>
                            </td>
                            <td className="px-6 py-4 text-slate-600">{equipement.type}</td>
                            <td className="px-6 py-4">
                              <span className="font-mono text-sm text-slate-700">{equipement.numeroSerie || 'N/A'}</span>
                            </td>
                            <td className="px-6 py-4 text-slate-600 text-sm">
                              {equipement.derniereMaintenance 
                                ? new Date(equipement.derniereMaintenance).toLocaleDateString('fr-FR')
                                : 'N/A'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Commentaires */}
              {rapportData.commentaires.length > 0 && (
                <div>
                  <div className="border-l-4 border-purple-600 pl-4 mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Remarques et Observations</h2>
                  </div>
                  
                  <div className="space-y-4">
                    {rapportData.commentaires.map((commentaire, index) => (
                      <div key={index} className="bg-slate-50 rounded-lg p-5 border border-slate-200">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <User className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <h3 className="font-bold text-slate-900">{commentaire.auteur}</h3>
                              <p className="text-xs text-slate-500">{new Date(commentaire.date).toLocaleDateString('fr-FR')}</p>
                            </div>
                          </div>
                          {commentaire.type && commentaire.type !== 'general' && (
                            <Badge variant="outline" className="text-xs capitalize">{commentaire.type}</Badge>
                          )}
                        </div>
                        <p className="text-slate-700 leading-relaxed pl-13">{commentaire.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pied de page professionnel */}
              <div className="border-t-2 border-slate-300 pt-8 mt-12">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Document</h3>
                    <p className="text-sm text-slate-700">Rapport généré automatiquement</p>
                    <p className="text-sm text-slate-700">Système de Gestion de Chantiers Industriels</p>
                    <p className="text-xs text-slate-500">
                      Version {rapportData.metadata?.version || '4.0'} • 
                      {rapportData.metadata?.genereLe 
                        ? new Date(rapportData.metadata.genereLe).toLocaleDateString('fr-FR')
                        : new Date().toLocaleDateString('fr-FR')
                      }
                    </p>
                  </div>
                  
                  <div className="text-right space-y-3">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Validation</h3>
                    <p className="text-sm font-bold text-slate-900">{rapportData.chantier.responsable}</p>
                    <p className="text-sm text-slate-600">Responsable de chantier</p>
                    {rapportData.chantier.email && (
                      <p className="text-xs text-slate-500">{rapportData.chantier.email}</p>
                    )}
                    <div className="mt-6 pt-4 border-t-2 border-slate-900 w-48 ml-auto"></div>
                    <p className="text-xs text-slate-500">Signature et cachet</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}