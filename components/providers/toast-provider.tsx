"use client"

import { Toaster } from "react-hot-toast"

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "hsl(var(--card))",
          color: "hsl(var(--card-foreground))",
          border: "1px solid hsl(var(--border))",
        },
        success: {
          style: {
            background: "hsl(142 76% 36%)",
            color: "white",
            border: "1px solid hsl(142 76% 36%)",
          },
          iconTheme: {
            primary: "white",
            secondary: "hsl(142 76% 36%)",
          },
        },
        error: {
          style: {
            background: "hsl(0 84% 60%)",
            color: "white",
            border: "1px solid hsl(0 84% 60%)",
          },
          iconTheme: {
            primary: "white",
            secondary: "hsl(0 84% 60%)",
          },
        },
      }}
    />
  )
}
