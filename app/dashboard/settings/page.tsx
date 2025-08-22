"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Palette, Bell, Database, Globe, Shield, Calendar, DollarSign, Download } from "lucide-react"
import { toast } from "react-hot-toast"
import Link from "next/link"

interface UserSettings {
  theme: "light" | "dark" | "system"
  language: string
  timezone: string
  currency: string
  dateFormat: string
  itemsPerPage: number
  rentSettings: {
    defaultDueDate: number // Day of month (1-31)
    gracePeriodDays: number
    lateFeesEnabled: boolean
    lateFeeAmount: number
    lateFeeType: "fixed" | "percentage"
    reminderDaysBefore: number
  }
  notifications: {
    email: boolean
    push: boolean
    sms: boolean
    paymentReminders: boolean
    overdueAlerts: boolean
    systemUpdates: boolean
    newTenantAlerts: boolean
    maintenanceRequests: boolean
  }
  privacy: {
    profileVisibility: "public" | "private"
    dataSharing: boolean
    analytics: boolean
  }
  backup: {
    autoBackup: boolean
    backupFrequency: "daily" | "weekly" | "monthly"
    retentionPeriod: number
  }
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings>(() => {
    // Load settings from localStorage
    if (typeof window !== "undefined") {
      const savedSettings = localStorage.getItem("userSettings")
      if (savedSettings) {
        return JSON.parse(savedSettings)
      }
    }
    return {
      theme: "light",
      language: "en",
      timezone: "Africa/Kampala",
      currency: "UGX",
      dateFormat: "DD/MM/YYYY",
      itemsPerPage: 10,
      rentSettings: {
        defaultDueDate: 1,
        gracePeriodDays: 3,
        lateFeesEnabled: false,
        lateFeeAmount: 50000,
        lateFeeType: "fixed",
        reminderDaysBefore: 3,
      },
      notifications: {
        email: true,
        push: true,
        sms: false,
        paymentReminders: true,
        overdueAlerts: true,
        systemUpdates: false,
        newTenantAlerts: true,
        maintenanceRequests: true,
      },
      privacy: {
        profileVisibility: "private",
        dataSharing: false,
        analytics: true,
      },
      backup: {
        autoBackup: true,
        backupFrequency: "weekly",
        retentionPeriod: 30,
      },
    }
  })

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("userSettings", JSON.stringify(settings))
  }, [settings])

  // Apply theme changes
  useEffect(() => {
    const root = document.documentElement
    if (settings.theme === "dark") {
      root.classList.add("dark")
    } else if (settings.theme === "light") {
      root.classList.remove("dark")
    } else {
      // System theme
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      if (mediaQuery.matches) {
        root.classList.add("dark")
      } else {
        root.classList.remove("dark")
      }
    }
  }, [settings.theme])

  const updateSetting = (path: string, value: any) => {
    setSettings((prev) => {
      const newSettings = { ...prev }
      const keys = path.split(".")
      let current: any = newSettings

      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]]
      }
      current[keys[keys.length - 1]] = value

      return newSettings
    })
    toast.success("Settings updated successfully!")
  }

  const resetSettings = () => {
    const defaultSettings: UserSettings = {
      theme: "light",
      language: "en",
      timezone: "Africa/Kampala",
      currency: "UGX",
      dateFormat: "DD/MM/YYYY",
      itemsPerPage: 10,
      rentSettings: {
        defaultDueDate: 1,
        gracePeriodDays: 3,
        lateFeesEnabled: false,
        lateFeeAmount: 50000,
        lateFeeType: "fixed",
        reminderDaysBefore: 3,
      },
      notifications: {
        email: true,
        push: true,
        sms: false,
        paymentReminders: true,
        overdueAlerts: true,
        systemUpdates: false,
        newTenantAlerts: true,
        maintenanceRequests: true,
      },
      privacy: {
        profileVisibility: "private",
        dataSharing: false,
        analytics: true,
      },
      backup: {
        autoBackup: true,
        backupFrequency: "weekly",
        retentionPeriod: 30,
      },
    }
    setSettings(defaultSettings)
    toast.success("Settings reset to defaults!")
  }

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = "rentflow-settings.json"
    link.click()
    URL.revokeObjectURL(url)
    toast.success("Settings exported successfully!")
  }

  const createManualBackup = () => {
    try {
      // Get all data from localStorage
      const allData = {
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        settings: settings,
        properties: JSON.parse(localStorage.getItem("properties") || "[]"),
        tenants: JSON.parse(localStorage.getItem("tenants") || "[]"),
        payments: JSON.parse(localStorage.getItem("payments") || "[]"),
        roomRentals: JSON.parse(localStorage.getItem("roomRentals") || "[]"),
        notifications: JSON.parse(localStorage.getItem("notifications") || "[]"),
        userPreferences: JSON.parse(localStorage.getItem("userPreferences") || "{}"),
      }

      // Save backup to localStorage with timestamp
      const backupKey = `backup_${Date.now()}`
      localStorage.setItem(backupKey, JSON.stringify(allData))

      // Keep only recent backups based on retention period
      const retentionMs = settings.backup.retentionPeriod * 24 * 60 * 60 * 1000
      const cutoffTime = Date.now() - retentionMs

      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("backup_")) {
          const timestamp = Number.parseInt(key.split("_")[1])
          if (timestamp < cutoffTime) {
            localStorage.removeItem(key)
          }
        }
      })

      // Download backup file
      const dataStr = JSON.stringify(allData, null, 2)
      const dataBlob = new Blob([dataStr], { type: "application/json" })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement("a")
      link.href = url
      link.download = `rentflow-backup-${new Date().toISOString().split("T")[0]}.json`
      link.click()
      URL.revokeObjectURL(url)

      toast.success("Manual backup created successfully!")
    } catch (error) {
      toast.error("Failed to create backup")
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-UG", {
      style: "currency",
      currency: "UGX",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Customize your RentFlow experience</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportSettings}>
            Export Settings
          </Button>
          <Button variant="outline" onClick={resetSettings}>
            Reset to Defaults
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs defaultValue="appearance" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Appearance</span>
          </TabsTrigger>
          <TabsTrigger value="rent" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            <span className="hidden sm:inline">Rent</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="privacy" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Privacy</span>
          </TabsTrigger>
          <TabsTrigger value="regional" className="flex items-center gap-2">
            <Globe className="h-4 w-4" />
            <span className="hidden sm:inline">Regional</span>
          </TabsTrigger>
          <TabsTrigger value="backup" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Backup</span>
          </TabsTrigger>
        </TabsList>

        {/* Appearance Settings */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance & Display</CardTitle>
              <CardDescription>Customize how RentFlow looks and feels</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="theme">Theme</Label>
                <Select value={settings.theme} onValueChange={(value) => updateSetting("theme", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">Choose your preferred color scheme</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="itemsPerPage">Items Per Page</Label>
                <Select
                  value={settings.itemsPerPage.toString()}
                  onValueChange={(value) => updateSetting("itemsPerPage", Number.parseInt(value))}
                >
                  <SelectTrigger>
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
                <p className="text-sm text-muted-foreground">Default number of items to show in lists</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rent">
          <Card>
            <CardHeader>
              <CardTitle>Rent Management Settings</CardTitle>
              <CardDescription>Configure rent due dates, late fees, and payment reminders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Payment Schedule
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="defaultDueDate">Default Due Date</Label>
                    <Select
                      value={settings.rentSettings.defaultDueDate.toString()}
                      onValueChange={(value) => updateSetting("rentSettings.defaultDueDate", Number.parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                          <SelectItem key={day} value={day.toString()}>
                            {day}
                            {day === 1 ? "st" : day === 2 ? "nd" : day === 3 ? "rd" : "th"} of each month
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">Default day of the month when rent is due</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gracePeriodDays">Grace Period (Days)</Label>
                    <Select
                      value={settings.rentSettings.gracePeriodDays.toString()}
                      onValueChange={(value) => updateSetting("rentSettings.gracePeriodDays", Number.parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">No grace period</SelectItem>
                        <SelectItem value="1">1 day</SelectItem>
                        <SelectItem value="3">3 days</SelectItem>
                        <SelectItem value="5">5 days</SelectItem>
                        <SelectItem value="7">7 days</SelectItem>
                        <SelectItem value="10">10 days</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">Days after due date before marking as overdue</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reminderDaysBefore">Payment Reminders</Label>
                    <Select
                      value={settings.rentSettings.reminderDaysBefore.toString()}
                      onValueChange={(value) =>
                        updateSetting("rentSettings.reminderDaysBefore", Number.parseInt(value))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 day before</SelectItem>
                        <SelectItem value="3">3 days before</SelectItem>
                        <SelectItem value="5">5 days before</SelectItem>
                        <SelectItem value="7">7 days before</SelectItem>
                        <SelectItem value="14">14 days before</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">
                      Send payment reminders this many days before due date
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Late Fees</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="late-fees-enabled">Enable Late Fees</Label>
                      <p className="text-sm text-muted-foreground">Automatically apply late fees to overdue payments</p>
                    </div>
                    <Switch
                      id="late-fees-enabled"
                      checked={settings.rentSettings.lateFeesEnabled}
                      onCheckedChange={(checked) => updateSetting("rentSettings.lateFeesEnabled", checked)}
                    />
                  </div>

                  {settings.rentSettings.lateFeesEnabled && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4 border-l-2 border-muted">
                      <div className="space-y-2">
                        <Label htmlFor="lateFeeType">Late Fee Type</Label>
                        <Select
                          value={settings.rentSettings.lateFeeType}
                          onValueChange={(value) => updateSetting("rentSettings.lateFeeType", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="fixed">Fixed Amount</SelectItem>
                            <SelectItem value="percentage">Percentage of Rent</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lateFeeAmount">
                          {settings.rentSettings.lateFeeType === "fixed" ? "Late Fee Amount" : "Late Fee Percentage"}
                        </Label>
                        <Input
                          id="lateFeeAmount"
                          type="number"
                          value={settings.rentSettings.lateFeeAmount}
                          onChange={(e) =>
                            updateSetting("rentSettings.lateFeeAmount", Number.parseInt(e.target.value) || 0)
                          }
                          placeholder={settings.rentSettings.lateFeeType === "fixed" ? "50000" : "5"}
                        />
                        <p className="text-sm text-muted-foreground">
                          {settings.rentSettings.lateFeeType === "fixed"
                            ? `Current: ${formatCurrency(settings.rentSettings.lateFeeAmount)}`
                            : `Current: ${settings.rentSettings.lateFeeAmount}% of monthly rent`}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Control how and when you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Notification Channels</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="email-notifications">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                    </div>
                    <Switch
                      id="email-notifications"
                      checked={settings.notifications.email}
                      onCheckedChange={(checked) => updateSetting("notifications.email", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="push-notifications">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
                    </div>
                    <Switch
                      id="push-notifications"
                      checked={settings.notifications.push}
                      onCheckedChange={(checked) => updateSetting("notifications.push", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="sms-notifications">SMS Notifications</Label>
                      <p className="text-sm text-muted-foreground">Receive notifications via SMS</p>
                    </div>
                    <Switch
                      id="sms-notifications"
                      checked={settings.notifications.sms}
                      onCheckedChange={(checked) => updateSetting("notifications.sms", checked)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Notification Types</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="payment-reminders">Payment Reminders</Label>
                      <p className="text-sm text-muted-foreground">Notify about upcoming rent payments</p>
                    </div>
                    <Switch
                      id="payment-reminders"
                      checked={settings.notifications.paymentReminders}
                      onCheckedChange={(checked) => updateSetting("notifications.paymentReminders", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="overdue-alerts">Overdue Alerts</Label>
                      <p className="text-sm text-muted-foreground">Notify about overdue payments</p>
                    </div>
                    <Switch
                      id="overdue-alerts"
                      checked={settings.notifications.overdueAlerts}
                      onCheckedChange={(checked) => updateSetting("notifications.overdueAlerts", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="new-tenant-alerts">New Tenant Alerts</Label>
                      <p className="text-sm text-muted-foreground">Notify when new tenants are added</p>
                    </div>
                    <Switch
                      id="new-tenant-alerts"
                      checked={settings.notifications.newTenantAlerts}
                      onCheckedChange={(checked) => updateSetting("notifications.newTenantAlerts", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="maintenance-requests">Maintenance Requests</Label>
                      <p className="text-sm text-muted-foreground">Notify about maintenance requests</p>
                    </div>
                    <Switch
                      id="maintenance-requests"
                      checked={settings.notifications.maintenanceRequests}
                      onCheckedChange={(checked) => updateSetting("notifications.maintenanceRequests", checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="system-updates">System Updates</Label>
                      <p className="text-sm text-muted-foreground">Notify about system updates and maintenance</p>
                    </div>
                    <Switch
                      id="system-updates"
                      checked={settings.notifications.systemUpdates}
                      onCheckedChange={(checked) => updateSetting("notifications.systemUpdates", checked)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Settings */}
        <TabsContent value="privacy">
          <Card>
            <CardHeader>
              <CardTitle>Privacy & Security</CardTitle>
              <CardDescription>Control your privacy and data sharing preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="profile-visibility">Profile Visibility</Label>
                    <p className="text-sm text-muted-foreground">Control who can see your profile</p>
                  </div>
                  <Select
                    value={settings.privacy.profileVisibility}
                    onValueChange={(value) => updateSetting("privacy.profileVisibility", value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="data-sharing">Data Sharing</Label>
                    <p className="text-sm text-muted-foreground">Share anonymized data to improve the service</p>
                  </div>
                  <Switch
                    id="data-sharing"
                    checked={settings.privacy.dataSharing}
                    onCheckedChange={(checked) => updateSetting("privacy.dataSharing", checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="analytics">Analytics</Label>
                    <p className="text-sm text-muted-foreground">Allow usage analytics to improve your experience</p>
                  </div>
                  <Switch
                    id="analytics"
                    checked={settings.privacy.analytics}
                    onCheckedChange={(checked) => updateSetting("privacy.analytics", checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Regional Settings */}
        <TabsContent value="regional">
          <Card>
            <CardHeader>
              <CardTitle>Regional Settings</CardTitle>
              <CardDescription>Configure language, timezone, and formatting preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={settings.language} onValueChange={(value) => updateSetting("language", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="sw">Swahili</SelectItem>
                      <SelectItem value="lg">Luganda</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  <Select value={settings.timezone} onValueChange={(value) => updateSetting("timezone", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Africa/Kampala">Africa/Kampala (EAT)</SelectItem>
                      <SelectItem value="Africa/Nairobi">Africa/Nairobi (EAT)</SelectItem>
                      <SelectItem value="UTC">UTC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={settings.currency} onValueChange={(value) => updateSetting("currency", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="UGX">Uganda Shilling (UGX)</SelectItem>
                      <SelectItem value="KES">Kenyan Shilling (KES)</SelectItem>
                      <SelectItem value="USD">US Dollar (USD)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dateFormat">Date Format</Label>
                  <Select value={settings.dateFormat} onValueChange={(value) => updateSetting("dateFormat", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Backup Settings */}
        <TabsContent value="backup">
          <Card>
            <CardHeader>
              <CardTitle>Backup & Data Management</CardTitle>
              <CardDescription>Configure automatic backups, data retention, and restore options</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="auto-backup">Automatic Backup</Label>
                    <p className="text-sm text-muted-foreground">Automatically backup your data</p>
                  </div>
                  <Switch
                    id="auto-backup"
                    checked={settings.backup.autoBackup}
                    onCheckedChange={(checked) => updateSetting("backup.autoBackup", checked)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="backup-frequency">Backup Frequency</Label>
                  <Select
                    value={settings.backup.backupFrequency}
                    onValueChange={(value) => updateSetting("backup.backupFrequency", value)}
                    disabled={!settings.backup.autoBackup}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="retention-period">Retention Period (days)</Label>
                  <Select
                    value={settings.backup.retentionPeriod.toString()}
                    onValueChange={(value) => updateSetting("backup.retentionPeriod", Number.parseInt(value))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="pt-4 border-t space-y-4">
                <h4 className="font-medium">Backup Actions</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Button variant="outline" className="w-full bg-transparent" onClick={createManualBackup}>
                    <Download className="h-4 w-4 mr-2" />
                    Create Manual Backup
                  </Button>
                  <Link href="/dashboard/backup" className="w-full">
                    <Button variant="outline" className="w-full bg-transparent">
                      <Database className="h-4 w-4 mr-2" />
                      Manage Backups
                    </Button>
                  </Link>
                </div>
                <p className="text-sm text-muted-foreground">
                  Manual backups are automatically downloaded and saved locally. Use "Manage Backups" to restore from
                  previous backups.
                </p>
              </div>

              <div className="pt-4 border-t space-y-4">
                <h4 className="font-medium text-destructive">Danger Zone</h4>
                <div className="p-4 border border-destructive/20 rounded-lg bg-destructive/5">
                  <div className="space-y-3">
                    <div>
                      <h5 className="font-medium">Reset All Data</h5>
                      <p className="text-sm text-muted-foreground">
                        This will permanently delete all properties, tenants, payments, and room rentals. This action
                        cannot be undone.
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (confirm("Are you sure you want to reset all data? This action cannot be undone.")) {
                          // Clear all data
                          localStorage.removeItem("properties")
                          localStorage.removeItem("tenants")
                          localStorage.removeItem("payments")
                          localStorage.removeItem("roomRentals")
                          localStorage.removeItem("notifications")

                          // Keep settings and user preferences
                          toast.success("All data has been reset successfully!")
                          window.location.reload()
                        }
                      }}
                    >
                      Reset All Data
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
