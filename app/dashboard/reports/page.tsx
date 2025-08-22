"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Download, Printer, FileText, Users, CreditCard, AlertTriangle } from "lucide-react"
import { toast } from "react-hot-toast"

interface ReportData {
  tenantName: string
  propertyName: string
  unitNumber: string
  monthlyRent: number
  status: "paid" | "overdue" | "pending"
  dueDate: string
  paidDate?: string
  amountDue: number
  daysPastDue?: number
}

// Mock report data
const mockReportData: ReportData[] = [
  {
    tenantName: "John Doe",
    propertyName: "Sunrise Apartments",
    unitNumber: "3B",
    monthlyRent: 800000,
    status: "paid",
    dueDate: "2024-03-01",
    paidDate: "2024-03-01",
    amountDue: 0,
  },
  {
    tenantName: "Sarah Wilson",
    propertyName: "Garden View Houses",
    unitNumber: "12A",
    monthlyRent: 1200000,
    status: "paid",
    dueDate: "2024-03-15",
    paidDate: "2024-03-14",
    amountDue: 0,
  },
  {
    tenantName: "Mike Johnson",
    propertyName: "City Center Studios",
    unitNumber: "7C",
    monthlyRent: 600000,
    status: "overdue",
    dueDate: "2024-03-01",
    amountDue: 600000,
    daysPastDue: 15,
  },
  {
    tenantName: "Emma Davis",
    propertyName: "City Center Studios",
    unitNumber: "2F",
    monthlyRent: 600000,
    status: "pending",
    dueDate: "2024-03-20",
    amountDue: 600000,
  },
]

export default function ReportsPage() {
  const [selectedMonth, setSelectedMonth] = useState("2024-03")
  const [reportType, setReportType] = useState("all")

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

  const filteredData = mockReportData.filter((item) => {
    if (reportType === "all") return true
    return item.status === reportType
  })

  const generateReport = (type: "csv" | "print") => {
    if (type === "csv") {
      const csvContent = [
        [
          "Tenant",
          "Property",
          "Unit",
          "Monthly Rent",
          "Status",
          "Due Date",
          "Paid Date",
          "Amount Due",
          "Days Past Due",
        ].join(","),
        ...filteredData.map((item) =>
          [
            item.tenantName,
            item.propertyName,
            item.unitNumber,
            item.monthlyRent,
            item.status,
            item.dueDate,
            item.paidDate || "",
            item.amountDue,
            item.daysPastDue || "",
          ].join(","),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `rent-report-${selectedMonth}-${reportType}.csv`
      a.click()
      window.URL.revokeObjectURL(url)
      toast.success("Report exported successfully!")
    } else {
      window.print()
      toast.success("Report sent to printer!")
    }
  }

  // Calculate summary stats
  const totalTenants = filteredData.length
  const paidTenants = filteredData.filter((item) => item.status === "paid").length
  const overdueTenants = filteredData.filter((item) => item.status === "overdue").length
  const pendingTenants = filteredData.filter((item) => item.status === "pending").length
  const totalCollected = filteredData
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + item.monthlyRent, 0)
  const totalOverdue = filteredData
    .filter((item) => item.status === "overdue")
    .reduce((sum, item) => sum + item.amountDue, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reports</h1>
          <p className="text-muted-foreground">Generate and export rent collection reports</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => generateReport("print")}>
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button onClick={() => generateReport("csv")}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Select month" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="2024-01">January 2024</SelectItem>
            <SelectItem value="2024-02">February 2024</SelectItem>
            <SelectItem value="2024-03">March 2024</SelectItem>
            <SelectItem value="2024-04">April 2024</SelectItem>
            <SelectItem value="2024-05">May 2024</SelectItem>
            <SelectItem value="2024-06">June 2024</SelectItem>
          </SelectContent>
        </Select>
        <Select value={reportType} onValueChange={setReportType}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Report type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tenants</SelectItem>
            <SelectItem value="paid">Paid Only</SelectItem>
            <SelectItem value="overdue">Overdue Only</SelectItem>
            <SelectItem value="pending">Pending Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Tenants
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTenants}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Total Collected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalCollected)}</div>
            <p className="text-xs text-muted-foreground">{paidTenants} payments</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Total Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(totalOverdue)}</div>
            <p className="text-xs text-muted-foreground">{overdueTenants} tenants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {totalTenants > 0 ? Math.round((paidTenants / totalTenants) * 100) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Report Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Rent Collection Report -{" "}
            {new Date(selectedMonth).toLocaleDateString("en-UG", { month: "long", year: "numeric" })}
          </CardTitle>
          <CardDescription>
            {reportType === "all" && "Complete overview of all tenants"}
            {reportType === "paid" && "Tenants who have paid their rent"}
            {reportType === "overdue" && "Tenants with overdue payments"}
            {reportType === "pending" && "Tenants with pending payments"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredData.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium">{item.tenantName}</h3>
                    <Badge variant={getStatusColor(item.status) as any}>{item.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {item.propertyName} - Unit {item.unitNumber}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span>Due: {formatDate(item.dueDate)}</span>
                    {item.paidDate && <span>Paid: {formatDate(item.paidDate)}</span>}
                    {item.daysPastDue && (
                      <span className="text-destructive font-medium">{item.daysPastDue} days overdue</span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg">{formatCurrency(item.monthlyRent)}</p>
                  {item.amountDue > 0 && (
                    <p className="text-sm text-destructive">Due: {formatCurrency(item.amountDue)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
