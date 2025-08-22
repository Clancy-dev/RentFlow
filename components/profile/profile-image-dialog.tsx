"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Upload, Camera, X } from "lucide-react"
import { toast } from "react-hot-toast"

interface ProfileImageDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  action: "view" | "edit" | "delete"
  currentImage: string
  onImageUpload: (imageUrl: string) => void
}

export function ProfileImageDialog({
  open,
  onOpenChange,
  action,
  currentImage,
  onImageUpload,
}: ProfileImageDialogProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file")
      return
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB")
      return
    }

    // Create preview URL
    const previewUrl = URL.createObjectURL(file)
    setSelectedImage(previewUrl)
  }

  const handleUpload = async () => {
    if (!selectedImage) return

    setUploading(true)
    try {
      // TODO: Implement actual upload to UploadThing
      // For now, we'll simulate the upload and use the preview URL
      await new Promise((resolve) => setTimeout(resolve, 2000)) // Simulate upload delay

      // In a real implementation, you would get the URL back from UploadThing
      const uploadedUrl = selectedImage // This would be the actual uploaded URL

      onImageUpload(uploadedUrl)
      onOpenChange(false)
      setSelectedImage(null)
    } catch (error) {
      toast.error("Failed to upload image. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  const handleCancel = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage)
      setSelectedImage(null)
    }
    onOpenChange(false)
  }

  const getDialogTitle = () => {
    switch (action) {
      case "view":
        return "View Profile Picture"
      case "edit":
        return "Edit Profile Picture"
      case "delete":
        return "Delete Profile Picture"
      default:
        return "Profile Picture"
    }
  }

  const getDialogDescription = () => {
    switch (action) {
      case "view":
        return "Your current profile picture"
      case "edit":
        return "Upload a new profile picture"
      case "delete":
        return "Remove your current profile picture"
      default:
        return ""
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Camera className="h-6 w-6 text-primary" />
            <DialogTitle>{getDialogTitle()}</DialogTitle>
          </div>
          <DialogDescription>{getDialogDescription()}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current/Selected Image Display */}
          <div className="flex justify-center">
            <Avatar className="h-32 w-32">
              <AvatarImage src={selectedImage || currentImage} alt="Profile" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
          </div>

          {action === "edit" && (
            <>
              {/* File Input */}
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />

              {/* Upload Area */}
              <div className="space-y-4">
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 border-dashed"
                  disabled={uploading}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <span className="text-sm">Click to select image</span>
                    <span className="text-xs text-muted-foreground">PNG, JPG, GIF up to 5MB</span>
                  </div>
                </Button>

                {selectedImage && (
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <span className="text-sm">New image selected</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        URL.revokeObjectURL(selectedImage)
                        setSelectedImage(null)
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between">
            <Button variant="outline" onClick={handleCancel} disabled={uploading}>
              {action === "view" ? "Close" : "Cancel"}
            </Button>
            {action === "edit" && (
              <Button
                onClick={handleUpload}
                disabled={!selectedImage || uploading}
                className="bg-primary hover:bg-primary/90"
              >
                {uploading ? "Uploading..." : "Upload Image"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
