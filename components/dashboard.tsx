"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Building2, 
  Users, 
  Wrench, 
  FileText, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Target,
  Activity,
  Package
} from "lucide-react"

export default function Dashboard() {
  const [stats, setStats] = useState({
    chantiers: { total: 0, actifs: 0, termines: 0, enRetard: 0 },
    equipes: { total: 0, actives: 0 },
    equipements: { total: 0, fonctionnels: 0, aReparer: 0 },
    documents: { total: 0 },
    tendances: { chantiers: 0, equipements: 0 }
  })
  
  const [chantiers, setChantiers] = useState([])
  const [alertes, setAlertes] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
    const interval = setInterval(fetchDashboardData, 30000) // Refresh toutes les 30s
    return () => clearInterval(interval)
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      const [chantiersRes, equipesRes, equipementsRes, documentsRes] = await Promise.all([
        fetch('/api/chantiers/avancement'),
        fetch('/api/equipes'),
        fetch('/api/equipements'),
        fetch('/api/documents')
      ])

      const chantiersData = await chantiersRes.json()
      const equipesData = await equipesRes.json()
      const equipementsData = await equipementsRes.json()
      const documentsData = await documentsRes.json()

      const chantiersTermines = chantiersData.filter(c => c.avancement === 100).length
      const chantiersActifs = chantiersData.filter(c => c.avancement > 0 && c.avancement < 100).length
      const chantiersEnRetard = chantiersData.filter(c => {
        if (c.dateFin && c.avancement < 100) {
          return new Date(c.dateFin) < new Date()
        }
        return false
      }).length
      
      setStats({
        chantiers: {
          total: chantiersData.length,
          actifs: chantiersActifs,
          termines: chantiersTermines,
          enRetard: chantiersEnRetard
        },
        equipes: {
          total: equipesData.length,
          actives: equipesData.filter(e => e.statut === 'active' || e.statut === 'actif').length
        },
        equipements: {
          total: equipementsData.length,
          fonctionnels: equipementsData.filter(e => e.etat === 'fonctionnel').length,
          aReparer: equipementsData.filter(e => e.etat === 'a-reparer').length
        },
        documents: {
          total: documentsData.length
        },
        tendances: {
          chantiers: chantiersTermines > 0 ? ((chantiersTermines / chantiersData.length) * 100).toFixed(1) : 0,
          equipements: equipementsData.length > 0 ? ((equipementsData.filter(e => e.etat === 'fonctionnel').length / equipementsData.length) * 100).toFixed(1) : 0
        }
      })

      const topChantiers = chantiersData
        .filter(c => c.avancement >= 0 && c.avancement < 100)
        .sort((a, b) => b.avancement - a.avancement)
        .slice(0, 5)
      setChantiers(topChantiers)

      const newAlertes = []
      
      if (equipementsData.filter(e => e.etat === 'a-reparer').length > 0) {
        newAlertes.push({
          type: 'warning',
          message: `${equipementsData.filter(e => e.etat === 'a-reparer').length} équipement(s) nécessitent une réparation`,
          icon: AlertTriangle,
          count: equipementsData.filter(e => e.etat === 'a-reparer').length
        })
      }

      if (chantiersEnRetard > 0) {
        newAlertes.push({
          type: 'error',
          message: `${chantiersEnRetard} chantier(s) en retard`,
          icon: Clock,
          count: chantiersEnRetard
        })
      }

      setAlertes(newAlertes)

    } catch (error) {
      console.error('Erreur:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (avancement) => {
    if (avancement === 100) return 'secondary'
    if (avancement > 0) return 'default'
    return 'outline'
  }

  const getStatusLabel = (avancement) => {
    if (avancement === 100) return 'Terminé'
    if (avancement > 0) return 'En cours'
    return 'À démarrer'
  }

  const getProgressColor = (value) => {
    if (value >= 75) return 'bg-green-500'
    if (value >= 50) return 'bg-blue-500'
    if (value >= 25) return 'bg-orange-500'
    return 'bg-red-500'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-slate-600 font-medium">Chargement du dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      <div className="space-y-6 p-6 max-w-7xl mx-auto">
        {/* Alertes stylisées */}
        {alertes.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alertes.map((alerte, index) => {
              const Icon = alerte.icon
              return (
                <Card 
                  key={index} 
                  className={`border-l-4 ${
                    alerte.type === 'error' 
                      ? 'border-l-red-500 bg-gradient-to-r from-red-50 to-white' 
                      : 'border-l-amber-500 bg-gradient-to-r from-amber-50 to-white'
                  } shadow-lg hover:shadow-xl transition-all duration-300`}
                >
                  <CardContent className="flex items-center justify-between p-6">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-full ${
                        alerte.type === 'error' ? 'bg-red-100' : 'bg-amber-100'
                      }`}>
                        <Icon className={`h-6 w-6 ${
                          alerte.type === 'error' ? 'text-red-600' : 'text-amber-600'
                        }`} />
                      </div>
                      <div>
                        <span className={`font-semibold ${
                          alerte.type === 'error' ? 'text-red-800' : 'text-amber-800'
                        }`}>
                          {alerte.message}
                        </span>
                        <p className="text-sm text-slate-600 mt-1">Action requise</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-lg px-3 py-1">
                      {alerte.count}
                    </Badge>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Statistiques principales avec design moderne */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Chantiers */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-blue-500 to-blue-600 text-white group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-blue-100">Chantiers</CardTitle>
              <Building2 className="h-5 w-5 text-blue-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold mb-3">{stats.chantiers.total}</div>
              <div className="flex gap-4 text-sm text-blue-100">
                <div className="flex items-center gap-1">
                  <Activity className="h-4 w-4" />
                  <span>{stats.chantiers.actifs} actifs</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>{stats.chantiers.termines} terminés</span>
                </div>
              </div>
              {stats.chantiers.enRetard > 0 && (
                <div className="mt-3 flex items-center gap-1 text-sm bg-red-500/20 px-2 py-1 rounded">
                  <AlertTriangle className="h-3 w-3" />
                  <span>{stats.chantiers.enRetard} en retard</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Équipes */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-purple-500 to-purple-600 text-white group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-purple-100">Équipes</CardTitle>
              <Users className="h-5 w-5 text-purple-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold mb-3">{stats.equipes.total}</div>
            </CardContent>
          </Card>

          {/* Équipements */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-green-500 to-green-600 text-white group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-green-100">Équipements</CardTitle>
              <Wrench className="h-5 w-5 text-green-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold mb-3">{stats.equipements.total}</div>
              <div className="flex gap-4 text-sm text-green-100">
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>{stats.equipements.fonctionnels} OK</span>
                </div>
                {stats.equipements.aReparer > 0 && (
                  <div className="flex items-center gap-1 text-red-200">
                    <AlertTriangle className="h-4 w-4" />
                    <span>{stats.equipements.aReparer} réparation</span>
                  </div>
                )}
              </div>
              <div className="mt-3">
                <Progress 
                  value={stats.tendances.equipements} 
                  className="h-2 bg-green-300/30"
                />
              </div>
            </CardContent>
          </Card>

          {/* Documents */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border-0 bg-gradient-to-br from-orange-500 to-orange-600 text-white group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-orange-100">Documents</CardTitle>
              <FileText className="h-5 w-5 text-orange-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold mb-3">{stats.documents.total}</div>
              <div className="flex items-center gap-1 text-sm text-orange-100">
                <Package className="h-4 w-4" />
                <span>Gestion documentaire</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance globale */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                Taux de réussite
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="text-3xl font-bold">{stats.tendances.chantiers}%</div>
                <ArrowUpRight className="h-8 w-8 text-green-600" />
              </div>
              <Progress value={stats.tendances.chantiers} className="h-3 mb-2" />
              <p className="text-xs text-muted-foreground">Chantiers terminés avec succès</p>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Wrench className="h-4 w-4 text-blue-600" />
                Disponibilité équipements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="text-3xl font-bold">{stats.tendances.equipements}%</div>
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
              <Progress value={stats.tendances.equipements} className="h-3 mb-2" />
              <p className="text-xs text-muted-foreground">Équipements opérationnels</p>
            </CardContent>
          </Card>
        </div>

        {/* Chantiers en cours avec design moderne */}
        <Card className="shadow-xl border-0">
          <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle>Chantiers en Cours</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Top 5 des projets actifs</p>
                </div>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {chantiers.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {chantiers.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium">Aucun chantier actif</p>
                <p className="text-sm text-slate-400 mt-2">Les nouveaux projets apparaîtront ici</p>
              </div>
            ) : (
              <div className="space-y-4">
                {chantiers.map((chantier, index) => (
                  <Card key={chantier.id} className="border-0 shadow-md hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-white to-slate-50">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 font-bold text-sm">
                              {index + 1}
                            </div>
                            <h3 className="font-bold text-lg">{chantier.nom}</h3>
                            <Badge variant={getStatusColor(chantier.avancement)} className="ml-2">
                              {getStatusLabel(chantier.avancement)}
                            </Badge>
                          </div>
                          {chantier.client && (
                            <p className="text-sm text-muted-foreground ml-11 mb-2 flex items-center gap-2">
                              <Users className="h-4 w-4" />
                              Client: <span className="font-medium">{chantier.client}</span>
                            </p>
                          )}
                          {chantier.dateDebut && chantier.dateFin && (
                            <p className="text-xs text-muted-foreground ml-11 flex items-center gap-2">
                              <Calendar className="h-3 w-3" />
                              {new Date(chantier.dateDebut).toLocaleDateString('fr-FR')} - {new Date(chantier.dateFin).toLocaleDateString('fr-FR')}
                            </p>
                          )}
                        </div>
                        <div className="text-right min-w-[120px]">
                          <div className="text-3xl font-bold text-blue-600 mb-1">
                            {chantier.avancement}%
                          </div>
                          <p className="text-xs text-muted-foreground">Progression</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Progress 
                          value={chantier.avancement} 
                          className="h-3"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Début</span>
                          <span className="font-medium">En cours</span>
                          <span>Fin</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Footer avec timestamp */}
        <Card className="border-0 bg-gradient-to-r from-slate-100 to-slate-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                <span>Système de Gestion de Chantiers Industriels</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Mis à jour: {new Date().toLocaleString('fr-FR')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}