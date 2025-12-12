"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User } from "@/types"

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, rememberMe?: boolean) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  error: string | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    const savedUser = localStorage.getItem("user_session")
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser)
        setUser(userData)
      } catch (error) {
        localStorage.removeItem("user_session")
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string, rememberMe = false): Promise<boolean> => {
    setIsLoading(true)
    setError(null)

    try {
      // Appel à votre API backend
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          email, 
          password, 
          action: 'login' 
        }),
      })

      const data = await response.json()

      if (response.ok && data.user) {
        // Adapter les données de l'API à votre type User
        const userData: User = {
          id: data.user.id.toString(),
          email: data.user.email,
          name: data.user.name,
          role: "manager", // Vous pouvez ajouter ce champ dans votre base si nécessaire
          lastLogin: new Date().toISOString(),
        }

        setUser(userData)

        if (rememberMe) {
          localStorage.setItem("user_session", JSON.stringify(userData))
        }

        return true
      } else {
        // Gestion des erreurs
        setError(data.error || 'Erreur de connexion')
        return false
      }
    } catch (error) {
      setError('Erreur de connexion au serveur')
      return false
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("user_session")
    setError(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}