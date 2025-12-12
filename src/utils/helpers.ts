// Fonctions utilitaires
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("fr-FR")
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString("fr-FR")
}

export function formatTime(time: number): string {
  const minutes = Math.floor(time / 60000)
  const seconds = Math.floor((time % 60000) / 1000)
  const milliseconds = Math.floor((time % 1000) / 10)
  return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}.${milliseconds.toString().padStart(2, "0")}`
}

export function calculateProgress(etapes: any[]): number {
  if (etapes.length === 0) return 0
  const completedSteps = etapes.filter((etape) => etape.statut === "terminee").length
  return Math.round((completedSteps / etapes.length) * 100)
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    "En cours": "blue",
    Terminé: "green",
    "En retard": "red",
    "En préparation": "yellow",
    Suspendu: "gray",
    fonctionnel: "green",
    "a-reparer": "red",
    "en-maintenance": "yellow",
    "hors-service": "gray",
  }
  return colors[status] || "gray"
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    basse: "green",
    moyenne: "yellow",
    haute: "orange",
    critique: "red",
  }
  return colors[priority] || "gray"
}

export function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePassword(password: string): boolean {
  return password.length >= 6
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes"
  const k = 1024
  const sizes = ["Bytes", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
}
