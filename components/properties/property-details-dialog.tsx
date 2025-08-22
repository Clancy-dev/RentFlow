"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, MapPin, Users, Calendar, DollarSign } from "lucide-react"

interface PropertyDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  property: any
}

export function PropertyDetailsDialog({ open, onOpenChange, property }: PropertyDetailsDialogProps) {
  if (!property) return null

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-UG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-6 w-6 text-primary" />
              <DialogTitle className="text-2xl">{property.name}</DialogTitle>
            </div>
            <Badge variant={property.status === "active" ? "default" : "secondary"}>{property.status}</Badge>
          </div>
          <DialogDescription className="flex items-center gap-1 text-base">
            <MapPin className="h-4 w-4" />
            {property.address}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Occupancy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round((property.occupiedUnits / property.units) * 100)}%</div>
                <p className="text-xs text-muted-foreground">
                  {property.occupiedUnits} of {property.units} units occupied
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Monthly Rent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{formatCurrency(property.monthlyRent)}</div>
                <p className="text-xs text-muted-foreground">Per unit</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Added
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatDate(property.createdAt)}</div>
                <p className="text-xs text-muted-foreground">Date added</p>
              </CardContent>
            </Card>
          </div>

          {/* Property Details */}
          <Card>
            <CardHeader>
              <CardTitle>Property Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground">Property Type</h4>
                  <p className="text-base">{property.type}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground">Total Units</h4>
                  <p className="text-base">{property.units}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground">Available Units</h4>
                  <p className="text-base">{property.units - property.occupiedUnits}</p>
                </div>
                <div>
                  <h4 className="font-medium text-sm text-muted-foreground">Monthly Revenue</h4>
                  <p className="text-base text-primary font-semibold">
                    {formatCurrency(property.monthlyRent * property.occupiedUnits)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          {property.description && (
            <Card>
              <CardHeader>
                <CardTitle>Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-32 overflow-y-auto">
                  <p className="text-muted-foreground leading-relaxed">{property.description}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Activity Placeholder */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates for this property</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recent activity to display</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
