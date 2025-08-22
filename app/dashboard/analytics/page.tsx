"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"
import { TrendingUp, TrendingDown, DollarSign, Users, Building2, CheckCircle, Download } from "lucide-react"

// Mock data for analytics
const mockData = {
  revenue: {
    monthly: [
      { month: "Jan", revenue: 12500000, expenses: 3200000, profit: 9300000 },
      { month: "Feb", revenue: 13200000, expenses: 3400000, profit: 9800000 },
      { month: "Mar", revenue: 14100000, expenses: 3600000, profit: 10500000 },
      { month: "Apr", revenue: 13800000, expenses: 3500000, profit: 10300000 },
      { month: "May", revenue: 15200000, expenses: 3800000, profit: 11400000 },
      { month: "Jun", revenue: 16500000, expenses: 4000000, profit: 12500000 },
    ],
    yearly: [
      { year: "2022", revenue: 145000000, expenses: 38000000, profit: 107000000 },
      { year: "2023", revenue: 168000000, expenses: 42000000, profit: 126000000 },
      { year: "2024", revenue: 185000000, expenses: 45000000, profit: 140000000 },
    ],
  },
  occupancy: [
    { month: "Jan", rate: 85, units: 34 },
    { month: "Feb", rate: 88, units: 35 },
    { month: "Mar", rate: 92, units: 37 },
    { month: "Apr", rate: 90, units: 36 },
    { month: "May", rate: 95, units: 38 },
    { month: "Jun", rate: 97, units: 39 },
  ],
  paymentStatus: [
    { name: "Paid on Time", value: 75, color: "#22c55e" },
    { name: "Late Payments", value: 18, color: "#f59e0b" },
    { name: "Overdue", value: 7, color: "#ef4444" },
  ],
  propertyPerformance: [
    { property: "Sunrise Apartments", revenue: 4500000, occupancy: 95, units: 12 },
    { property: "City Center Studios", revenue: 3800000, occupancy: 88, units: 10 },
    { property: "Garden View Houses", revenue: 5200000, occupancy: 100, units: 8 },
    { property: "Downtown Complex", revenue: 3200000, occupancy: 82, units: 15 },
  ],
  tenantAnalytics: [
    { category: "Long-term (>2 years)", count: 25, percentage: 45 },
    { category: "Medium-term (6m-2y)", count: 20, percentage: 36 },
    { category: "Short-term (<6m)", count: 10, percentage: 19 },
  ],
  roomRentals: [
    { month: "Jan", bookings: 45, revenue: 2250000, avgStay: 3.2 },
    { month: "Feb", revenue: 2680000, bookings: 52, avgStay: 3.5 },
    { month: "Mar", revenue: 3120000, bookings: 58, avgStay: 3.8 },
    { month: "Apr", revenue: 2890000, bookings: 54, avgStay: 3.4 },
    { month: "May", revenue: 3450000, bookings: 62, avgStay: 4.1 },
    { month: "Jun", revenue: 3780000, bookings: 68, avgStay: 4.3 },
  ],
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("6months")
  const [selectedMetric, setSelectedMetric] = useState("revenue")

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return 0
    return ((current - previous) / previous) * 100
  }

  // Calculate key metrics
  const currentMonthRevenue = mockData.revenue.monthly[mockData.revenue.monthly.length - 1]?.revenue || 0
  const previousMonthRevenue = mockData.revenue.monthly[mockData.revenue.monthly.length - 2]?.revenue || 0
  const revenueGrowth = calculateGrowth(currentMonthRevenue, previousMonthRevenue)

  const currentOccupancy = mockData.occupancy[mockData.occupancy.length - 1]?.rate || 0
  const previousOccupancy = mockData.occupancy[mockData.occupancy.length - 2]?.rate || 0
  const occupancyGrowth = calculateGrowth(currentOccupancy, previousOccupancy)

  const totalRevenue = mockData.revenue.monthly.reduce((sum, item) => sum + item.revenue, 0)
  const totalExpenses = mockData.revenue.monthly.reduce((sum, item) => sum + item.expenses, 0)
  const totalProfit = totalRevenue - totalExpenses

  const totalProperties = mockData.propertyPerformance.length
  const totalUnits = mockData.propertyPerformance.reduce((sum, prop) => sum + prop.units, 0)
  const avgOccupancy = mockData.propertyPerformance.reduce((sum, prop) => sum + prop.occupancy, 0) / totalProperties

  const exportData = () => {
    const dataStr = JSON.stringify(mockData, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = "analytics-report.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive insights into your property management performance</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">Last Month</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportData}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
            <div className="flex items-center gap-1 text-sm">
              {revenueGrowth >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={revenueGrowth >= 0 ? "text-green-500" : "text-red-500"}>
                {Math.abs(revenueGrowth).toFixed(1)}%
              </span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Occupancy Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentOccupancy}%</div>
            <div className="flex items-center gap-1 text-sm">
              {occupancyGrowth >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={occupancyGrowth >= 0 ? "text-green-500" : "text-red-500"}>
                {Math.abs(occupancyGrowth).toFixed(1)}%
              </span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              Total Properties
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalProperties}</div>
            <div className="text-sm text-muted-foreground">{totalUnits} total units</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Net Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalProfit)}</div>
            <div className="text-sm text-muted-foreground">
              {((totalProfit / totalRevenue) * 100).toFixed(1)}% profit margin
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="financial" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="occupancy">Occupancy</TabsTrigger>
          <TabsTrigger value="properties">Properties</TabsTrigger>
          <TabsTrigger value="tenants">Tenants</TabsTrigger>
          <TabsTrigger value="rentals">Room Rentals</TabsTrigger>
        </TabsList>

        {/* Financial Analytics */}
        <TabsContent value="financial" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Revenue vs Expenses</CardTitle>
                <CardDescription>Monthly financial performance over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mockData.revenue.monthly}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" />
                    <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Profit Trend</CardTitle>
                <CardDescription>Net profit growth over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={mockData.revenue.monthly}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Area type="monotone" dataKey="profit" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Payment Status Distribution</CardTitle>
              <CardDescription>Current payment status across all tenants</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={mockData.paymentStatus}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {mockData.paymentStatus.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-4">
                  {mockData.paymentStatus.map((status, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: status.color }} />
                        <span className="text-sm font-medium">{status.name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold">{status.value}%</div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round((status.value / 100) * totalUnits)} units
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Occupancy Analytics */}
        <TabsContent value="occupancy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Occupancy Rate Trend</CardTitle>
              <CardDescription>Monthly occupancy rates and unit counts</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={mockData.occupancy}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" domain={[0, 100]} />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="rate"
                    stroke="#3b82f6"
                    strokeWidth={3}
                    name="Occupancy Rate (%)"
                  />
                  <Bar yAxisId="right" dataKey="units" fill="#22c55e" name="Occupied Units" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Occupancy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgOccupancy.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">Across all properties</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Occupied Units</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{Math.round((avgOccupancy / 100) * totalUnits)}</div>
                <p className="text-xs text-muted-foreground">Out of {totalUnits} total units</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Vacant Units</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalUnits - Math.round((avgOccupancy / 100) * totalUnits)}</div>
                <p className="text-xs text-muted-foreground">Available for rent</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Property Performance */}
        <TabsContent value="properties" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Property Performance Comparison</CardTitle>
              <CardDescription>Revenue and occupancy rates by property</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={mockData.propertyPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="property" angle={-45} textAnchor="end" height={100} />
                  <YAxis yAxisId="left" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "Revenue") return formatCurrency(Number(value))
                      if (name === "Occupancy") return `${value}%`
                      return value
                    }}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="revenue" fill="#3b82f6" name="Revenue" />
                  <Line yAxisId="right" type="monotone" dataKey="occupancy" stroke="#22c55e" name="Occupancy %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {mockData.propertyPerformance.map((property, index) => (
              <Card key={index}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium truncate">{property.property}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Revenue</p>
                    <p className="text-lg font-bold">{formatCurrency(property.revenue)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Occupancy</p>
                    <div className="flex items-center gap-2">
                      <p className="text-lg font-bold">{property.occupancy}%</p>
                      <Badge variant={property.occupancy >= 90 ? "default" : "secondary"}>
                        {property.occupancy >= 90 ? "Excellent" : "Good"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Units</p>
                    <p className="text-sm">{property.units} total</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Tenant Analytics */}
        <TabsContent value="tenants" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Tenant Duration Distribution</CardTitle>
                <CardDescription>Breakdown of tenants by length of stay</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={mockData.tenantAnalytics}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="count"
                      label={({ category, percentage }) => `${category}: ${percentage}%`}
                    >
                      {mockData.tenantAnalytics.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={["#3b82f6", "#22c55e", "#f59e0b"][index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tenant Retention Insights</CardTitle>
                <CardDescription>Key metrics about tenant relationships</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockData.tenantAnalytics.map((category, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div>
                      <p className="font-medium">{category.category}</p>
                      <p className="text-sm text-muted-foreground">{category.count} tenants</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{category.percentage}%</p>
                      <Badge variant={index === 0 ? "default" : index === 1 ? "secondary" : "outline"}>
                        {index === 0 ? "Stable" : index === 1 ? "Growing" : "New"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Tenure</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18.5</div>
                <p className="text-xs text-muted-foreground">months per tenant</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">87%</div>
                <p className="text-xs text-muted-foreground">yearly retention</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">New Tenants</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">this month</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Room Rentals Analytics */}
        <TabsContent value="rentals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Room Rental Performance</CardTitle>
              <CardDescription>Monthly booking trends and revenue</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={mockData.roomRentals}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "Revenue") return formatCurrency(Number(value))
                      return value
                    }}
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="revenue" fill="#3b82f6" name="Revenue" />
                  <Line yAxisId="right" type="monotone" dataKey="bookings" stroke="#22c55e" name="Bookings" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {mockData.roomRentals.reduce((sum, item) => sum + item.bookings, 0)}
                </div>
                <p className="text-xs text-muted-foreground">Last 6 months</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Average Stay</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {(
                    mockData.roomRentals.reduce((sum, item) => sum + item.avgStay, 0) / mockData.roomRentals.length
                  ).toFixed(1)}
                </div>
                <p className="text-xs text-muted-foreground">days per booking</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Monthly Growth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">+15.2%</div>
                <p className="text-xs text-muted-foreground">booking increase</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Revenue Share</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18%</div>
                <p className="text-xs text-muted-foreground">of total revenue</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
