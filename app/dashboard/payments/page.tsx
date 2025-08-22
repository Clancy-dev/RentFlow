"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PaymentDialog } from "@/components/payments/payment-dialog"
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog"
import { DropdownMenuActions } from "@/components/ui/dropdown-menu-actions"
import { Plus, Search, CreditCard, Calendar, Download } from "lucide-react"
import { toast } from "react-hot-toast"

interface Payment {
  id: string
  tenantId: string
  tenantName: string
  propertyName: string
  unitNumber: string
  amount: number
  dueDate: string
  paidDate?: string
  paymentMethod?: "cash" | "bank" | "mobile_money"
  status: "paid" | "pending" | "overdue"
  notes?: string
  createdAt: string
}

// Mock data
const mockPayments: Payment[] = [
  {
    id: "1",
    tenantId: "1",
    tenantName: "John Doe",
    propertyName: "Sunrise Apartments",
    unitNumber: "3B",
    amount: 800000,
    dueDate: "2024-01-01",
    paidDate: "2024-01-01",
    paymentMethod: "bank",
    status: "paid",
    notes: "Paid on time via bank transfer",
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    tenantId: "2",
    tenantName: "Sarah Wilson",
    propertyName: "Garden View Houses",
    unitNumber: "12A",
    amount: 1200000,
    dueDate: "2024-02-15",
    paidDate: "2024-02-14",
    paymentMethod: "mobile_money",
    status: "paid",
    notes: "Paid early via mobile money",
    createdAt: "2024-02-14",
  },
  {
    id: "3",
    tenantId: "3",
    tenantName: "Mike Johnson",
    propertyName: "City Center Studios",
    unitNumber: "7C",
    amount: 600000,
    dueDate: "2024-02-01",
    status: "overdue",
    notes: "Payment overdue by 15 days",
    createdAt: "2024-02-01",
  },
  {
    id: "4",
    tenantId: "1",
    tenantName: "John Doe",
    propertyName: "Sunrise Apartments",
    unitNumber: "3B",
    amount: 800000,
    dueDate: "2024-03-01",
    status: "pending",
    createdAt: "2024-03-01",
  },
]

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>(mockPayments)
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>(mockPayments)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [monthFilter, setMonthFilter] = useState("all")
  const [sortBy, setSortBy] = useState("dueDate")
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    if (typeof window !== "undefined") {
      return Number.parseInt(localStorage.getItem("paymentsPerPage") || "10")
    }
    return 10
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [showPaymentDialog, setShowPaymentDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null)

  // Save user preferences
  useEffect(() => {
    localStorage.setItem("paymentsPerPage", itemsPerPage.toString())
  }, [itemsPerPage])

  // Filter and sort payments
  useEffect(() => {
    const filtered = payments.filter((payment) => {
      const matchesSearch =
        payment.tenantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.unitNumber.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || payment.status === statusFilter

      const matchesMonth =
        monthFilter === "all" || new Date(payment.dueDate).getMonth() === Number.parseInt(monthFilter)

      return matchesSearch && matchesStatus && matchesMonth
    })

    // Sort payments
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "dueDate":
          return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime()
        case "tenant":
          return a.tenantName.localeCompare(b.tenantName)
        case "amount":
          return b.amount - a.amount
        case "status":
          return a.status.localeCompare(b.status)
        case "paidDate":
          if (!a.paidDate && !b.paidDate) return 0
          if (!a.paidDate) return 1
          if (!b.paidDate) return -1
          return new Date(b.paidDate).getTime() - new Date(a.paidDate).getTime()
        default:
          return 0
      }
    })

    setFilteredPayments(filtered)
    setCurrentPage(1)
  }, [payments, searchTerm, statusFilter, monthFilter, sortBy])

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedPayments = filteredPayments.slice(startIndex, startIndex + itemsPerPage)

  const handleCreatePayment = (paymentData: any) => {
    const newPayment: Payment = {
      id: Date.now().toString(),
      ...paymentData,
      createdAt: new Date().toISOString().split("T")[0],
    }
    setPayments([...payments, newPayment])
    toast.success("Payment recorded successfully!")
  }

  const handleEditPayment = (paymentData: any) => {
    if (!editingPayment) return

    const updatedPayments = payments.map((p) => (p.id === editingPayment.id ? { ...p, ...paymentData } : p))
    setPayments(updatedPayments)
    setEditingPayment(null)
    toast.success("Payment updated successfully!")
  }

  const handleDeletePayment = () => {
    if (!selectedPayment) return

    setPayments(payments.filter((p) => p.id !== selectedPayment.id))
    setShowDeleteDialog(false)
    setSelectedPayment(null)
    toast.success("Payment deleted successfully!")
  }

  const openEditDialog = (payment: Payment) => {
    setEditingPayment(payment)
    setShowPaymentDialog(true)
  }

  const openDeleteDialog = (payment: Payment) => {
    setSelectedPayment(payment)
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
      case "paid":
        return "default"
      case "overdue":
        return "destructive"
      case "pending":
        return "secondary"
      default:
        return "default"
    }
  }

  const getPaymentMethodIcon = (method?: string) => {
    switch (method) {
      case "cash":
        return "💵"
      case "bank":
        return "🏦"
      case "mobile_money":
        return "📱"
      default:
        return "💳"
    }
  }

  const exportPayments = () => {
    const csvContent = [
      ["Tenant", "Property", "Unit", "Amount", "Due Date", "Paid Date", "Status", "Method", "Notes"].join(","),
      ...filteredPayments.map((payment) =>
        [
          payment.tenantName,
          payment.propertyName,
          payment.unitNumber,
          payment.amount,
          payment.dueDate,
          payment.paidDate || "",
          payment.status,
          payment.paymentMethod || "",
          payment.notes || "",
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `payments-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success("Payments exported successfully!")
  }

  // Calculate stats
  const totalPaid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0)
  const totalOverdue = payments.filter((p) => p.status === "overdue").reduce((sum, p) => sum + p.amount, 0)
  const totalPending = payments.filter((p) => p.status === "pending").reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Rent Tracking</h1>
          <p className="text-muted-foreground">Monitor payments and track rent collection</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportPayments}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={() => setShowPaymentDialog(true)} className="bg-primary hover:bg-primary/90">
            <Plus className="h-4 w-4 mr-2" />
            Record Payment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Collected</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</div>
            <p className="text-xs text-muted-foreground">
              {payments.filter((p) => p.status === "paid").length} payments
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(totalOverdue)}</div>
            <p className="text-xs text-muted-foreground">
              {payments.filter((p) => p.status === "overdue").length} overdue
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(totalPending)}</div>
            <p className="text-xs text-muted-foreground">
              {payments.filter((p) => p.status === "pending").length} pending
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {Math.round((payments.filter((p) => p.status === "paid").length / payments.length) * 100)}%
            </div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search payments..."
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
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
        <Select value={monthFilter} onValueChange={setMonthFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Month" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Months</SelectItem>
            <SelectItem value="0">January</SelectItem>
            <SelectItem value="1">February</SelectItem>
            <SelectItem value="2">March</SelectItem>
            <SelectItem value="3">April</SelectItem>
            <SelectItem value="4">May</SelectItem>
            <SelectItem value="5">June</SelectItem>
            <SelectItem value="6">July</SelectItem>
            <SelectItem value="7">August</SelectItem>
            <SelectItem value="8">September</SelectItem>
            <SelectItem value="9">October</SelectItem>
            <SelectItem value="10">November</SelectItem>
            <SelectItem value="11">December</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dueDate">Due Date</SelectItem>
            <SelectItem value="tenant">Tenant</SelectItem>
            <SelectItem value="amount">Amount</SelectItem>
            <SelectItem value="status">Status</SelectItem>
            <SelectItem value="paidDate">Paid Date</SelectItem>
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

      {/* Payments List */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Records</CardTitle>
          <CardDescription>Track all rent payments and due dates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paginatedPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/20"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="text-2xl">{getPaymentMethodIcon(payment.paymentMethod)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{payment.tenantName}</h3>
                      <Badge variant={getStatusColor(payment.status) as any}>{payment.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {payment.propertyName} - Unit {payment.unitNumber}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Due: {formatDate(payment.dueDate)}</span>
                      </div>
                      {payment.paidDate && (
                        <div className="flex items-center gap-1">
                          <CreditCard className="h-4 w-4 text-muted-foreground" />
                          <span>Paid: {formatDate(payment.paidDate)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold text-lg">{formatCurrency(payment.amount)}</p>
                    {payment.paymentMethod && (
                      <p className="text-xs text-muted-foreground capitalize">
                        {payment.paymentMethod.replace("_", " ")}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <DropdownMenuActions
                      onEdit={() => openEditDialog(payment)}
                      onDelete={() => openDeleteDialog(payment)}
                      editLabel="Edit Payment"
                      deleteLabel="Delete Payment"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredPayments.length)} of{" "}
            {filteredPayments.length} payments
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
      <PaymentDialog
        open={showPaymentDialog}
        onOpenChange={setShowPaymentDialog}
        onSubmit={editingPayment ? handleEditPayment : handleCreatePayment}
        payment={editingPayment}
        onClose={() => {
          setEditingPayment(null)
          setShowPaymentDialog(false)
        }}
      />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeletePayment}
        title="Delete Payment"
        description={`Are you sure you want to delete this payment record for "${selectedPayment?.tenantName}"? This action cannot be undone.`}
      />
    </div>
  )
}
