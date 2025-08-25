"use client"
import React, { useState } from 'react'
import { AuthDialog } from "@/components/auth/auth-dialog"
import { Building2} from "lucide-react"
import { Button } from '../ui/button'

export default function FrontEndHeader() {
    const [showAuthDialog, setShowAuthDialog] = useState(false)
  return (
    <div>
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground">RentFlow</h1>
          </div>
          <Button onClick={() => setShowAuthDialog(true)} className="bg-primary hover:bg-primary/90">
            Login
          </Button>
        </div>
      </header>

      {/* Auth Dialog */}
      <AuthDialog open={showAuthDialog} onOpenChange={setShowAuthDialog} />

    </div>
  )
}
