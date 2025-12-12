"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { Chantier, Technicien, Equipement, Document, Notification } from "@/types"

interface AppContextType {
  // Navigation
  activeTab: string
  setActiveTab: (tab: string) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void

  // Data
  chantiers: Chantier[]
  setChantiers: (chantiers: Chantier[]) => void
  techniciens: Technicien[]
  setTechniciens: (techniciens: Technicien[]) => void
  equipements: Equipement[]
  setEquipements: (equipements: Equipement[]) => void
  documents: Document[]
  setDocuments: (documents: Document[]) => void
  notifications: Notification[]
  setNotifications: (notifications: Notification[]) => void

  // Actions
  addNotification: (notification: Omit<Notification, "id">) => void
  markNotificationAsRead: (id: number) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState("dashboard")
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [chantiers, setChantiers] = useState<Chantier[]>([])
  const [techniciens, setTechniciens] = useState<Technicien[]>([])
  const [equipements, setEquipements] = useState<Equipement[]>([])
  const [documents, setDocuments] = useState<Document[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])

  const addNotification = (notification: Omit<Notification, "id">) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now(),
    }
    setNotifications((prev) => [newNotification, ...prev])
  }

  const markNotificationAsRead = (id: number) => {
    setNotifications((prev) => prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)))
  }

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        sidebarOpen,
        setSidebarOpen,
        chantiers,
        setChantiers,
        techniciens,
        setTechniciens,
        equipements,
        setEquipements,
        documents,
        setDocuments,
        notifications,
        setNotifications,
        addNotification,
        markNotificationAsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
