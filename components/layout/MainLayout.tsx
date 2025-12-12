"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import jsPDF from 'jspdf';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Building2,
  LayoutDashboard,
  Wrench,
  TrendingUp,
  Users,
  FileText,
  Package,
  BarChart3,
  MessageSquare,
  LogOut,
  User,
  Settings,
  Bell,
  Search,
  Menu,
  X,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import Dashboard from "../dashboard"
import Chantiers from "../chantiers"
import SuiviAvancement from "../suivi-avancement"
import GestionEquipes from "../gestion-equipes"
import GestionDocuments from "../gestion-documents"
import GestionEquipements from "../gestion-equipements"
import Rapports from "../rapports"
import Commentaires from "../commentaires"
import Profil from "../profil"
import Notifications from "../notifications"
import { useAuth } from "@/contexts/AuthContext"

export default function MainLayout() {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [notifications, setNotifications] = useState(3)
  const [currentTime, setCurrentTime] = useState(new Date())

  if (!user) return null // sécurité : pas connecté

  const userEmail = user.email
  const onLogout = logout

  // Mise à jour de l'heure en temps réel
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const menuItems = [
    { id: "dashboard", label: "Tableau de Bord", icon: LayoutDashboard, badge: null },
    { id: "chantiers", label: "Chantiers", icon: Building2, badge: "12" },
    { id: "avancement", label: "Suivi d'Avancement", icon: TrendingUp, badge: null },
    { id: "equipes", label: "Équipes", icon: Users, badge: "4" },
    { id: "documents", label: "Documents", icon: FileText, badge: "24" },
    { id: "equipements", label: "Équipements", icon: Package, badge: null },
    { id: "rapports", label: "Rapports", icon: BarChart3, badge: null },
    { id: "commentaires", label: "Commentaires", icon: MessageSquare, badge: "2" },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />
      case "chantiers":
        return <Chantiers />
      case "avancement":
        return <SuiviAvancement />
      case "equipes":
        return <GestionEquipes />
      case "documents":
        return <GestionDocuments />
      case "equipements":
        return <GestionEquipements />
      case "rapports":
        return <Rapports />
      case "commentaires":
        return <Commentaires />
     
      case "profil":
        return <Profil userEmail={userEmail} />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${sidebarOpen ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-600 to-purple-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Wrench className="h-6 w-6 text-white" />
            </div>
            <div className="text-white">
              <h1 className="text-lg font-bold">Chantiers</h1>
              <p className="text-xs opacity-90">Industriels v4.0</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden text-white hover:bg-white/20"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "default" : "ghost"}
                className="w-full justify-start h-11 px-3"
                onClick={() => {
                  setActiveTab(item.id)
                  setSidebarOpen(false)
                }}
              >
                <Icon className="h-4 w-4 mr-3" />
                <span className="flex-1 text-left">{item.label}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-2 px-2 py-0 text-xs">
                    {item.badge}
                  </Badge>
                )}
              </Button>
            )
          })}
        </nav>

        {/* User Info */}
        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center gap-3 mb-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-blue-600 text-white">{userEmail.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{userEmail.split("@")[0]}</p>
              <p className="text-xs text-gray-500">En ligne</p>
            </div>
          </div>
          <div className="text-xs text-gray-500 text-center">{currentTime.toLocaleTimeString()}</div>
        </div>
      </div>

      {/* Overlay pour mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white shadow-sm border-b px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h2 className="text-xl lg:text-2xl font-semibold text-gray-800">
                  {menuItems.find((item) => item.id === activeTab)?.label || "Dashboard"}
                </h2>
                <p className="text-sm text-gray-500 hidden sm:block">
                  {new Date().toLocaleDateString("fr-FR", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="bg-blue-600 text-white text-sm">
                        {userEmail.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden lg:inline text-sm">{userEmail.split("@")[0]}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Mon compte</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setActiveTab("profil")}>
                    <User className="mr-2 h-4 w-4" />
                    Profil
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Paramètres
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">{renderContent()}</main>
      </div>
    </div>
  )
}