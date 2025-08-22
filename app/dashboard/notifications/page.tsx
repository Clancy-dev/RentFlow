"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bell, CheckCircle, AlertTriangle, Clock, Download, Printer, Mail, Phone } from "lucide-react"
import { toast } from "react-hot-toast"

interface Notification {
  id: string
  type: "payment_success" | "payment_overdue" | "payment_reminder" | "lease_expiry"
  tenantName: string
  propertyName: string
  unitNumber: string
  message: string
  amount?: number
  dueDate?: string
  daysPastDue?: number
  createdAt: string
  priority: "high" | "medium" | "low"
  read: boolean
}

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: "1",
    type: "payment_success",
    tenantName: "John Doe",
    propertyName: "Sunrise Apartments",
    unitNumber: "3B",
    message: "Payment received successfully",
    amount: 800000,
    createdAt: "2024-03-01T10:30:00",
    priority: "low",
    read: false,
  },
  {
    id: "2",
    type: "payment_overdue",
    tenantName: "Mike Johnson",
    propertyName: "City Center Studios",
    unitNumber: "7C",
    message: "Rent payment is overdue",
    amount: 600000,
    dueDate: "2024-02-01",
    daysPastDue: 15,
    createdAt: "2024-02-16T09:00:00",
    priority: "high",
    read: false,
  },
  {
    id: "3",
    type: "payment_reminder",
    tenantName: "Sarah Wilson",
    propertyName: "Garden View Houses",
    unitNumber: "12A",
    message: "Rent payment due in 3 days",
    amount: 1200000,
    dueDate: "2024-03-15",
    createdAt: "2024-03-12T08:00:00",
    priority: "medium",
    read: true,
  },
  {
    id: "4",
    type: "lease_expiry",
    tenantName: "Emma Davis",
    propertyName: "City Center Studios",
    unitNumber: "2F",
    message: "Lease expires in 30 days",
    createdAt: "2024-03-01T12:00:00",
    priority: "medium",
    read: false,
  },
]

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
  const [filter, setFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-UG")
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "payment_success":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "payment_overdue":
        return <AlertTriangle className="h-5 w-5 text-destructive" />
      case "payment_reminder":
        return <Clock className="h-5 w-5 text-orange-600" />
      case "lease_expiry":
        return <Bell className="h-5 w-5 text-blue-600" />
      default:
        return <Bell className="h-5 w-5 text-muted-foreground" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "outline"
      default:
        return "outline"
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
    toast.success("All notifications marked as read")
  }

  const filteredNotifications = notifications.filter((notification) => {
    const matchesType = filter === "all" || notification.type === filter
    const matchesPriority = priorityFilter === "all" || notification.priority === priorityFilter
    return matchesType && matchesPriority
  })

  const exportOverdueList = () => {
    const overdueNotifications = notifications.filter((n) => n.type === "payment_overdue")
    const csvContent = [
      ["Tenant", "Property", "Unit", "Amount Due", "Days Past Due", "Due Date"].join(","),
      ...overdueNotifications.map((n) =>
        [n.tenantName, n.propertyName, n.unitNumber, n.amount || 0, n.daysPastDue || 0, n.dueDate || ""].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `overdue-tenants-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    toast.success("Overdue list exported successfully!")
  }

  const printOverdueList = () => {
    const overdueNotifications = notifications.filter((n) => n.type === "payment_overdue")
    const printContent = `
      <html>
        <head>
          <title>Overdue Tenants Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #333; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>Overdue Tenants Report</h1>
          <p>Generated on: ${new Date().toLocaleDateString()}</p>
          <table>
            <thead>
              <tr>
                <th>Tenant Name</th>
                <th>Property</th>
                <th>Unit</th>
                <th>Amount Due</th>
                <th>Days Past Due</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              ${overdueNotifications
                .map(
                  (n) => `
                <tr>
                  <td>${n.tenantName}</td>
                  <td>${n.propertyName}</td>
                  <td>${n.unitNumber}</td>
                  <td>${formatCurrency(n.amount || 0)}</td>
                  <td>${n.daysPastDue || 0}</td>
                  <td>${n.dueDate || ""}</td>
                </tr>
              `,
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `

    const printWindow = window.open("", "_blank")
    if (printWindow) {
      printWindow.document.write(printContent)
      printWindow.document.close()
      printWindow.print()
      toast.success("Overdue list sent to printer!")
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length
  const overdueCount = notifications.filter((n) => n.type === "payment_overdue").length
  const successCount = notifications.filter((n) => n.type === "payment_success").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground">Stay updated on payments and important events</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={printOverdueList}>
            <Printer className="h-4 w-4 mr-2" />
            Print Overdue
          </Button>
          <Button variant="outline" onClick={exportOverdueList}>
            <Download className="h-4 w-4 mr-2" />
            Export Overdue
          </Button>
          <Button onClick={markAllAsRead}>Mark All Read</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Unread
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">New notifications</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Successful Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{successCount}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Overdue Payments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueCount}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">85%</div>
            <p className="text-xs text-muted-foreground">Tenant responses</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="payment_success">Payment Success</SelectItem>
            <SelectItem value="payment_overdue">Payment Overdue</SelectItem>
            <SelectItem value="payment_reminder">Payment Reminder</SelectItem>
            <SelectItem value="lease_expiry">Lease Expiry</SelectItem>
          </SelectContent>
        </Select>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="high">High Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="low">Low Priority</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {filteredNotifications.map((notification) => (
          <Card
            key={notification.id}
            className={`cursor-pointer transition-colors ${!notification.read ? "border-primary/50 bg-primary/5" : ""}`}
            onClick={() => markAsRead(notification.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-base">{notification.tenantName}</CardTitle>
                      <Badge variant={getPriorityColor(notification.priority) as any}>{notification.priority}</Badge>
                      {!notification.read && <Badge variant="default">New</Badge>}
                    </div>
                    <CardDescription>
                      {notification.propertyName} - Unit {notification.unitNumber}
                    </CardDescription>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{formatDateTime(notification.createdAt)}</p>
                  {notification.amount && (
                    <p className="font-semibold text-primary">{formatCurrency(notification.amount)}</p>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm mb-3">{notification.message}</p>
              {notification.daysPastDue && (
                <p className="text-sm text-destructive font-medium mb-3">{notification.daysPastDue} days past due</p>
              )}
              {notification.type === "payment_overdue" && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Phone className="h-4 w-4 mr-1" />
                    Call
                  </Button>
                  <Button size="sm" variant="outline">
                    <Mail className="h-4 w-4 mr-1" />
                    Email
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredNotifications.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">No notifications match your current filters</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
