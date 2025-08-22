"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { TenantDialog } from "@/components/tenants/tenant-dialog"
import { TenantDetailsDialog } from "@/components/tenants/tenant-details-dialog"
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog"
import { DropdownMenuActions } from "@/components/ui/dropdown-menu-actions"
import { Plus, Search, Phone, Mail, MapPin } from "lucide-react"
import { toast } from "react-hot-toast"

interface Tenant {
  id: string
  name: string
  email: string
  phone: string
  propertyName: string
  unitNumber: string
  monthlyRent: number
  leaseStart: string
  leaseEnd: string
  status: "active" | "inactive" | "overdue"
  paymentHistory: PaymentRecord[]
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
  notes: string
  createdAt: string
}

interface PaymentRecord {
  id: string
  date: string
  amount: number
  method: "cash" | "bank" | "mobile_money"
  status: "paid" | "pending" | "overdue"
}

// Mock data
const mockTenants: Tenant[] = [
  {
    id: "1",
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+256 700 123 456",
    propertyName: "Sunrise Apartments",
    unitNumber: "3B",
    monthlyRent: 800000,
    leaseStart: "2024-01-01",
    leaseEnd: "2024-12-31",
    status: "active",
    paymentHistory: [
      { id: "p1", date: "2024-01-01", amount: 800000, method: "bank", status: "paid" },
      { id: "p2", date: "2024-02-01", amount: 800000, method: "mobile_money", status: "paid" },
    ],
    emergencyContact: {
      name: "Jane Doe",
      phone: "+256 700 654 321",
      relationship: "Spouse",
    },
    notes: "Reliable tenant, always pays on time. Prefers mobile money payments.",
    createdAt: "2024-01-01",
  },
  {
    id: "2",
    name: "Sarah Wilson",
    email: "sarah.wilson@email.com",
    phone: "+256 701 234 567",
    propertyName: "Garden View Houses",
    unitNumber: "12A",
    monthlyRent: 1200000,
    leaseStart: "2024-02-15",
    leaseEnd: "2025-02-14",
    status: "active",
    paymentHistory: [{ id: "p3", date: "2024-02-15", amount: 1200000, method: "cash", status: "paid" }],
    emergencyContact: {
      name: "Robert Wilson",
      phone: "+256 702 345 678",
      relationship: "Father",
    },
    notes: "New tenant, works in the city center. Has requested parking space.",
    createdAt: "2024-02-15",
  },
  {
    id: "3",
    name: "Mike Johnson",
    email: "mike.johnson@email.com",
    phone: "+256 703 456 789",
    propertyName: "City Center Studios",
    unitNumber: "7C",
    monthlyRent: 600000,
    leaseStart: "2023-06-01",
    leaseEnd: "2024-05-31",
    status: "overdue",
    paymentHistory: [
      { id: "p4", date: "2024-01-01", amount: 600000, method: "bank", status: "paid" },
      { id: "p5", date: "2024-02-01", amount: 600000, method: "bank", status: "overdue" },
    ],
    emergencyContact: {
      name: "Lisa Johnson",
      phone: "+256 704 567 890",
      relationship: "Sister",
    },
    notes: "Payment is 15 days overdue. Contacted on 2024-02-16.",
    createdAt: "2023-06-01",
  },
]

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>(mockTenants)
  const [filteredTenants, setFilteredTenants] = useState<Tenant[]>(mockTenants)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [sortBy, setSortBy] = useState("name")
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    if (typeof window !== "undefined") {
      return Number.parseInt(localStorage.getItem("tenantsPerPage") || "10")
    }
    return 10
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [showTenantDialog, setShowTenantDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null)

  // Save user preferences
  useEffect(() => {
    localStorage.setItem("tenantsPerPage", itemsPerPage.toString())
  }, [itemsPerPage])

  // Filter and sort tenants
  useEffect(() => {
    const filtered = tenants.filter((tenant) => {
      const matchesSearch =
        tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.phone.includes(searchTerm) ||
        tenant.propertyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.unitNumber.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || tenant.status === statusFilter

      return matchesSearch && matchesStatus
    })

    // Sort tenants
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "property":
          return a.propertyName.localeCompare(b.propertyName)
        case "rent":
          return b.monthlyRent - a.monthlyRent
        case "lease":
          return new Date(a.leaseStart).getTime() - new Date(b.leaseStart).getTime()
        case "status":
          return a.status.localeCompare(b.status)
        default:
          return 0
      }
    })

    setFilteredTenants(filtered)
    setCurrentPage(1)
  }, [tenants, searchTerm, statusFilter, sortBy])

  const totalPages = Math.ceil(filteredTenants.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedTenants = filteredTenants.slice(startIndex, startIndex + itemsPerPage)

  const handleCreateTenant = (tenantData: any) => {
    const newTenant: Tenant = {
      id: Date.now().toString(),
      ...tenantData,
      paymentHistory: [],
      status: "active" as const,
      createdAt: new Date().toISOString().split("T")[0],
    }
    setTenants([...tenants, newTenant])
    toast.success("Tenant created successfully!")
  }

  const handleEditTenant = (tenantData: any) => {
    if (!editingTenant) return

    const updatedTenants = tenants.map((t) => (t.id === editingTenant.id ? { ...t, ...tenantData } : t))
    setTenants(updatedTenants)
    setEditingTenant(null)
    toast.success("Tenant updated successfully!")
  }

  const handleDeleteTenant = () => {
    if (!selectedTenant) return

    setTenants(tenants.filter((t) => t.id !== selectedTenant.id))
    setShowDeleteDialog(false)
    setSelectedTenant(null)
    toast.success("Tenant deleted successfully!")
  }

  const openEditDialog = (tenant: Tenant) => {
    setEditingTenant(tenant)
    setShowTenantDialog(true)
  }

  const openDetailsDialog = (tenant: Tenant) => {
    setSelectedTenant(tenant)
    setShowDetailsDialog(true)
  }

  const openDeleteDialog = (tenant: Tenant) => {
    setSelectedTenant(tenant)
    setShowDeleteDialog(true)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const truncateText = (text: string, maxLength: number) => {
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "default"
      case "overdue":
        return "destructive"
      case "inactive":
        return "secondary"
      default:
        return "default"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tenants</h1>
          <p className="text-muted-foreground">Manage your tenant relationships</p>
        </div>
        <Button onClick={() => setShowTenantDialog(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Tenant
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {tenants.filter((t) => t.status === "active").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {tenants.filter((t) => t.status === "overdue").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {formatCurrency(tenants.filter((t) => t.status === "active").reduce((sum, t) => sum + t.monthlyRent, 0))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tenants..."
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
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Sort by" />
            <span className="absolute left-3 text-sm text-muted-foreground pointer-events-none">Sort by</span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="property">Property</SelectItem>
            <SelectItem value="rent">Rent</SelectItem>
            <SelectItem value="lease">Lease Date</SelectItem>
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

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedTenants.map((tenant) => (
          <Card key={tenant.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-lg">{tenant.name}</CardTitle>
                  <CardDescription className="flex items-center mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    {tenant.propertyName} - Unit {tenant.unitNumber}
                  </CardDescription>
                </div>
                <Badge variant={getStatusColor(tenant.status) as any}>{tenant.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center text-sm">
                    <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="truncate">{tenant.email}</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{tenant.phone}</span>
                  </div>
                </div>

                {tenant.notes && <p className="text-sm text-muted-foreground">{truncateText(tenant.notes, 80)}</p>}

                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Rent</p>
                    <p className="font-semibold text-primary">{formatCurrency(tenant.monthlyRent)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Lease Ends</p>
                    <p className="font-semibold">{new Date(tenant.leaseEnd).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <DropdownMenuActions
                    onView={() => openDetailsDialog(tenant)}
                    onEdit={() => openEditDialog(tenant)}
                    onDelete={() => openDeleteDialog(tenant)}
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
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredTenants.length)} of{" "}
            {filteredTenants.length} tenants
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
      <TenantDialog
        open={showTenantDialog}
        onOpenChange={setShowTenantDialog}
        onSubmit={editingTenant ? handleEditTenant : handleCreateTenant}
        tenant={editingTenant}
        onClose={() => {
          setEditingTenant(null)
          setShowTenantDialog(false)
        }}
      />

      <TenantDetailsDialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog} tenant={selectedTenant} />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeleteTenant}
        title="Delete Tenant"
        description={`Are you sure you want to delete "${selectedTenant?.name}"? This action cannot be undone and will remove all associated payment history.`}
      />
    </div>
  )
}
