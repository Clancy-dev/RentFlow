// Application constants and configuration

export const APP_CONFIG = {
  name: "RentFlow",
  description: "Comprehensive rent management system for property managers",
  version: "1.0.0",
  author: "RentFlow Team",
}

export const CURRENCY = {
  code: "UGX",
  symbol: "UGX",
  name: "Uganda Shillings",
}

export const PAYMENT_METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bank", label: "Bank Transfer" },
  { value: "mobile_money", label: "Mobile Money" },
  { value: "check", label: "Check" },
  { value: "card", label: "Credit/Debit Card" },
] as const

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "condo", label: "Condominium" },
  { value: "townhouse", label: "Townhouse" },
  { value: "commercial", label: "Commercial" },
  { value: "other", label: "Other" },
] as const

export const TENANT_STATUS = [
  { value: "active", label: "Active", color: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400" },
  { value: "inactive", label: "Inactive", color: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400" },
  { value: "overdue", label: "Overdue", color: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400" },
  {
    value: "pending",
    label: "Pending",
    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
  },
] as const

export const PAGINATION_OPTIONS = [5, 10, 15, 20, 30, 50, 100] as const

export const SECURITY_QUESTIONS = [
  "What was the name of your first pet?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What is the name of the city where you were born?",
  "What was your childhood nickname?",
  "What is the name of your favorite teacher?",
  "What was the make of your first car?",
  "What is your favorite book?",
  "What is the name of the street you grew up on?",
  "What is your favorite movie?",
] as const
