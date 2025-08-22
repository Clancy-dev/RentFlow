"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { CreditCard } from "lucide-react"

interface PaymentFormData {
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
}

interface PaymentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: PaymentFormData) => void
  payment?: any
  onClose: () => void
}

const paymentMethods = [
  { value: "cash", label: "Cash" },
  { value: "bank", label: "Bank Transfer" },
  { value: "mobile_money", label: "Mobile Money" },
]

const paymentStatuses = [
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "overdue", label: "Overdue" },
]

// Mock tenants for selection
const mockTenants = [
  { id: "1", name: "John Doe", property: "Sunrise Apartments", unit: "3B", rent: 800000 },
  { id: "2", name: "Sarah Wilson", property: "Garden View Houses", unit: "12A", rent: 1200000 },
  { id: "3", name: "Mike Johnson", property: "City Center Studios", unit: "7C", rent: 600000 },
]

export function PaymentDialog({ open, onOpenChange, onSubmit, payment, onClose }: PaymentDialogProps) {
  const form = useForm<PaymentFormData>({
    defaultValues: {
      tenantId: "",
      tenantName: "",
      propertyName: "",
      unitNumber: "",
      amount: 0,
      dueDate: "",
      paidDate: "",
      paymentMethod: undefined,
      status: "pending",
      notes: "",
    },
  })

  const { watch, reset, setValue } = form

  // Watch form changes for persistence
  const watchedValues = watch()

  // Save form data to localStorage
  useEffect(() => {
    if (open) {
      const savedData = localStorage.getItem("paymentFormData")
      if (savedData && !payment) {
        const parsedData = JSON.parse(savedData)
        Object.keys(parsedData).forEach((key) => {
          setValue(key as keyof PaymentFormData, parsedData[key])
        })
      }
    }
  }, [open, payment, setValue])

  // Save to localStorage on form changes
  useEffect(() => {
    if (open && !payment) {
      localStorage.setItem("paymentFormData", JSON.stringify(watchedValues))
    }
  }, [watchedValues, open, payment])

  // Load payment data for editing
  useEffect(() => {
    if (payment) {
      reset({
        tenantId: payment.tenantId,
        tenantName: payment.tenantName,
        propertyName: payment.propertyName,
        unitNumber: payment.unitNumber,
        amount: payment.amount,
        dueDate: payment.dueDate,
        paidDate: payment.paidDate || "",
        paymentMethod: payment.paymentMethod,
        status: payment.status,
        notes: payment.notes || "",
      })
    }
  }, [payment, reset])

  const handleSubmit = (data: PaymentFormData) => {
    onSubmit(data)
    reset()
    localStorage.removeItem("paymentFormData")
    onClose()
  }

  const handleClear = () => {
    reset()
    localStorage.removeItem("paymentFormData")
  }

  const handleClose = () => {
    if (!payment) {
      // Save current form state before closing
      localStorage.setItem("paymentFormData", JSON.stringify(watchedValues))
    }
    onClose()
  }

  const handleTenantSelect = (tenantId: string) => {
    const selectedTenant = mockTenants.find((t) => t.id === tenantId)
    if (selectedTenant) {
      setValue("tenantId", selectedTenant.id)
      setValue("tenantName", selectedTenant.name)
      setValue("propertyName", selectedTenant.property)
      setValue("unitNumber", selectedTenant.unit)
      setValue("amount", selectedTenant.rent)
    }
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
            <CreditCard className="h-6 w-6 text-primary" />
            <DialogTitle>{payment ? "Edit Payment" : "Record New Payment"}</DialogTitle>
          </div>
          <DialogDescription>
            {payment ? "Update payment information" : "Record a rent payment from a tenant"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Tenant Selection */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Tenant Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tenant">Select Tenant *</Label>
                <Select onValueChange={handleTenantSelect} value={watchedValues.tenantId} disabled={!!payment}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose tenant" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockTenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.name} - {tenant.property} {tenant.unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.tenantId && (
                  <p className="text-sm text-destructive">{form.formState.errors.tenantId.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount (UGX) *</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0"
                  placeholder="Enter payment amount"
                  {...form.register("amount", {
                    required: "Amount is required",
                    min: { value: 0, message: "Amount cannot be negative" },
                  })}
                />
                {form.formState.errors.amount && (
                  <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Payment Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date *</Label>
                <Input id="dueDate" type="date" {...form.register("dueDate", { required: "Due date is required" })} />
                {form.formState.errors.dueDate && (
                  <p className="text-sm text-destructive">{form.formState.errors.dueDate.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="paidDate">Paid Date</Label>
                <Input id="paidDate" type="date" {...form.register("paidDate")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Select
                  onValueChange={(value) => setValue("paymentMethod", value as any)}
                  value={watchedValues.paymentMethod}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentMethods.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status *</Label>
                <Select onValueChange={(value) => setValue("status", value as any)} value={watchedValues.status}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatuses.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {form.formState.errors.status && (
                  <p className="text-sm text-destructive">{form.formState.errors.status.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Enter any additional notes about this payment..."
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
                {payment ? "Update Payment" : "Record Payment"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
