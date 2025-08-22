"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2 } from "lucide-react"

interface PropertyFormData {
  name: string
  address: string
  type: string
  units: number
  monthlyRent: number
  description: string
}

interface PropertyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: PropertyFormData) => void
  property?: any
  onClose: () => void
}

const propertyTypes = [
  "Apartment Complex",
  "Single Family Homes",
  "Studio Apartments",
  "Townhouses",
  "Commercial Building",
  "Mixed Use",
  "Other",
]

export function PropertyDialog({ open, onOpenChange, onSubmit, property, onClose }: PropertyDialogProps) {
  const form = useForm<PropertyFormData>({
    defaultValues: {
      name: "",
      address: "",
      type: "",
      units: 1,
      monthlyRent: 0,
      description: "",
    },
  })

  const { watch, reset, setValue } = form

  // Watch form changes for persistence
  const watchedValues = watch()

  // Save form data to localStorage
  useEffect(() => {
    if (open) {
      const savedData = localStorage.getItem("propertyFormData")
      if (savedData && !property) {
        const parsedData = JSON.parse(savedData)
        Object.keys(parsedData).forEach((key) => {
          setValue(key as keyof PropertyFormData, parsedData[key])
        })
      }
    }
  }, [open, property, setValue])

  // Save to localStorage on form changes
  useEffect(() => {
    if (open && !property) {
      localStorage.setItem("propertyFormData", JSON.stringify(watchedValues))
    }
  }, [watchedValues, open, property])

  // Load property data for editing
  useEffect(() => {
    if (property) {
      reset({
        name: property.name,
        address: property.address,
        type: property.type,
        units: property.units,
        monthlyRent: property.monthlyRent,
        description: property.description,
      })
    }
  }, [property, reset])

  const handleSubmit = (data: PropertyFormData) => {
    onSubmit(data)
    reset()
    localStorage.removeItem("propertyFormData")
    onClose()
  }

  const handleClear = () => {
    reset()
    localStorage.removeItem("propertyFormData")
  }

  const handleClose = () => {
    if (!property) {
      // Save current form state before closing
      localStorage.setItem("propertyFormData", JSON.stringify(watchedValues))
    }
    onClose()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open) handleClose()
        onOpenChange(open)
      }}
    >
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            <DialogTitle>{property ? "Edit Property" : "Add New Property"}</DialogTitle>
          </div>
          <DialogDescription>
            {property ? "Update property information" : "Create a new property in your portfolio"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Property Name *</Label>
              <Input
                id="name"
                placeholder="Enter property name"
                {...form.register("name", { required: "Property name is required" })}
              />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Property Type *</Label>
              <Select onValueChange={(value) => setValue("type", value)} value={watchedValues.type}>
                <SelectTrigger>
                  <SelectValue placeholder="Select property type" />
                </SelectTrigger>
                <SelectContent>
                  {propertyTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.type && (
                <p className="text-sm text-destructive">{form.formState.errors.type.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              placeholder="Enter full address"
              {...form.register("address", { required: "Address is required" })}
            />
            {form.formState.errors.address && (
              <p className="text-sm text-destructive">{form.formState.errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="units">Number of Units *</Label>
              <Input
                id="units"
                type="number"
                min="1"
                placeholder="Enter number of units"
                {...form.register("units", {
                  required: "Number of units is required",
                  min: { value: 1, message: "Must have at least 1 unit" },
                })}
              />
              {form.formState.errors.units && (
                <p className="text-sm text-destructive">{form.formState.errors.units.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="monthlyRent">Monthly Rent (UGX) *</Label>
              <Input
                id="monthlyRent"
                type="number"
                min="0"
                placeholder="Enter monthly rent amount"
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

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Enter property description, amenities, and other details..."
              rows={4}
              {...form.register("description")}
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
                {property ? "Update Property" : "Create Property"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
