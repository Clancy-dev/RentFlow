"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PropertyDialog } from "@/components/properties/property-dialog"
import { PropertyDetailsDialog } from "@/components/properties/property-details-dialog"
import { DeleteConfirmDialog } from "@/components/ui/delete-confirm-dialog"
import { DropdownMenuActions } from "@/components/ui/dropdown-menu-actions"
import { Plus, Search, Building2, MapPin, Users } from "lucide-react"
import { toast } from "react-hot-toast"

interface Property {
  id: string
  name: string
  address: string
  type: string
  units: number
  occupiedUnits: number
  monthlyRent: number
  description: string
  status: "active" | "inactive"
  createdAt: string
}

// Mock data
const mockProperties: Property[] = [
  {
    id: "1",
    name: "Sunrise Apartments",
    address: "123 Kampala Road, Kampala",
    type: "Apartment Complex",
    units: 24,
    occupiedUnits: 20,
    monthlyRent: 800000,
    description:
      "Modern apartment complex with excellent amenities including parking, security, and water supply. Located in the heart of Kampala with easy access to shopping centers and public transport.",
    status: "active",
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Garden View Houses",
    address: "456 Entebbe Road, Wakiso",
    type: "Single Family Homes",
    units: 8,
    occupiedUnits: 6,
    monthlyRent: 1200000,
    description:
      "Beautiful single family homes with gardens and private parking. Perfect for families looking for a quiet neighborhood.",
    status: "active",
    createdAt: "2024-02-10",
  },
  {
    id: "3",
    name: "City Center Studios",
    address: "789 Jinja Road, Kampala",
    type: "Studio Apartments",
    units: 15,
    occupiedUnits: 12,
    monthlyRent: 600000,
    description:
      "Compact studio apartments ideal for young professionals. Located in the business district with modern facilities.",
    status: "active",
    createdAt: "2024-03-05",
  },
]

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("properties")
      return saved ? JSON.parse(saved) : mockProperties
    }
    return mockProperties
  })
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("propertiesSortBy") || "name"
    }
    return "name"
  })
  const [itemsPerPage, setItemsPerPage] = useState(() => {
    if (typeof window !== "undefined") {
      return Number.parseInt(localStorage.getItem("propertiesPerPage") || "10")
    }
    return 10
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [showPropertyDialog, setShowPropertyDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)

  useEffect(() => {
    localStorage.setItem("properties", JSON.stringify(properties))
  }, [properties])

  // Save user preferences
  useEffect(() => {
    localStorage.setItem("propertiesPerPage", itemsPerPage.toString())
    localStorage.setItem("propertiesSortBy", sortBy)
  }, [itemsPerPage, sortBy])

  // Filter and sort properties
  useEffect(() => {
    const filtered = properties.filter(
      (property) =>
        property.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.type.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    // Sort properties
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name)
        case "units":
          return b.units - a.units
        case "occupancy":
          return b.occupiedUnits / b.units - a.occupiedUnits / a.units
        case "rent":
          return b.monthlyRent - a.monthlyRent
        case "date":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        default:
          return 0
      }
    })

    setFilteredProperties(filtered)
    setCurrentPage(1)
  }, [properties, searchTerm, sortBy])

  const totalPages = Math.ceil(filteredProperties.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedProperties = filteredProperties.slice(startIndex, startIndex + itemsPerPage)

  const handleCreateProperty = (propertyData: any) => {
    const newProperty: Property = {
      id: Date.now().toString(),
      ...propertyData,
      occupiedUnits: 0,
      status: "active" as const,
      createdAt: new Date().toISOString().split("T")[0],
    }
    setProperties([...properties, newProperty])
    toast.success("Property created successfully!")
  }

  const handleEditProperty = (propertyData: any) => {
    if (!editingProperty) return

    const updatedProperties = properties.map((p) => (p.id === editingProperty.id ? { ...p, ...propertyData } : p))
    setProperties(updatedProperties)
    setEditingProperty(null)
    toast.success("Property updated successfully!")
  }

  const handleDeleteProperty = () => {
    if (!selectedProperty) return

    setProperties(properties.filter((p) => p.id !== selectedProperty.id))
    setShowDeleteDialog(false)
    setSelectedProperty(null)
    toast.success("Property deleted successfully!")
  }

  const openEditDialog = (property: Property) => {
    setEditingProperty(property)
    setShowPropertyDialog(true)
  }

  const openDetailsDialog = (property: Property) => {
    setSelectedProperty(property)
    setShowDetailsDialog(true)
  }

  const openDeleteDialog = (property: Property) => {
    setSelectedProperty(property)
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Properties</h1>
          <p className="text-muted-foreground">Manage your property portfolio</p>
        </div>
        <Button onClick={() => setShowPropertyDialog(true)} className="bg-primary hover:bg-primary/90">
          <Plus className="h-4 w-4 mr-2" />
          Add Property
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search properties..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name</SelectItem>
            <SelectItem value="units">Units</SelectItem>
            <SelectItem value="occupancy">Occupancy</SelectItem>
            <SelectItem value="rent">Rent</SelectItem>
            <SelectItem value="date">Date Added</SelectItem>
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

      {/* Properties Grid */}
      {paginatedProperties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedProperties.map((property) => (
            <Card key={property.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">{property.name}</CardTitle>
                    <CardDescription className="flex items-center mt-1">
                      <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                      <span className="truncate">{property.address}</span>
                    </CardDescription>
                  </div>
                  <Badge
                    variant={property.status === "active" ? "default" : "secondary"}
                    className="ml-2 flex-shrink-0"
                  >
                    {property.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {truncateText(property.description, 100)}
                  </p>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center min-w-0">
                      <Building2 className="h-4 w-4 mr-1 text-muted-foreground flex-shrink-0" />
                      <span className="truncate">{property.type}</span>
                    </div>
                    <div className="flex items-center flex-shrink-0 ml-2">
                      <Users className="h-4 w-4 mr-1 text-muted-foreground" />
                      <span>
                        {property.occupiedUnits}/{property.units} units
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <p className="text-sm text-muted-foreground">Monthly Rent</p>
                      <p className="font-semibold text-primary truncate">{formatCurrency(property.monthlyRent)}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm text-muted-foreground">Occupancy</p>
                      <p className="font-semibold">{Math.round((property.occupiedUnits / property.units) * 100)}%</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <DropdownMenuActions
                      onView={() => openDetailsDialog(property)}
                      onEdit={() => openEditDialog(property)}
                      onDelete={() => openDeleteDialog(property)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">{searchTerm ? "No properties found" : "No properties yet"}</h3>
            <p className="text-muted-foreground text-center mb-4">
              {searchTerm
                ? `No properties match "${searchTerm}". Try adjusting your search.`
                : "Get started by adding your first property."}
            </p>
            {!searchTerm && (
              <Button onClick={() => setShowPropertyDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Property
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredProperties.length)} of{" "}
            {filteredProperties.length} properties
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
      <PropertyDialog
        open={showPropertyDialog}
        onOpenChange={setShowPropertyDialog}
        onSubmit={editingProperty ? handleEditProperty : handleCreateProperty}
        property={editingProperty}
        onClose={() => {
          setEditingProperty(null)
          setShowPropertyDialog(false)
        }}
      />

      <PropertyDetailsDialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog} property={selectedProperty} />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDeleteProperty}
        title="Delete Property"
        description={`Are you sure you want to delete "${selectedProperty?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
