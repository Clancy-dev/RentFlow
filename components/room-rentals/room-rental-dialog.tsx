"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, User, Building2, Bed } from "lucide-react"
import { toast } from "react-hot-toast"
import { useLocalStorage } from "@/hooks/use-local-storage"

interface RoomRentalDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: any) => void
  rental?: any
  onClose: () => void
}

interface RoomRentalForm {
  guestName: string
  guestPhone: string
  guestEmail: string
  propertyName: string
  roomNumber: string
  checkInDate: string
  checkOutDate: string
  dailyRate: number
  paidAmount: number
  notes: string
}

const mockProperties = [
  { name: "Sunrise Apartments", rooms: ["101", "102", "103", "201", "202", "203"] },
  { name: "City Center Studios", rooms: ["205", "206", "207", "301", "302"] },
  { name: "Garden View Houses", rooms: ["12A", "12B", "13A", "13B"] },
]

export function RoomRentalDialog({ open, onOpenChange, onSubmit, rental, onClose }: RoomRentalDialogProps) {
  const [selectedProperty, setSelectedProperty] = useState("")
  const [availableRooms, setAvailableRooms] = useState<string[]>([])
  const [totalAmount, setTotalAmount] = useState(0)
  const [formData, setFormData] = useLocalStorage("roomRentalFormData", {})

  const form = useForm<RoomRentalForm>({
    defaultValues: {
      guestName: "",
      guestPhone: "",
      guestEmail: "",
      propertyName: "",
      roomNumber: "",
      checkInDate: "",
      checkOutDate: "",
      dailyRate: 50000,
      paidAmount: 0,
      notes: "",
    },
  })

  const { watch, setValue, reset } = form
  const watchedValues = watch()

  // Save form data to localStorage
  useEffect(() => {
    if (open && !rental) {
      setFormData(watchedValues)
    }
  }, [watchedValues, open, rental, setFormData])

  // Restore form data from localStorage
  useEffect(() => {
    if (open && !rental && formData) {
      Object.keys(formData).forEach((key) => {
        if (formData[key]) {
          setValue(key as keyof RoomRentalForm, formData[key])
        }
      })
    }
  }, [open, rental, formData, setValue])

  // Load rental data for editing
  useEffect(() => {
    if (rental) {
      reset({
        guestName: rental.guestName || "",
        guestPhone: rental.guestPhone || "",
        guestEmail: rental.guestEmail || "",
        propertyName: rental.propertyName || "",
        roomNumber: rental.roomNumber || "",
        checkInDate: rental.checkInDate || "",
        checkOutDate: rental.checkOutDate || "",
        dailyRate: rental.dailyRate || 50000,
        paidAmount: rental.paidAmount || 0,
        notes: rental.notes || "",
      })
      setSelectedProperty(rental.propertyName || "")
    } else {
      reset({
        guestName: "",
        guestPhone: "",
        guestEmail: "",
        propertyName: "",
        roomNumber: "",
        checkInDate: "",
        checkOutDate: "",
        dailyRate: 50000,
        paidAmount: 0,
        notes: "",
      })
      setSelectedProperty("")
    }
  }, [rental, reset])

  // Update available rooms when property changes
  useEffect(() => {
    const property = mockProperties.find((p) => p.name === selectedProperty)
    setAvailableRooms(property?.rooms || [])
  }, [selectedProperty])

  // Calculate total amount
  useEffect(() => {
    const checkInDate = watchedValues.checkInDate
    const checkOutDate = watchedValues.checkOutDate
    const dailyRate = watchedValues.dailyRate

    if (checkInDate && checkOutDate && dailyRate) {
      const checkIn = new Date(checkInDate)
      const checkOut = new Date(checkOutDate)
      const days = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
      if (days > 0) {
        setTotalAmount(days * dailyRate)
      } else {
        setTotalAmount(0)
      }
    } else {
      setTotalAmount(0)
    }
  }, [watchedValues.checkInDate, watchedValues.checkOutDate, watchedValues.dailyRate])

  const handleSubmit = async (data: RoomRentalForm) => {
    try {
      if (new Date(data.checkOutDate) <= new Date(data.checkInDate)) {
        toast.error("Check-out date must be after check-in date")
        return
      }

      onSubmit(data)
      onClose()
      if (!rental) {
        setFormData({}) // Clear saved form data after successful submission
      }
    } catch (error) {
      toast.error("Failed to save room rental")
    }
  }

  const handleClear = () => {
    reset()
    setSelectedProperty("")
    setFormData({}) // Clear saved form data
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bed className="h-5 w-5" />
            {rental ? "Edit Room Rental" : "Add Room Rental"}
          </DialogTitle>
          <DialogDescription>
            {rental ? "Update room rental information" : "Create a new room rental booking"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Guest Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <User className="h-4 w-4" />
              Guest Information
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="guestName">Guest Name *</Label>
                <Input
                  id="guestName"
                  placeholder="Enter guest name"
                  {...form.register("guestName", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guestPhone">Phone Number *</Label>
                <Input
                  id="guestPhone"
                  placeholder="+256 700 123 456"
                  {...form.register("guestPhone", { required: true })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="guestEmail">Email Address</Label>
              <Input id="guestEmail" type="email" placeholder="guest@email.com" {...form.register("guestEmail")} />
            </div>
          </div>

          {/* Property Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Building2 className="h-4 w-4" />
              Property & Room
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="propertyName">Property *</Label>
                <Select
                  value={selectedProperty}
                  onValueChange={(value) => {
                    setSelectedProperty(value)
                    setValue("propertyName", value)
                    setValue("roomNumber", "") // Reset room selection
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select property" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockProperties.map((property) => (
                      <SelectItem key={property.name} value={property.name}>
                        {property.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="roomNumber">Room Number *</Label>
                <Select
                  value={watchedValues.roomNumber}
                  onValueChange={(value) => setValue("roomNumber", value)}
                  disabled={!selectedProperty}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select room" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRooms.map((room) => (
                      <SelectItem key={room} value={room}>
                        Room {room}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Calendar className="h-4 w-4" />
              Booking Details
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="checkInDate">Check-in Date *</Label>
                <Input id="checkInDate" type="date" {...form.register("checkInDate", { required: true })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="checkOutDate">Check-out Date *</Label>
                <Input id="checkOutDate" type="date" {...form.register("checkOutDate", { required: true })} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dailyRate">Daily Rate (UGX) *</Label>
                <Input
                  id="dailyRate"
                  type="number"
                  placeholder="50000"
                  {...form.register("dailyRate", { required: true, valueAsNumber: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paidAmount">Paid Amount (UGX)</Label>
                <Input
                  id="paidAmount"
                  type="number"
                  placeholder="0"
                  {...form.register("paidAmount", { valueAsNumber: true })}
                />
              </div>
            </div>
            {totalAmount > 0 && (
              <div className="p-3 bg-muted/20 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Total Amount:</span>
                  <span className="text-lg font-bold text-primary">{formatCurrency(totalAmount)}</span>
                </div>
                {watchedValues.paidAmount > 0 && (
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-muted-foreground">Balance:</span>
                    <span className="text-sm font-medium text-orange-600">
                      {formatCurrency(totalAmount - (watchedValues.paidAmount || 0))}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes</Label>
            <Textarea id="notes" placeholder="Any special requests or notes..." rows={3} {...form.register("notes")} />
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4">
            <Button type="button" variant="outline" onClick={handleClear}>
              Clear
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90">
              {rental ? "Update Rental" : "Create Rental"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
