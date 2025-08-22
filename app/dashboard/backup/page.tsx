"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Download, Upload, RotateCcw, Trash2, Calendar, Database, AlertTriangle } from "lucide-react"
import { toast } from "react-hot-toast"

interface BackupData {
  timestamp: string
  version: string
  settings: any
  properties: any[]
  tenants: any[]
  payments: any[]
  roomRentals: any[]
  notifications: any[]
  userPreferences: any
}

interface BackupItem {
  key: string
  timestamp: number
  data: BackupData
  size: string
}

export default function BackupPage() {
  const [backups, setBackups] = useState<BackupItem[]>([])
  const [selectedBackup, setSelectedBackup] = useState<BackupItem | null>(null)
  const [restoreDialogOpen, setRestoreDialogOpen] = useState(false)

  useEffect(() => {
    loadBackups()
  }, [])

  const loadBackups = () => {
    const backupItems: BackupItem[] = []

    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("backup_")) {
        try {
          const data = JSON.parse(localStorage.getItem(key) || "{}")
          const timestamp = Number.parseInt(key.split("_")[1])
          const size = new Blob([localStorage.getItem(key) || ""]).size

          backupItems.push({
            key,
            timestamp,
            data,
            size: formatFileSize(size),
          })
        } catch (error) {
          console.error("Error loading backup:", key, error)
        }
      }
    })

    // Sort by timestamp (newest first)
    backupItems.sort((a, b) => b.timestamp - a.timestamp)
    setBackups(backupItems)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString()
  }

  const downloadBackup = (backup: BackupItem) => {
    try {
      const dataStr = JSON.stringify(backup.data, null, 2)
      const dataBlob = new Blob([dataStr], { type: "application/json" })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement("a")
      link.href = url
      link.download = `rentflow-backup-${new Date(backup.timestamp).toISOString().split("T")[0]}.json`
      link.click()
      URL.revokeObjectURL(url)
      toast.success("Backup downloaded successfully!")
    } catch (error) {
      toast.error("Failed to download backup")
    }
  }

  const deleteBackup = (backup: BackupItem) => {
    if (confirm("Are you sure you want to delete this backup?")) {
      localStorage.removeItem(backup.key)
      loadBackups()
      toast.success("Backup deleted successfully!")
    }
  }

  const restoreFromBackup = (backup: BackupItem) => {
    try {
      // Restore all data
      localStorage.setItem("userSettings", JSON.stringify(backup.data.settings))
      localStorage.setItem("properties", JSON.stringify(backup.data.properties))
      localStorage.setItem("tenants", JSON.stringify(backup.data.tenants))
      localStorage.setItem("payments", JSON.stringify(backup.data.payments))
      localStorage.setItem("roomRentals", JSON.stringify(backup.data.roomRentals))
      localStorage.setItem("notifications", JSON.stringify(backup.data.notifications))
      localStorage.setItem("userPreferences", JSON.stringify(backup.data.userPreferences))

      toast.success("Data restored successfully! Refreshing page...")
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      toast.error("Failed to restore backup")
    }
  }

  const importBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target?.result as string)

        // Validate backup structure
        if (!backupData.timestamp || !backupData.version) {
          throw new Error("Invalid backup file format")
        }

        // Save imported backup
        const backupKey = `backup_imported_${Date.now()}`
        localStorage.setItem(backupKey, JSON.stringify(backupData))

        loadBackups()
        toast.success("Backup imported successfully!")
      } catch (error) {
        toast.error("Invalid backup file format")
      }
    }
    reader.readAsText(file)
  }

  const getBackupStats = (data: BackupData) => {
    return {
      properties: data.properties?.length || 0,
      tenants: data.tenants?.length || 0,
      payments: data.payments?.length || 0,
      roomRentals: data.roomRentals?.length || 0,
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Backup Management</h1>
          <p className="text-muted-foreground">Manage your data backups and restore points</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Input
              type="file"
              accept=".json"
              onChange={importBackup}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Import Backup
            </Button>
          </div>
        </div>
      </div>

      {/* Backup List */}
      <div className="space-y-4">
        {backups.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Database className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No backups found</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first backup from the Settings page or import an existing backup file.
              </p>
            </CardContent>
          </Card>
        ) : (
          backups.map((backup) => {
            const stats = getBackupStats(backup.data)
            const isAutomatic = !backup.key.includes("imported")

            return (
              <Card key={backup.key}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {formatDate(backup.timestamp)}
                        {isAutomatic ? (
                          <Badge variant="secondary">Auto</Badge>
                        ) : (
                          <Badge variant="outline">Imported</Badge>
                        )}
                      </CardTitle>
                      <CardDescription>
                        Version {backup.data.version} • {backup.size}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => downloadBackup(backup)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => setSelectedBackup(backup)}>
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <AlertTriangle className="h-5 w-5 text-amber-500" />
                              Restore Backup
                            </DialogTitle>
                            <DialogDescription>
                              This will replace all current data with the backup from{" "}
                              <strong>{formatDate(backup.timestamp)}</strong>. This action cannot be undone.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="py-4">
                            <h4 className="font-medium mb-2">Backup Contents:</h4>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>Properties: {stats.properties}</div>
                              <div>Tenants: {stats.tenants}</div>
                              <div>Payments: {stats.payments}</div>
                              <div>Room Rentals: {stats.roomRentals}</div>
                            </div>
                          </div>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => setSelectedBackup(null)}>
                              Cancel
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => {
                                restoreFromBackup(backup)
                                setSelectedBackup(null)
                              }}
                            >
                              Restore Backup
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteBackup(backup)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span>{stats.properties} Properties</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span>{stats.tenants} Tenants</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <span>{stats.payments} Payments</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span>{stats.roomRentals} Room Rentals</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
