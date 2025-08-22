"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, CreditCard, AlertTriangle, TrendingUp, Calendar } from "lucide-react"

export default function DashboardPage() {
  const stats = [
    {
      title: "Total Properties",
      value: "24",
      description: "Active properties",
      icon: Building2,
      trend: "+2 this month",
    },
    {
      title: "Total Tenants",
      value: "156",
      description: "Current tenants",
      icon: Users,
      trend: "+8 this month",
    },
    {
      title: "Monthly Revenue",
      value: "UGX 45,200,000",
      description: "This month's collection",
      icon: CreditCard,
      trend: "+12% from last month",
    },
    {
      title: "Overdue Payments",
      value: "7",
      description: "Require attention",
      icon: AlertTriangle,
      trend: "-3 from last week",
    },
  ]

  const recentActivities = [
    { type: "payment", tenant: "John Doe", property: "Apartment 3B", amount: "UGX 800,000", time: "2 hours ago" },
    { type: "new_tenant", tenant: "Sarah Wilson", property: "House 12A", amount: "", time: "5 hours ago" },
    { type: "maintenance", tenant: "Mike Johnson", property: "Apartment 7C", amount: "", time: "1 day ago" },
    { type: "payment", tenant: "Emma Davis", property: "Studio 2F", amount: "UGX 600,000", time: "2 days ago" },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's what's happening with your properties.</p>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-sm text-muted-foreground">Today</p>
          <p className="text-lg font-semibold">{new Date().toLocaleDateString()}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium truncate pr-2">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            </CardHeader>
            <CardContent>
              <div className="text-xl sm:text-2xl font-bold truncate" title={stat.value}>
                {stat.value}
              </div>
              <p className="text-xs text-muted-foreground truncate">{stat.description}</p>
              <p className="text-xs text-primary mt-1 truncate">{stat.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Revenue Overview
            </CardTitle>
            <CardDescription>Monthly revenue for the past 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 bg-muted/20 rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">Revenue Chart Coming Soon</p>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Recent Activities
            </CardTitle>
            <CardDescription>Latest updates from your properties</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="font-medium text-sm truncate">
                      {activity.type === "payment" && `Payment received from ${activity.tenant}`}
                      {activity.type === "new_tenant" && `New tenant: ${activity.tenant}`}
                      {activity.type === "maintenance" && `Maintenance request from ${activity.tenant}`}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{activity.property}</p>
                    {activity.amount && <p className="text-xs text-primary font-medium truncate">{activity.amount}</p>}
                  </div>
                  <p className="text-xs text-muted-foreground flex-shrink-0">{activity.time}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks to get you started</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg hover:bg-muted/20 cursor-pointer transition-colors">
              <Building2 className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-medium">Add Property</h3>
              <p className="text-sm text-muted-foreground">Register a new property</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/20 cursor-pointer transition-colors">
              <Users className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-medium">Add Tenant</h3>
              <p className="text-sm text-muted-foreground">Register a new tenant</p>
            </div>
            <div className="p-4 border rounded-lg hover:bg-muted/20 cursor-pointer transition-colors">
              <CreditCard className="h-8 w-8 text-primary mb-2" />
              <h3 className="font-medium">Record Payment</h3>
              <p className="text-sm text-muted-foreground">Log a rent payment</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
