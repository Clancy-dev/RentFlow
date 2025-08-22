"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Printer, FileText, Calendar } from "lucide-react"
import { toast } from "react-hot-toast"

interface PaymentHistoryPrintProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tenant: any
}

export function PaymentHistoryPrint({ open, onOpenChange, tenant }: PaymentHistoryPrintProps) {
  const [printSettings, setPrintSettings] = useState({
    title: `Payment History - ${tenant?.name || ""}`,
    includeHeader: true,
    includeContactInfo: true,
    includePropertyInfo: true,
    includeSummary: true,
    customNotes: "",
    dateRange: "all", // all, last3months, last6months, lastyear
  })

  if (!tenant) return null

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

  const getFilteredPayments = () => {
    let payments = [...tenant.paymentHistory]
    const now = new Date()

    switch (printSettings.dateRange) {
      case "last3months":
        const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate())
        payments = payments.filter((p) => new Date(p.date) >= threeMonthsAgo)
        break
      case "last6months":
        const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate())
        payments = payments.filter((p) => new Date(p.date) >= sixMonthsAgo)
        break
      case "lastyear":
        const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
        payments = payments.filter((p) => new Date(p.date) >= oneYearAgo)
        break
      default:
        // Show all payments from lease start date
        const leaseStart = new Date(tenant.leaseStart)
        payments = payments.filter((p) => new Date(p.date) >= leaseStart)
    }

    return payments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const calculateSummary = (payments: any[]) => {
    const totalPaid = payments.reduce((sum, p) => sum + (p.status === "paid" ? p.amount : 0), 0)
    const totalOverdue = payments.reduce((sum, p) => sum + (p.status === "overdue" ? p.amount : 0), 0)
    const paidCount = payments.filter((p) => p.status === "paid").length
    const overdueCount = payments.filter((p) => p.status === "overdue").length

    return { totalPaid, totalOverdue, paidCount, overdueCount }
  }

  const generatePrintContent = () => {
    const filteredPayments = getFilteredPayments()
    const summary = calculateSummary(filteredPayments)

    return `
      <html>
        <head>
          <title>${printSettings.title}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 40px; 
              line-height: 1.6; 
              color: #333;
            }
            .header { 
              text-align: center; 
              border-bottom: 3px solid #3b82f6; 
              padding-bottom: 20px; 
              margin-bottom: 30px; 
            }
            .header h1 { 
              color: #3b82f6; 
              margin: 0; 
              font-size: 28px; 
            }
            .header h2 { 
              margin: 10px 0; 
              color: #666; 
              font-size: 18px; 
            }
            .info-section { 
              display: flex; 
              justify-content: space-between; 
              margin-bottom: 30px; 
            }
            .info-box { 
              flex: 1; 
              margin-right: 20px; 
              padding: 15px; 
              background: #f8f9fa; 
              border-radius: 8px; 
            }
            .info-box:last-child { 
              margin-right: 0; 
            }
            .info-box h3 { 
              margin: 0 0 10px 0; 
              color: #3b82f6; 
              font-size: 16px; 
            }
            .info-box p { 
              margin: 5px 0; 
              font-size: 14px; 
            }
            .summary { 
              background: #e0f2fe; 
              padding: 20px; 
              border-radius: 8px; 
              margin-bottom: 30px; 
            }
            .summary h3 { 
              margin: 0 0 15px 0; 
              color: #0277bd; 
            }
            .summary-grid { 
              display: grid; 
              grid-template-columns: repeat(2, 1fr); 
              gap: 15px; 
            }
            .summary-item { 
              text-align: center; 
              padding: 10px; 
              background: white; 
              border-radius: 6px; 
            }
            .summary-item .value { 
              font-size: 20px; 
              font-weight: bold; 
              color: #0277bd; 
            }
            .summary-item .label { 
              font-size: 12px; 
              color: #666; 
              margin-top: 5px; 
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-bottom: 30px; 
            }
            th, td { 
              padding: 12px; 
              text-align: left; 
              border-bottom: 1px solid #ddd; 
            }
            th { 
              background-color: #3b82f6; 
              color: white; 
              font-weight: bold; 
            }
            tr:nth-child(even) { 
              background-color: #f8f9fa; 
            }
            .status-paid { 
              color: #16a34a; 
              font-weight: bold; 
            }
            .status-overdue { 
              color: #dc2626; 
              font-weight: bold; 
            }
            .status-pending { 
              color: #ca8a04; 
              font-weight: bold; 
            }
            .notes { 
              background: #fff3cd; 
              border: 1px solid #ffeaa7; 
              padding: 15px; 
              border-radius: 8px; 
              margin-top: 20px; 
            }
            .notes h4 { 
              margin: 0 0 10px 0; 
              color: #856404; 
            }
            .footer { 
              text-align: center; 
              margin-top: 40px; 
              padding-top: 20px; 
              border-top: 1px solid #ddd; 
              font-size: 12px; 
              color: #666; 
            }
            @media print {
              body { margin: 20px; }
              .info-section { flex-direction: column; }
              .info-box { margin-right: 0; margin-bottom: 15px; }
            }
          </style>
        </head>
        <body>
          ${
            printSettings.includeHeader
              ? `
            <div class="header">
              <h1>RentFlow</h1>
              <h2>${printSettings.title}</h2>
              <p>Generated on ${new Date().toLocaleDateString("en-UG", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}</p>
            </div>
          `
              : ""
          }

          <div class="info-section">
            ${
              printSettings.includeContactInfo
                ? `
              <div class="info-box">
                <h3>Tenant Information</h3>
                <p><strong>Name:</strong> ${tenant.name}</p>
                <p><strong>Email:</strong> ${tenant.email}</p>
                <p><strong>Phone:</strong> ${tenant.phone}</p>
                <p><strong>Status:</strong> ${tenant.status}</p>
              </div>
            `
                : ""
            }

            ${
              printSettings.includePropertyInfo
                ? `
              <div class="info-box">
                <h3>Property Information</h3>
                <p><strong>Property:</strong> ${tenant.propertyName}</p>
                <p><strong>Unit:</strong> ${tenant.unitNumber}</p>
                <p><strong>Monthly Rent:</strong> ${formatCurrency(tenant.monthlyRent)}</p>
                <p><strong>Lease Period:</strong> ${formatDate(tenant.leaseStart)} - ${formatDate(tenant.leaseEnd)}</p>
              </div>
            `
                : ""
            }
          </div>

          ${
            printSettings.includeSummary
              ? `
            <div class="summary">
              <h3>Payment Summary</h3>
              <div class="summary-grid">
                <div class="summary-item">
                  <div class="value">${formatCurrency(summary.totalPaid)}</div>
                  <div class="label">Total Paid (${summary.paidCount} payments)</div>
                </div>
                <div class="summary-item">
                  <div class="value">${formatCurrency(summary.totalOverdue)}</div>
                  <div class="label">Total Overdue (${summary.overdueCount} payments)</div>
                </div>
              </div>
            </div>
          `
              : ""
          }

          <h3>Payment History</h3>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              ${filteredPayments
                .map(
                  (payment) => `
                <tr>
                  <td>${formatDate(payment.date)}</td>
                  <td>${formatCurrency(payment.amount)}</td>
                  <td>${payment.method.replace("_", " ")}</td>
                  <td class="status-${payment.status}">${payment.status.toUpperCase()}</td>
                  <td>PAY-${payment.id}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>

          ${
            printSettings.customNotes
              ? `
            <div class="notes">
              <h4>Additional Notes</h4>
              <p>${printSettings.customNotes}</p>
            </div>
          `
              : ""
          }

          <div class="footer">
            <p>This document was generated by RentFlow Property Management System</p>
            <p>For questions or concerns, please contact your property manager</p>
          </div>
        </body>
      </html>
    `
  }

  const handlePrint = () => {
    const printContent = generatePrintContent()
    const printWindow = window.open("", "_blank")

    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()

      toast.success("Payment history document generated successfully!")
      onOpenChange(false)
    } else {
      toast.error("Unable to open print window. Please check your browser settings.")
    }
  }

  const filteredPayments = getFilteredPayments()
  const summary = calculateSummary(filteredPayments)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Print Payment History
          </DialogTitle>
          <DialogDescription>Customize and print the payment history document for {tenant.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Document Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Document Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Document Title</Label>
                <Input
                  id="title"
                  value={printSettings.title}
                  onChange={(e) => setPrintSettings((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label>Date Range</Label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: "all", label: "All Payments" },
                    { value: "last3months", label: "Last 3 Months" },
                    { value: "last6months", label: "Last 6 Months" },
                    { value: "lastyear", label: "Last Year" },
                  ].map((option) => (
                    <Button
                      key={option.value}
                      variant={printSettings.dateRange === option.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPrintSettings((prev) => ({ ...prev, dateRange: option.value }))}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label>Include Sections</Label>
                <div className="space-y-2">
                  {[
                    { key: "includeHeader", label: "Header & Title" },
                    { key: "includeContactInfo", label: "Tenant Contact Information" },
                    { key: "includePropertyInfo", label: "Property Information" },
                    { key: "includeSummary", label: "Payment Summary" },
                  ].map((option) => (
                    <div key={option.key} className="flex items-center space-x-2">
                      <Checkbox
                        id={option.key}
                        checked={printSettings[option.key as keyof typeof printSettings] as boolean}
                        onCheckedChange={(checked) => setPrintSettings((prev) => ({ ...prev, [option.key]: checked }))}
                      />
                      <Label htmlFor={option.key} className="text-sm">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={printSettings.customNotes}
                  onChange={(e) => setPrintSettings((prev) => ({ ...prev, customNotes: e.target.value }))}
                  placeholder="Add any additional notes or comments to include in the document..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Preview Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Document Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium">Payments to Include:</p>
                  <p className="text-muted-foreground">{filteredPayments.length} payments</p>
                </div>
                <div>
                  <p className="font-medium">Total Amount:</p>
                  <p className="text-muted-foreground">{formatCurrency(summary.totalPaid)}</p>
                </div>
                <div>
                  <p className="font-medium">Paid Payments:</p>
                  <p className="text-green-600">{summary.paidCount} payments</p>
                </div>
                <div>
                  <p className="font-medium">Overdue Payments:</p>
                  <p className="text-red-600">{summary.overdueCount} payments</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handlePrint} className="flex items-center gap-2">
            <Printer className="h-4 w-4" />
            Generate & Print
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
