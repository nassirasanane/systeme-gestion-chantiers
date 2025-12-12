// Service API pour les appels backend
import type { Chantier, Technicien, Equipement, Document, User } from "@/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api"

class ApiService {
  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, config)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }

  // Auth
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })
  }

  async logout(): Promise<void> {
    return this.request("/auth/logout", { method: "POST" })
  }

  // Chantiers
  async getChantiers(): Promise<Chantier[]> {
    return this.request("/chantiers")
  }

  async createChantier(chantier: Omit<Chantier, "id">): Promise<Chantier> {
    return this.request("/chantiers", {
      method: "POST",
      body: JSON.stringify(chantier),
    })
  }

  async updateChantier(id: number, chantier: Partial<Chantier>): Promise<Chantier> {
    return this.request(`/chantiers/${id}`, {
      method: "PUT",
      body: JSON.stringify(chantier),
    })
  }

  async deleteChantier(id: number): Promise<void> {
    return this.request(`/chantiers/${id}`, { method: "DELETE" })
  }

  // Techniciens
  async getTechniciens(): Promise<Technicien[]> {
    return this.request("/techniciens")
  }

  async createTechnicien(technicien: Omit<Technicien, "id">): Promise<Technicien> {
    return this.request("/techniciens", {
      method: "POST",
      body: JSON.stringify(technicien),
    })
  }

  // Équipements
  async getEquipements(): Promise<Equipement[]> {
    return this.request("/equipements")
  }

  async createEquipement(equipement: Omit<Equipement, "id">): Promise<Equipement> {
    return this.request("/equipements", {
      method: "POST",
      body: JSON.stringify(equipement),
    })
  }

  // Documents
  async getDocuments(): Promise<Document[]> {
    return this.request("/documents")
  }

  async uploadDocument(file: File, chantierId: number): Promise<Document> {
    const formData = new FormData()
    formData.append("file", file)
    formData.append("chantierId", chantierId.toString())

    return this.request("/documents/upload", {
      method: "POST",
      body: formData,
      headers: {}, // Remove Content-Type to let browser set it for FormData
    })
  }
}

export const apiService = new ApiService()
