"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProfileImageDialog } from "@/components/profile/profile-image-dialog"
import { User, Lock, Shield, Camera, Edit, Trash2, Eye } from "lucide-react"
import { toast } from "react-hot-toast"

interface ProfileData {
  name: string
  email: string
  phone: string
  role: string
  company: string
  bio: string
}

interface PasswordData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

interface SecurityData {
  securityQuestion: string
  securityAnswer: string
}

const securityQuestions = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What was your mother's maiden name?",
  "What was the name of your first school?",
  "What is your favorite movie?",
]

export default function ProfilePage() {
  const [profileImage, setProfileImage] = useState("/diverse-user-avatars.png")
  const [showImageDialog, setShowImageDialog] = useState(false)
  const [imageAction, setImageAction] = useState<"view" | "edit" | "delete">("view")

  const profileForm = useForm<ProfileData>({
    defaultValues: {
      name: "John Doe",
      email: "john.doe@example.com",
      phone: "+256 700 123 456",
      role: "Property Manager",
      company: "RentFlow Properties",
      bio: "Experienced property manager with over 5 years in the real estate industry.",
    },
  })

  const passwordForm = useForm<PasswordData>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  })

  const securityForm = useForm<SecurityData>({
    defaultValues: {
      securityQuestion: "What was the name of your first pet?",
      securityAnswer: "",
    },
  })

  const handleProfileUpdate = (data: ProfileData) => {
    // TODO: Implement actual profile update
    console.log("Updating profile:", data)
    toast.success("Profile updated successfully!")
  }

  const handlePasswordChange = (data: PasswordData) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("New passwords do not match")
      return
    }

    // TODO: Implement actual password change
    console.log("Changing password")
    toast.success("Password changed successfully!")
    passwordForm.reset()
  }

  const handleSecurityUpdate = (data: SecurityData) => {
    // TODO: Implement actual security question update
    console.log("Updating security question:", data)
    toast.success("Security question updated successfully!")
  }

  const handleImageAction = (action: "view" | "edit" | "delete") => {
    setImageAction(action)
    if (action === "delete") {
      setProfileImage("/diverse-user-avatars.png")
      toast.success("Profile picture removed")
    } else {
      setShowImageDialog(true)
    }
  }

  const handleImageUpload = (imageUrl: string) => {
    setProfileImage(imageUrl)
    toast.success("Profile picture updated!")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences</p>
      </div>

      {/* Profile Image Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Profile Picture
          </CardTitle>
          <CardDescription>Upload and manage your profile picture</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profileImage || "/placeholder.svg"} alt="Profile" />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleImageAction("view")}>
                  <Eye className="h-4 w-4 mr-1" />
                  View
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleImageAction("edit")}>
                  <Edit className="h-4 w-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleImageAction("delete")}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">Recommended: Square image, at least 200x200px, max 5MB</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Settings Tabs */}
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="password" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Password
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Profile Information */}
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Update your personal information and contact details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={profileForm.handleSubmit(handleProfileUpdate)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      placeholder="Enter your full name"
                      {...profileForm.register("name", { required: "Name is required" })}
                    />
                    {profileForm.formState.errors.name && (
                      <p className="text-sm text-destructive">{profileForm.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      {...profileForm.register("email", { required: "Email is required" })}
                    />
                    {profileForm.formState.errors.email && (
                      <p className="text-sm text-destructive">{profileForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" placeholder="+256 700 123 456" {...profileForm.register("phone")} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input id="role" placeholder="Your role/position" {...profileForm.register("role")} />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="company">Company</Label>
                    <Input id="company" placeholder="Company name" {...profileForm.register("company")} />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="bio">Bio</Label>
                    <textarea
                      id="bio"
                      rows={3}
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      placeholder="Tell us about yourself..."
                      {...profileForm.register("bio")}
                    />
                  </div>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => profileForm.reset()}>
                    Reset
                  </Button>
                  <Button type="submit" className="bg-primary hover:bg-primary/90">
                    Update Profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Password Change */}
        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>Update your password to keep your account secure</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={passwordForm.handleSubmit(handlePasswordChange)} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">Current Password *</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      placeholder="Enter current password"
                      {...passwordForm.register("currentPassword", { required: "Current password is required" })}
                    />
                    {passwordForm.formState.errors.currentPassword && (
                      <p className="text-sm text-destructive">
                        {passwordForm.formState.errors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password *</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      placeholder="Enter new password"
                      {...passwordForm.register("newPassword", {
                        required: "New password is required",
                        minLength: { value: 8, message: "Password must be at least 8 characters" },
                      })}
                    />
                    {passwordForm.formState.errors.newPassword && (
                      <p className="text-sm text-destructive">{passwordForm.formState.errors.newPassword.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password *</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Confirm new password"
                      {...passwordForm.register("confirmPassword", { required: "Please confirm your password" })}
                    />
                    {passwordForm.formState.errors.confirmPassword && (
                      <p className="text-sm text-destructive">
                        {passwordForm.formState.errors.confirmPassword.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-muted/20 p-4 rounded-lg">
                  <h4 className="font-medium text-sm mb-2">Password Requirements:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• At least 8 characters long</li>
                    <li>• Include uppercase and lowercase letters</li>
                    <li>• Include at least one number</li>
                    <li>• Include at least one special character</li>
                  </ul>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => passwordForm.reset()}>
                    Clear
                  </Button>
                  <Button type="submit" className="bg-primary hover:bg-primary/90">
                    Change Password
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Security Question</CardTitle>
              <CardDescription>Update your security question for password recovery</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={securityForm.handleSubmit(handleSecurityUpdate)} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="securityQuestion">Security Question *</Label>
                    <Select
                      onValueChange={(value) => securityForm.setValue("securityQuestion", value)}
                      value={securityForm.watch("securityQuestion")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a security question" />
                      </SelectTrigger>
                      <SelectContent>
                        {securityQuestions.map((question, index) => (
                          <SelectItem key={index} value={question}>
                            {question}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="securityAnswer">Security Answer *</Label>
                    <Input
                      id="securityAnswer"
                      placeholder="Enter your answer"
                      {...securityForm.register("securityAnswer", { required: "Security answer is required" })}
                    />
                    {securityForm.formState.errors.securityAnswer && (
                      <p className="text-sm text-destructive">{securityForm.formState.errors.securityAnswer.message}</p>
                    )}
                  </div>
                </div>

                <div className="bg-muted/20 p-4 rounded-lg">
                  <h4 className="font-medium text-sm mb-2">Security Tips:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Choose a question only you know the answer to</li>
                    <li>• Use a memorable but not easily guessable answer</li>
                    <li>• Keep your answer consistent (same capitalization, spelling)</li>
                    <li>• Don't share your security question answer with others</li>
                  </ul>
                </div>

                <div className="flex justify-between pt-4">
                  <Button type="button" variant="outline" onClick={() => securityForm.reset()}>
                    Clear
                  </Button>
                  <Button type="submit" className="bg-primary hover:bg-primary/90">
                    Update Security Question
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Profile Image Dialog */}
      <ProfileImageDialog
        open={showImageDialog}
        onOpenChange={setShowImageDialog}
        action={imageAction}
        currentImage={profileImage}
        onImageUpload={handleImageUpload}
      />
    </div>
  )
}
