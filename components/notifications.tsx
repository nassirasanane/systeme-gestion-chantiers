"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, AlertTriangle, CheckCircle, Info, Clock, Trash2, BookMarkedIcon as MarkAsRead } from "lucide-react"

interface Notification {
  id: number
  type: "info" | "warning" | "success" | "error"
  title: string
  message: string
  date: string
  read: boolean
  priority: "haute" | "moyenne" | "basse"
  category: "chantier" | "equipe" | "equipement" | "document" | "systeme"
}

const mockNotifications: Notification[] = [
  {
    id: 1,
    type: "warning",
    title: "Chantier en retard",
    message: "Le chantier 'Rénovation Site C' accuse un retard de 3 jours sur le planning initial.",
    date: "2024-01-07T10:30:00",
    read: false,
    priority: "haute",
    category: "chantier",
  },
  {
    id: 2,
    type: "info",
    title: "Nouveau document",
    message: "Un nouveau plan technique a été uploadé pour le chantier 'Installation Usine A'.",
    date: "2024-01-07T09:15:00",
    read: false,
    priority: "moyenne",
    category: "document",
  },
  {
    id: 3,
    type: "success",
    title: "Étape validée",
    message: "L'étape 'Test' du chantier 'Installation Usine A' a été validée avec succès.",
    date: "2024-01-07T08:45:00",
    read: true,
    priority: "moyenne",
    category: "chantier",
  },
  {
    id: 4,
    type: "warning",
    title: "Maintenance requise",
    message: "L'équipement 'Grue Mobile 50T' nécessite une maintenance préventive.",
    date: "2024-01-06T16:20:00",
    read: false,
    priority: "haute",
    category: "equipement",
  },
  {
    id: 5,
    type: "info",
    title: "Nouveau technicien",
    message: "Sophie Leroy a été ajoutée à l'équipe avec la spécialité Électricien.",
    date: "2024-01-06T14:10:00",
    read: true,
    priority: "basse",
    category: "equipe",
  },
]

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [activeTab, setActiveTab] = useState("toutes")

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-orange-600" />
      case "success":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-600" />
      default:
        return <Info className="h-4 w-4 text-blue-600" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "warning":
        return "bg-orange-50 border-orange-200"
      case "success":
        return "bg-green-50 border-green-200"
      case "error":
        return "bg-red-50 border-red-200"
      default:
        return "bg-blue-50 border-blue-200"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "haute":
        return "destructive"
      case "moyenne":
        return "default"
      default:
        return "secondary"
    }
  }

  const markAsRead = (id: number) => {
    setNotifications(notifications.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)))
  }

  const deleteNotification = (id: number) => {
    setNotifications(notifications.filter((notif) => notif.id !== id))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((notif) => ({ ...notif, read: true })))
  }

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === "toutes") return true
    if (activeTab === "non-lues") return !notif.read
    return notif.category === activeTab
  })

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Bell className="h-8 w-8" />
            Notifications
          </h1>
          <p className="text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} notification(s) non lue(s)` : "Toutes les notifications sont lues"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button onClick={markAllAsRead} variant="outline">
            <MarkAsRead className="h-4 w-4 mr-2" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="toutes">
            Toutes
            <Badge variant="secondary" className="ml-2">
              {notifications.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="non-lues">
            Non lues
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="chantier">Chantiers</TabsTrigger>
          <TabsTrigger value="equipe">Équipes</TabsTrigger>
          <TabsTrigger value="equipement">Équipements</TabsTrigger>
          <TabsTrigger value="document">Documents</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucune notification dans cette catégorie</p>
              </CardContent>
            </Card>
          ) : (
            filteredNotifications.map((notification) => (
              <Card
                key={notification.id}
                className={`${getTypeColor(notification.type)} ${!notification.read ? "ring-2 ring-blue-200" : ""}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {getTypeIcon(notification.type)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold">{notification.title}</h3>
                          {!notification.read && <div className="w-2 h-2 bg-blue-600 rounded-full"></div>}
                          <Badge variant={getPriorityColor(notification.priority)} className="text-xs">
                            {notification.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">{notification.message}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(notification.date).toLocaleString()}
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {notification.category}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {!notification.read && (
                        <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
                          <MarkAsRead className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => deleteNotification(notification.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
