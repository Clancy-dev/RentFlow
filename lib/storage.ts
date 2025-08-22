// Utility functions for managing localStorage preferences

export interface UserPreferences {
  theme: "light" | "dark"
  itemsPerPage: number
  sortOrder: "asc" | "desc"
  sortBy: string
  notifications: {
    email: boolean
    push: boolean
    sms: boolean
  }
  privacy: {
    profileVisibility: "public" | "private"
    showActivity: boolean
  }
  regional: {
    language: string
    timezone: string
    currency: string
  }
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "light",
  itemsPerPage: 10,
  sortOrder: "desc",
  sortBy: "createdAt",
  notifications: {
    email: true,
    push: true,
    sms: false,
  },
  privacy: {
    profileVisibility: "private",
    showActivity: true,
  },
  regional: {
    language: "en",
    timezone: "Africa/Kampala",
    currency: "UGX",
  },
}

export function getUserPreferences(): UserPreferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES

  try {
    const stored = localStorage.getItem("rent-flow-preferences")
    if (stored) {
      return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) }
    }
  } catch (error) {
    console.error("Error loading user preferences:", error)
  }

  return DEFAULT_PREFERENCES
}

export function saveUserPreferences(preferences: Partial<UserPreferences>) {
  if (typeof window === "undefined") return

  try {
    const current = getUserPreferences()
    const updated = { ...current, ...preferences }
    localStorage.setItem("rent-flow-preferences", JSON.stringify(updated))
  } catch (error) {
    console.error("Error saving user preferences:", error)
  }
}

export function saveFormData(formId: string, data: any) {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(`rent-flow-form-${formId}`, JSON.stringify(data))
  } catch (error) {
    console.error("Error saving form data:", error)
  }
}

export function getFormData(formId: string) {
  if (typeof window === "undefined") return null

  try {
    const stored = localStorage.getItem(`rent-flow-form-${formId}`)
    return stored ? JSON.parse(stored) : null
  } catch (error) {
    console.error("Error loading form data:", error)
    return null
  }
}

export function clearFormData(formId: string) {
  if (typeof window === "undefined") return

  try {
    localStorage.removeItem(`rent-flow-form-${formId}`)
  } catch (error) {
    console.error("Error clearing form data:", error)
  }
}
