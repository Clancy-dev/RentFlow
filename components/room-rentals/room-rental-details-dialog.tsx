"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { User, Phone, Mail, MapPin, Calendar, Clock, DollarSign, FileText } from "lucide-react"

interface RoomRentalDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  rental: any
}

export function RoomRentalDetailsDialog({ open, onOpenChange, rental }: RoomRentalDetailsDialogProps) {
  if (!rental) return null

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "overdue":
        return "destructive"
      case "completed":
        return "secondary"
      case "cancelled":
        return "outline"
      default:
        return "default"
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "default"
      case "partial":
        return "secondary"
      case "unpaid":
        return "destructive"
      default:
        return "default"
    }
  }

  const getDuration = () => {
    const checkIn = new Date(rental.checkInDate)
    const checkOut = new Date(rental.checkOutDate)
    const days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
    return days
  }

  const getDaysRemaining = () => {
    const today = new Date()
    const checkOut = new Date(rental.checkOutDate)
    const diffTime = checkOut.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Room Rental Details
          </DialogTitle>
          <DialogDescription>Complete information about this room rental</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-6">
            {/* Status and Payment Status */}
            <div className="flex flex-wrap gap-2">
              <Badge variant={getStatusColor(rental.status) as any} className="text-sm">
                {rental.status.toUpperCase()}
              </Badge>
              <Badge variant={getPaymentStatusColor(rental.paymentStatus) as any} className="text-sm">
                Payment: {rental.paymentStatus.toUpperCase()}
              </Badge>
            </div>

            {/* Guest Information */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <User className="h-4 w-4" />
                Guest Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Name:</span>
                    <span>{rental.guestName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Phone:</span>
                    <span>{rental.guestPhone}</span>
                  </div>
                  {rental.guestEmail && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">Email:</span>
                      <span className="truncate">{rental.guestEmail}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Property Information */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Property & Room
              </h3>
              <div className="text-sm space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-medium">Property:</span>
                  <span>{rental.propertyName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">Room Number:</span>
                  <span>{rental.roomNumber}</span>
                </div>
              </div>
            </div>

            {/* Booking Details */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Booking Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Check-in:</span>
                    <span>{formatDate(rental.checkInDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Check-out:</span>
                    <span>{formatDate(rental.checkOutDate)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Duration:</span>
                    <span>{getDuration()} days</span>
                  </div>
                  {rental.status === "active" && (
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Days Remaining:</span>
                      <span className={getDaysRemaining() < 0 ? "text-destructive" : "text-green-600"}>
                        {getDaysRemaining() < 0
                          ? `${Math.abs(getDaysRemaining())} days overdue`
                          : `${getDaysRemaining()} days left`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Financial Information */}
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Financial Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Daily Rate:</span>
                    <span className="text-sm">{formatCurrency(rental.dailyRate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Total Amount:</span>
                    <span className="text-sm font-semibold">{formatCurrency(rental.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Paid Amount:</span>
                    <span className="text-sm text-green-600 font-semibold">{formatCurrency(rental.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="text-sm font-medium">Balance:</span>
                    <span
                      className={`text-sm font-semibold ${rental.totalAmount - rental.paidAmount > 0 ? "text-orange-600" : "text-green-600"}`}
                    >
                      {formatCurrency(rental.totalAmount - rental.paidAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            {rental.notes && (
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Additional Notes
                </h3>
                <div className="p-3 bg-muted/20 rounded-lg">
                  <p className="text-sm">{rental.notes}</p>
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="space-y-2 text-xs text-muted-foreground border-t pt-4">
              <div>Created: {formatDate(rental.createdAt)}</div>
              <div>Rental ID: {rental.id}</div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
