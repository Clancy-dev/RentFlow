"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users } from "lucide-react"

interface TenantFormData {
  name: string
  email: string
  phone: string
  propertyName: string
  unitNumber: string
  monthlyRent: number
  leaseStart: string
  leaseEnd: string
  emergencyContact: {
    name: string
    phone: string
    relationship: string
  }
  notes: string
}

interface TenantDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: TenantFormData) => void
  tenant?: any
  onClose: () => void
}

const relationships = ["Spouse", "Parent", "Sibling", "Child", "Friend", "Colleague", "Other"]

// Mock properties for selection
const mockProperties = [
  { name: "Sunrise Apartments", units: ["1A", "1B", "2A", "2B", "3A", "3B"] },
  { name: "Garden View Houses", units: ["10A", "11A", "12A", "13A", "14A", "15A"] },
  { name: "City Center Studios", units: ["1F", "2F", "3F", "4F", "5F", "6F", "7F"] },
]

export function TenantDialog({ open, onOpenChange, onSubmit, tenant, onClose }: TenantDialogProps) {
  const form = useForm<TenantFormData>({
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      propertyName: "",
      unitNumber: "",
      monthlyRent: 0,
      leaseStart: "",
      leaseEnd: "",
      emergencyContact: {
        name: "",
        phone: "",
        relationship: "",
      },
      notes: "",
    },
  })

  const { watch, reset, setValue } = form

  // Watch form changes for persistence
  const watchedValues = watch()

  // Save form data to localStorage
  useEffect(() => {
    if (open) {
      const savedData = localStorage.getItem("tenantFormData")
      if (savedData && !tenant) {
        const parsedData = JSON.parse(savedData)
        Object.keys(parsedData).forEach((key) => {
          if (key === "emergencyContact") {
            Object.keys(parsedData[key]).forEach((subKey) => {
              setValue(`emergencyContact.${subKey}` as any, parsedData[key][subKey])
            })
          } else {
            setValue(key as keyof TenantFormData, parsedData[key])
          }
        })
      }
    }
  }, [open, tenant, setValue])

  // Save to localStorage on form changes
  useEffect(() => {
    if (open && !tenant) {
      localStorage.setItem("tenantFormData", JSON.stringify(watchedValues))
    }
  }, [watchedValues, open, tenant])

  // Load tenant data for editing
  useEffect(() => {
    if (tenant) {
      reset({
        name: tenant.name,
        email: tenant.email,
        phone: tenant.phone,
        propertyName: tenant.propertyName,
        unitNumber: tenant.unitNumber,
        monthlyRent: tenant.monthlyRent,
        leaseStart: tenant.leaseStart,
        leaseEnd: tenant.leaseEnd,
        emergencyContact: tenant.emergencyContact,
        notes: tenant.notes,
      })
    }
  }, [tenant, reset])

  const handleSubmit = (data: TenantFormData) => {
    onSubmit(data)
    reset()
    localStorage.removeItem("tenantFormData")
    onClose()
  }

  const handleClear = () => {
    reset()
    localStorage.removeItem("tenantFormData")
  }

  const handleClose = () => {
    if (!tenant) {
      // Save current form state before closing
      localStorage.setItem("tenantFormData", JSON.stringify(watchedValues))
    }
    onClose()
  }

  const selectedProperty = mockProperties.find((p) => p.name === watchedValues.propertyName)

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open) handleClose()
        onOpenChange(open)
      }}
    >
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            <DialogTitle>{tenant ? "Edit Tenant" : "Add New Tenant"}</DialogTitle>
          </div>
          <DialogDescription>
            {tenant ? "Update tenant information" : "Add a new tenant to your property"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  placeholder="Enter tenant's full name"
                  {...form.register("name", { required: "Full name is required" })}
                />
                {form.formState.errors.name && (
                  <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  {...form.register("email", { required: "Email is required" })}
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  placeholder="+256 700 123 456"
                  {...form.register("phone", { required: "Phone number is required" })}
                />
                {form.formState.errors.phone && (
                  <p className="text-sm text-destructive">{form.formState.errors.phone.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Property Assignment */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Property Assignment</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="propertyName">Property *</Label>
                <Select onValueChange={(value) => setValue("propertyName", value)} value={watchedValues.propertyName}>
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
                {form.formState.errors.propertyName && (
                  <p className="text-sm text-destructive">{form.formState.errors.propertyName.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="unitNumber">Unit Number *</Label>
                <Select
                  onValueChange={(value) => setValue("unitNumber", value)}
                  value={watchedValues.unitNumber}
                  disabled={!selectedProperty}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedProperty?.units.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        Unit {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.unitNumber && (
                  <p className="text-sm text-destructive">{form.formState.errors.unitNumber.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="monthlyRent">Monthly Rent (UGX) *</Label>
                <Input
                  id="monthlyRent"
                  type="number"
                  min="0"
                  placeholder="Enter monthly rent"
                  {...form.register("monthlyRent", {
                    required: "Monthly rent is required",
                    min: { value: 0, message: "Rent cannot be negative" },
                  })}
                />
                {form.formState.errors.monthlyRent && (
                  <p className="text-sm text-destructive">{form.formState.errors.monthlyRent.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Lease Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Lease Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="leaseStart">Lease Start Date *</Label>
                <Input
                  id="leaseStart"
                  type="date"
                  {...form.register("leaseStart", { required: "Lease start date is required" })}
                />
                {form.formState.errors.leaseStart && (
                  <p className="text-sm text-destructive">{form.formState.errors.leaseStart.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="leaseEnd">Lease End Date *</Label>
                <Input
                  id="leaseEnd"
                  type="date"
                  {...form.register("leaseEnd", { required: "Lease end date is required" })}
                />
                {form.formState.errors.leaseEnd && (
                  <p className="text-sm text-destructive">{form.formState.errors.leaseEnd.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Emergency Contact</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergencyName">Contact Name</Label>
                <Input
                  id="emergencyName"
                  placeholder="Enter contact name"
                  {...form.register("emergencyContact.name")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="emergencyPhone">Contact Phone</Label>
                <Input
                  id="emergencyPhone"
                  placeholder="+256 700 123 456"
                  {...form.register("emergencyContact.phone")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="relationship">Relationship</Label>
                <Select
                  onValueChange={(value) => setValue("emergencyContact.relationship", value)}
                  value={watchedValues.emergencyContact.relationship}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select relationship" />
                  </SelectTrigger>
                  <SelectContent>
                    {relationships.map((relationship) => (
                      <SelectItem key={relationship} value={relationship}>
                        {relationship}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Enter any additional notes about the tenant..."
              rows={3}
              {...form.register("notes")}
            />
          </div>

          <div className="flex justify-between pt-4">
            <Button type="button" variant="outline" onClick={handleClear}>
              Clear
            </Button>
            <div className="space-x-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90">
                {tenant ? "Update Tenant" : "Create Tenant"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
