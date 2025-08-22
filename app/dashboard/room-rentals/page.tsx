"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RoomRentalDialog } from "@/components/room-rentals/room-rental-dialog"
import { RoomRentalDetailsDialog } from "@/components/room-rentals/room-rental-details-dialog"
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog"
import { DropdownMenuActions } from "@/components/ui/dropdown-menu-actions"
import { Plus, Search, Calendar, Clock, User, MapPin } from "lucide-react"
import { toast } from "react-hot-toast"

interface RoomRental {
  id: string
  guestName: string
  guestPhone: string
  guestEmail: string
  propertyName: string
  roomNumber: string
  checkInDate: string
  checkOutDate: string
  dailyRate: number
  totalAmount: number
  paidAmount: number
  status: "active" | "overdue" | "completed" | "cancelled"
  paymentStatus: "paid" | "partial" | "unpaid"
  notes?: string
  createdAt: string
}

// Mock data
const mockRoomRentals: RoomRental[] = [
  {
    id: "1",
    guestName: "Alice Johnson",
    guestPhone: "+256 700 111 222",
    guestEmail: "alice.johnson@email.com",
    propertyName: "Sunrise Apartments",
    roomNumber: "101",
    checkInDate: "2024-03-01",
    checkOutDate: "2024-03-15",
    dailyRate: 50000,
    totalAmount: 700000,
    paidAmount: 700000,
    status: "completed",
    paymentStatus: "paid",
    notes: "Business traveler, extended stay",
    createdAt: "2024-02-28",
  },
  {
    id: "2",
    guestName: "Bob Smith",
    guestPhone: "+256 701 333 444",
    guestEmail: "bob.smith@email.com",
    propertyName: "City Center Studios",
    roomNumber: "205",
    checkInDate: "2024-03-10",
    checkOutDate: "2024-03-20",
    dailyRate: 40000,
    totalAmount: 400000,
    paidAmount: 200000,
    status: "active",
    paymentStatus: "partial",
    notes: "Tourist, requested late checkout",
    createdAt: "2024-03-09",
  },
  {
    id: "3",
    guestName: "Carol Davis",
    guestPhone: "+256 702 555 666",
    guestEmail: "carol.davis@email.com",
    propertyName: "Garden View Houses",
    roomNumber: "12B",
    checkInDate: "2024-02-20",
    checkOutDate: "2024-03-05",
    dailyRate: 60000,
    totalAmount: 840000,
    paidAmount: 0,
    status: "overdue",
    paymentStatus: "unpaid",
    notes: "Payment overdue by 10 days",
    createdAt: "2024-02-19",
  },
]

export default function RoomRentalsPage() {
  const [roomRentals, setRoomRentals] = useState<RoomRental[]>(mockRoomRentals)
  const [filteredRentals, setFilteredRentals] = useState<RoomRental[]>(mockRoomRentals)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortBy, setSortBy] = useState("checkInDate")
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    if (typeof window !== "undefined") {
      return Number.parseInt(localStorage.getItem("roomRentalsPerPage") || "10")
    }
    return 10
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [showRentalDialog, setShowRentalDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedRental, setSelectedRental] = useState<RoomRental | null>(null)
  const [editingRental, setEditingRental] = useState<RoomRental | null>(null)

  // Save user preferences
  useEffect(() => {
    localStorage.setItem("roomRentalsPerPage", itemsPerPage.toString())
  }, [itemsPerPage])

  // Check for overdue rentals
  useEffect(() => {
    const checkOverdueRentals = () => {
      const today = new Date()
      const updatedRentals = roomRentals.map((rental) => {
        const checkOutDate = new Date(rental.checkOutDate)
        if (rental.status === "active" && today > checkOutDate && rental.paymentStatus !== "paid") {
          return { ...rental, status: "overdue" as const }
        }
        return rental
      })
      setRoomRentals(updatedRentals)
    }

    checkOverdueRentals()
    const interval = setInterval(checkOverdueRentals, 60000) // Check every minute
    return () => clearInterval(interval)
  }, [roomRentals])

  // Filter and sort rentals
  useEffect(() => {
    const filtered = roomRentals.filter((rental) => {
      const matchesSearch =
        rental.guestName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rental.guestEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rental.guestPhone.includes(searchTerm) ||
        rental.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rental.roomNumber.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || rental.status === statusFilter

      return matchesSearch && matchesStatus
    })

    // Sort rentals
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "checkInDate":
          return new Date(b.checkInDate).getTime() - new Date(a.checkInDate).getTime()
        case "checkOutDate":
          return new Date(b.checkOutDate).getTime() - new Date(a.checkOutDate).getTime()
        case "guestName":
          return a.guestName.localeCompare(b.guestName)
        case "property":
          return a.propertyName.localeCompare(b.propertyName)
        case "amount":
          return b.totalAmount - a.totalAmount
        case "status":
          return a.status.localeCompare(b.status)
        default:
          return 0
      }
    })

    setFilteredRentals(filtered)
    setCurrentPage(1)
  }, [roomRentals, searchTerm, statusFilter, sortBy])

  const totalPages = Math.ceil(filteredRentals.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedRentals = filteredRentals.slice(startIndex, startIndex + itemsPerPage)

  const handleCreateRental = (rentalData: any) => {
    const checkInDate = new Date(rentalData.checkInDate)
    const checkOutDate = new Date(rentalData.checkOutDate)
    const days = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    const totalAmount = days * rentalData.dailyRate

    const newRental: RoomRental = {
      id: Date.now().toString(),
      ...rentalData,
      totalAmount,
      paidAmount: rentalData.paidAmount || 0,
      status: "active" as const,
      paymentStatus: rentalData.paidAmount >= totalAmount ? "paid" : rentalData.paidAmount > 0 ? "partial" : "unpaid",
      createdAt: new Date().toISOString().split("T")[0],
    }
    setRoomRentals([...roomRentals, newRental])
    toast.success("Room rental created successfully!")
  }

  const handleEditRental = (rentalData: any) => {
    if (!editingRental) return

    const checkInDate = new Date(rentalData.checkInDate)
    const checkOutDate = new Date(rentalData.checkOutDate)
    const days = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    const totalAmount = days * rentalData.dailyRate

    const updatedRentals = roomRentals.map((r) =>
      r.id === editingRental.id
        ? {
            ...r,
            ...rentalData,
            totalAmount,
            paymentStatus:
              rentalData.paidAmount >= totalAmount ? "paid" : rentalData.paidAmount > 0 ? "partial" : "unpaid",
          }
        : r,
    )
    setRoomRentals(updatedRentals)
    setEditingRental(null)
    toast.success("Room rental updated successfully!")
  }

  const handleDeleteRental = () => {
    if (!selectedRental) return

    setRoomRentals(roomRentals.filter((r) => r.id !== selectedRental.id))
    setShowDeleteDialog(false)
    setSelectedRental(null)
    toast.success("Room rental deleted successfully!")
  }

  const openEditDialog = (rental: RoomRental) => {
    setEditingRental(rental)
    setShowRentalDialog(true)
  }

  const openDetailsDialog = (rental: RoomRental) => {
    setSelectedRental(rental)
    setShowDetailsDialog(true)
  }

  const openDeleteDialog = (rental: RoomRental) => {
    setSelectedRental(rental)
    setShowDeleteDialog(true)
  }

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

  const getDaysRemaining = (checkOutDate: string) => {
    const today = new Date()
    const checkout = new Date(checkOutDate)
    const diffTime = checkout.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  // Calculate stats
  const activeRentals = roomRentals.filter((r) => r.status === "active").length
  const overdueRentals = roomRentals.filter((r) => r.status === "overdue").length
  const totalRevenue = roomRentals.reduce((sum, r) => sum + r.paidAmount, 0)
  const pendingAmount = roomRentals.reduce((sum, r) => sum + (r.totalAmount - r.paidAmount), 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Room Rentals</h1>
          <p className="text-muted-foreground">Manage short-term room rentals and bookings</p>
        </div>
        <Button onClick={() => setShowRentalDialog(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Room Rental
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Rentals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{activeRentals}</div>
            <p className="text-xs text-muted-foreground">Currently occupied</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overdue Rentals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueRentals}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">Collected amount</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(pendingAmount)}</div>
            <p className="text-xs text-muted-foreground">Outstanding payments</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search room rentals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48">
            <div className="flex items-center justify-between w-full">
              <span className="text-sm text-muted-foreground">Sort by</span>
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="checkInDate">Check-in Date</SelectItem>
            <SelectItem value="checkOutDate">Check-out Date</SelectItem>
            <SelectItem value="guestName">Guest Name</SelectItem>
            <SelectItem value="property">Property</SelectItem>
            <SelectItem value="amount">Amount</SelectItem>
            <SelectItem value="status">Status</SelectItem>
          </SelectContent>
        </Select>
        <Select value={itemsPerPage.toString()} onValueChange={(value) => setItemsPerPage(Number.parseInt(value))}>
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="5">5</SelectItem>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="15">15</SelectItem>
            <SelectItem value="20">20</SelectItem>
            <SelectItem value="30">30</SelectItem>
            <SelectItem value="50">50</SelectItem>
            <SelectItem value="100">100</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Room Rentals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedRentals.map((rental) => (
          <Card key={rental.id} className="hover:shadow-lg transition-shadow">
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
                <div className="flex flex-col gap-1">
                  <Badge variant={getStatusColor(rental.status) as any}>{rental.status}</Badge>
                  <Badge variant={getPaymentStatusColor(rental.paymentStatus) as any} className="text-xs">
                    {rental.paymentStatus}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1 text-muted-foreground" />
                    <span>Check-in: {formatDate(rental.checkInDate)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1 text-muted-foreground" />
                    <span>Check-out: {formatDate(rental.checkOutDate)}</span>
                  </div>
                  {rental.status === "active" && (
                    <span className="text-xs text-muted-foreground">
                      {getDaysRemaining(rental.checkOutDate)} days left
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Daily Rate</p>
                    <p className="font-semibold text-primary">{formatCurrency(rental.dailyRate)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="font-semibold">{formatCurrency(rental.totalAmount)}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Paid Amount</p>
                    <p className="font-semibold text-green-600">{formatCurrency(rental.paidAmount)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Balance</p>
                    <p className="font-semibold text-orange-600">
                      {formatCurrency(rental.totalAmount - rental.paidAmount)}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <DropdownMenuActions
                    onView={() => openDetailsDialog(rental)}
                    onEdit={() => openEditDialog(rental)}
                    onDelete={() => openDeleteDialog(rental)}
                    viewLabel="View Details"
                    editLabel="Edit Rental"
                    deleteLabel="Delete Rental"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredRentals.length)} of{" "}
            {filteredRentals.length} room rentals
          </p>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="flex items-center px-3 text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Dialogs */}
      <RoomRentalDialog
        open={showRentalDialog}
        onOpenChange={setShowRentalDialog}
        onSubmit={editingRental ? handleEditRental : handleCreateRental}
        rental={editingRental}
        onClose={() => {
          setEditingRental(null)
          setShowRentalDialog(false)
        }}
      />

      <RoomRentalDetailsDialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog} rental={selectedRental} />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeleteRental}
        title="Delete Room Rental"
        description={`Are you sure you want to delete the room rental for "${selectedRental?.guestName}"? This action cannot be undone.`}
      />
    </div>
  )
}
