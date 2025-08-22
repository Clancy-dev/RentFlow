"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Clock, User, Phone, Mail, MapPin, Calendar } from "lucide-react"
import { toast } from "react-hot-toast"

interface OverdueRental {
  id: string
  guestName: string
  guestPhone: string
  guestEmail: string
  propertyName: string
  roomNumber: string
  checkOutDate: string
  totalAmount: number
  paidAmount: number
  daysOverdue: number
}

// Mock overdue rentals
const mockOverdueRentals: OverdueRental[] = [
  {
    id: "3",
    guestName: "Carol Davis",
    guestPhone: "+256 702 555 666",
    guestEmail: "carol.davis@email.com",
    propertyName: "Garden View Houses",
    roomNumber: "12B",
    checkOutDate: "2024-03-05",
    totalAmount: 840000,
    paidAmount: 0,
    daysOverdue: 10,
  },
  {
    id: "4",
    guestName: "David Wilson",
    guestPhone: "+256 703 777 888",
    guestEmail: "david.wilson@email.com",
    propertyName: "Sunrise Apartments",
    roomNumber: "102",
    checkOutDate: "2024-03-08",
    totalAmount: 350000,
    paidAmount: 100000,
    daysOverdue: 7,
  },
]

export default function OverdueRentalsPage() {
  const [overdueRentals, setOverdueRentals] = useState<OverdueRental[]>(mockOverdueRentals)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-UG")
  }

  const handleContactGuest = (rental: OverdueRental) => {
    // TODO: Implement contact functionality
    toast.success(`Contacting ${rental.guestName}...`)
  }

  const handleMarkPaid = (rentalId: string) => {
    setOverdueRentals(overdueRentals.filter((r) => r.id !== rentalId))
    toast.success("Rental marked as paid!")
  }

  const totalOverdueAmount = overdueRentals.reduce((sum, rental) => sum + (rental.totalAmount - rental.paidAmount), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <AlertTriangle className="h-8 w-8 text-destructive" />
        <div>
          <h1 className="text-3xl font-bold text-foreground">Overdue Room Rentals</h1>
          <p className="text-muted-foreground">Rentals that require immediate attention</p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueRentals.length}</div>
            <p className="text-xs text-muted-foreground">Active overdue rentals</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(totalOverdueAmount)}</div>
            <p className="text-xs text-muted-foreground">Total amount due</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Days Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {overdueRentals.length > 0
                ? Math.round(overdueRentals.reduce((sum, r) => sum + r.daysOverdue, 0) / overdueRentals.length)
                : 0}
            </div>
            <p className="text-xs text-muted-foreground">Days past due date</p>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Rentals List */}
      {overdueRentals.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Clock className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Overdue Rentals</h3>
            <p className="text-muted-foreground text-center">All room rentals are up to date!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {overdueRentals.map((rental) => (
            <Card key={rental.id} className="border-destructive/20">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {rental.guestName}
                    </CardTitle>
                    <CardDescription className="flex items-center mt-1">
                      <MapPin className="h-4 w-4 mr-1" />
                      {rental.propertyName} - Room {rental.roomNumber}
                    </CardDescription>
                  </div>
                  <Badge variant="destructive" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {rental.daysOverdue} days overdue
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Contact Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <span>{rental.guestPhone}</span>
                      </div>
                      {rental.guestEmail && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="truncate">{rental.guestEmail}</span>
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Due: {formatDate(rental.checkOutDate)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Information */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-3 bg-muted/20 rounded-lg">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Amount</p>
                      <p className="font-semibold">{formatCurrency(rental.totalAmount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Paid Amount</p>
                      <p className="font-semibold text-green-600">{formatCurrency(rental.paidAmount)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Outstanding</p>
                      <p className="font-semibold text-destructive">
                        {formatCurrency(rental.totalAmount - rental.paidAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleContactGuest(rental)}
                      className="flex items-center gap-2"
                    >
                      <Phone className="h-4 w-4" />
                      Contact Guest
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkPaid(rental.id)}
                      className="flex items-center gap-2"
                    >
                      Mark as Paid
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
