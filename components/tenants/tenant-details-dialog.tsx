"use client"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  MapPin,
  Calendar,
  Phone,
  Mail,
  User,
  CreditCard,
  Clock,
  FileText,
  Upload,
  Printer,
  Eye,
  Trash2,
} from "lucide-react"
import { useState } from "react"
import { DocumentUploadDialog } from "@/components/documents/document-upload-dialog"
import { PaymentHistoryPrint } from "@/components/documents/payment-history-print"
import { toast } from "react-hot-toast"

interface TenantDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tenant: any
}

export function TenantDetailsDialog({ open, onOpenChange, tenant }: TenantDetailsDialogProps) {
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [printDialogOpen, setPrintDialogOpen] = useState(false)
  const [documents, setDocuments] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(`tenant_documents_${tenant?.id}`)
      return saved ? JSON.parse(saved) : []
    }
    return []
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

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800"
      case "overdue":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPaymentMethodIcon = (method: string) => {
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

  const handleDocumentUpload = (document: any) => {
    const newDocuments = [...documents, { ...document, id: Date.now(), uploadedAt: new Date().toISOString() }]
    setDocuments(newDocuments)
    localStorage.setItem(`tenant_documents_${tenant.id}`, JSON.stringify(newDocuments))
    toast.success("Document uploaded successfully!")
  }

  const handleDocumentDelete = (documentId: number) => {
    if (confirm("Are you sure you want to delete this document?")) {
      const newDocuments = documents.filter((doc: any) => doc.id !== documentId)
      setDocuments(newDocuments)
      localStorage.setItem(`tenant_documents_${tenant.id}`, JSON.stringify(newDocuments))
      toast.success("Document deleted successfully!")
    }
  }

  const handleDocumentView = (document: any) => {
    if (document.fileUrl) {
      window.open(document.fileUrl, "_blank")
    } else {
      toast.error("Document file not available")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              <DialogTitle className="text-2xl">{tenant.name}</DialogTitle>
            </div>
            <Badge variant={getStatusColor(tenant.status) as any}>{tenant.status}</Badge>
          </div>
          <DialogDescription className="flex items-center gap-1 text-base">
            <MapPin className="h-4 w-4" />
            {tenant.propertyName} - Unit {tenant.unitNumber}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Monthly Rent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{formatCurrency(tenant.monthlyRent)}</div>
                  <p className="text-xs text-muted-foreground">Per month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Lease Period
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm font-bold">{formatDate(tenant.leaseStart)}</div>
                  <div className="text-sm font-bold">{formatDate(tenant.leaseEnd)}</div>
                  <p className="text-xs text-muted-foreground">Start - End</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Tenant Since
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatDate(tenant.createdAt)}</div>
                  <p className="text-xs text-muted-foreground">Date added</p>
                </CardContent>
              </Card>
            </div>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Email</p>
                        <p className="text-sm text-muted-foreground">{tenant.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Phone</p>
                        <p className="text-sm text-muted-foreground">{tenant.phone}</p>
                      </div>
                    </div>
                  </div>

                  {tenant.emergencyContact.name && (
                    <div className="space-y-3">
                      <h4 className="font-medium text-sm">Emergency Contact</h4>
                      <div className="flex items-center gap-3">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{tenant.emergencyContact.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {tenant.emergencyContact.relationship} • {tenant.emergencyContact.phone}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            {tenant.notes && (
              <Card>
                <CardHeader>
                  <CardTitle>Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="max-h-32 overflow-y-auto">
                    <p className="text-muted-foreground leading-relaxed">{tenant.notes}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Payment History</CardTitle>
                    <CardDescription>Complete payment records for {tenant.name}</CardDescription>
                  </div>
                  <Button variant="outline" onClick={() => setPrintDialogOpen(true)}>
                    <Printer className="h-4 w-4 mr-2" />
                    Print History
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {tenant.paymentHistory.length > 0 ? (
                  <div className="space-y-3">
                    {tenant.paymentHistory
                      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((payment: any) => (
                        <div key={payment.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className="text-lg">{getPaymentMethodIcon(payment.method)}</span>
                            <div>
                              <p className="font-medium text-sm">{formatCurrency(payment.amount)}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(payment.date)} • {payment.method.replace("_", " ")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getPaymentStatusColor(payment.status)} variant="secondary">
                              {payment.status}
                            </Badge>
                            {payment.status === "paid" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  // Generate and print receipt with QR code
                                  const receiptData = {
                                    tenant: tenant.name,
                                    property: `${tenant.propertyName} - Unit ${tenant.unitNumber}`,
                                    amount: payment.amount,
                                    date: payment.date,
                                    method: payment.method,
                                    receiptId: `RCP-${payment.id}-${Date.now()}`,
                                  }

                                  // Create receipt content
                                  const receiptContent = `
                                  <div style="max-width: 400px; margin: 0 auto; padding: 20px; font-family: Arial, sans-serif;">
                                    <div style="text-align: center; border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 20px;">
                                      <h1 style="color: #3b82f6; margin: 0;">RentFlow</h1>
                                      <h2 style="margin: 5px 0;">Payment Receipt</h2>
                                    </div>
                                    
                                    <div style="margin-bottom: 20px;">
                                      <p><strong>Receipt ID:</strong> ${receiptData.receiptId}</p>
                                      <p><strong>Date:</strong> ${formatDate(receiptData.date)}</p>
                                      <p><strong>Tenant:</strong> ${receiptData.tenant}</p>
                                      <p><strong>Property:</strong> ${receiptData.property}</p>
                                      <p><strong>Amount:</strong> ${formatCurrency(receiptData.amount)}</p>
                                      <p><strong>Payment Method:</strong> ${receiptData.method.replace("_", " ")}</p>
                                    </div>
                                    
                                    <div style="text-align: center; margin: 20px 0;">
                                      <div style="display: inline-block; padding: 10px; border: 1px solid #ccc;">
                                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(JSON.stringify(receiptData))}" alt="QR Code" />
                                      </div>
                                      <p style="font-size: 12px; color: #666; margin-top: 10px;">Scan QR code to verify payment</p>
                                    </div>
                                    
                                    <div style="text-align: center; border-top: 1px solid #ccc; padding-top: 20px; font-size: 12px; color: #666;">
                                      <p>Thank you for your payment!</p>
                                      <p>Generated on ${new Date().toLocaleString()}</p>
                                    </div>
                                  </div>
                                `

                                  const printWindow = window.open("", "_blank")
                                  if (printWindow) {
                                    printWindow.document.write(`
                                    <html>
                                      <head><title>Payment Receipt</title></head>
                                      <body>${receiptContent}</body>
                                    </html>
                                  `)
                                    printWindow.document.close()
                                    printWindow.print()
                                  }

                                  toast.success("Receipt generated successfully!")
                                }}
                              >
                                <Printer className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No payment history available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Documents</CardTitle>
                    <CardDescription>Uploaded documents and evidence for {tenant.name}</CardDescription>
                  </div>
                  <Button onClick={() => setUploadDialogOpen(true)}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Document
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {documents.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documents.map((document: any) => (
                      <Card key={document.id} className="border-2">
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <FileText className="h-4 w-4 text-primary" />
                              <CardTitle className="text-sm truncate">{document.title}</CardTitle>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {document.type}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <p className="text-xs text-muted-foreground line-clamp-2">{document.description}</p>
                          <div className="text-xs text-muted-foreground">
                            <p>Uploaded: {formatDate(document.uploadedAt)}</p>
                            {document.fileSize && <p>Size: {document.fileSize}</p>}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleDocumentView(document)}>
                              <Eye className="h-3 w-3 mr-1" />
                              View
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleDocumentDelete(document.id)}>
                              <Trash2 className="h-3 w-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No documents uploaded yet</p>
                    <Button variant="outline" className="mt-4 bg-transparent" onClick={() => setUploadDialogOpen(true)}>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload First Document
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DocumentUploadDialog
          open={uploadDialogOpen}
          onOpenChange={setUploadDialogOpen}
          onUpload={handleDocumentUpload}
          tenantName={tenant.name}
        />

        <PaymentHistoryPrint open={printDialogOpen} onOpenChange={setPrintDialogOpen} tenant={tenant} />
      </DialogContent>
    </Dialog>
  )
}
