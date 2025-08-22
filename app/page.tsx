"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, CreditCard, TrendingUp, Shield, Clock } from "lucide-react"
import { AuthDialog } from "@/components/auth/auth-dialog"

export default function WelcomePage() {
  const [showAuthDialog, setShowAuthDialog] = useState(false)

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      {/* Header */}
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

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-5xl font-bold text-foreground mb-6">
            Streamline Your <span className="text-primary">Rent Management</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            Manage properties, track tenants, and monitor payments all in one powerful platform. Built for property
            managers who demand efficiency and reliability.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setShowAuthDialog(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3"
            >
              Get Started Today
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 px-8 py-3 bg-transparent"
            >
              Watch Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground mb-4">Everything You Need</h3>
          <p className="text-muted-foreground text-lg">Comprehensive tools for modern property management</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <Building2 className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Property Management</CardTitle>
              <CardDescription>
                Organize and manage multiple properties with detailed unit tracking and comprehensive property profiles.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <Users className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Tenant Tracking</CardTitle>
              <CardDescription>
                Keep detailed tenant records, contact information, and rental history all in one centralized location.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <CreditCard className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Payment Processing</CardTitle>
              <CardDescription>
                Track rent payments, due dates, and generate comprehensive financial reports with ease.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <TrendingUp className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Analytics & Reports</CardTitle>
              <CardDescription>
                Get insights into your rental business with detailed analytics and customizable reporting tools.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <Shield className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Secure & Reliable</CardTitle>
              <CardDescription>
                Your data is protected with enterprise-grade security and automatic backups for peace of mind.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-border hover:shadow-lg transition-shadow">
            <CardHeader>
              <Clock className="h-12 w-12 text-primary mb-4" />
              <CardTitle>Real-time Updates</CardTitle>
              <CardDescription>
                Stay informed with instant notifications for payments, due dates, and important tenant communications.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary/5 py-16">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-3xl font-bold text-foreground mb-4">Ready to Transform Your Business?</h3>
          <p className="text-muted-foreground text-lg mb-8">
            Join thousands of property managers who trust RentFlow for their rental management needs.
          </p>
          <Button
            size="lg"
            onClick={() => setShowAuthDialog(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3"
          >
            Start Your Free Trial
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2024 RentFlow. All rights reserved. Built for property management excellence.</p>
        </div>
      </footer>

      {/* Auth Dialog */}
      <AuthDialog open={showAuthDialog} onOpenChange={setShowAuthDialog} />
    </div>
  )
}
