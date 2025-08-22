"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Eye, EyeOff, Building2 } from "lucide-react"
import { toast } from "react-hot-toast"

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface LoginForm {
  email: string
  password: string
}

interface SignupForm {
  name: string
  email: string
  password: string
  confirmPassword: string
  securityQuestion: string
  securityAnswer: string
}

interface ForgotPasswordForm {
  email: string
  securityQuestion: string
  securityAnswer: string
  newPassword: string
  confirmPassword: string
}

const securityQuestions = [
  "What was the name of your first pet?",
  "What city were you born in?",
  "What was your mother's maiden name?",
  "What was the name of your first school?",
  "What is your favorite movie?",
]

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [activeTab, setActiveTab] = useState("login")

  const loginForm = useForm<LoginForm>()
  const signupForm = useForm<SignupForm>()
  const forgotPasswordForm = useForm<ForgotPasswordForm>()

  const handleLogin = async (data: LoginForm) => {
    try {
      // TODO: Implement actual authentication
      console.log("Login:", data)
      toast.success("Login successful!")
      onOpenChange(false)
      // Redirect to dashboard
      window.location.href = "/dashboard"
    } catch (error) {
      toast.error("Login failed. Please check your credentials.")
    }
  }

  const handleSignup = async (data: SignupForm) => {
    if (data.password !== data.confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    try {
      // TODO: Implement actual registration
      console.log("Signup:", data)
      toast.success("Account created successfully!")
      setActiveTab("login")
    } catch (error) {
      toast.error("Registration failed. Please try again.")
    }
  }

  const handleForgotPassword = async (data: ForgotPasswordForm) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error("Passwords do not match")
      return
    }

    try {
      // TODO: Implement password reset
      console.log("Reset password:", data)
      toast.success("Password reset successful!")
      setActiveTab("login")
    } catch (error) {
      toast.error("Password reset failed. Please try again.")
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] max-w-md max-h-[95vh] overflow-y-auto">
        <DialogHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Building2 className="h-12 w-12 text-primary" />
          </div>
          <DialogTitle className="text-xl sm:text-2xl">Welcome to RentFlow</DialogTitle>
          <DialogDescription className="text-sm">Manage your properties with confidence</DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-auto">
            <TabsTrigger value="login" className="text-xs sm:text-sm">
              Login
            </TabsTrigger>
            <TabsTrigger value="signup" className="text-xs sm:text-sm">
              Sign Up
            </TabsTrigger>
            <TabsTrigger value="forgot" className="text-xs sm:text-sm">
              Reset
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 mt-6">
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  className="text-sm"
                  {...loginForm.register("email", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className="text-sm pr-10"
                    {...loginForm.register("password", { required: true })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => loginForm.reset()} className="text-sm">
                  Clear
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-sm">
                  Login
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="space-y-4 mt-6">
            <form onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm">
                  Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="Enter your full name"
                  className="text-sm"
                  {...signupForm.register("name", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-email" className="text-sm">
                  Email
                </Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="Enter your email"
                  className="text-sm"
                  {...signupForm.register("email", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-password" className="text-sm">
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    className="text-sm pr-10"
                    {...signupForm.register("password", { required: true })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password" className="text-sm">
                  Confirm Password
                </Label>
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm your password"
                  className="text-sm"
                  {...signupForm.register("confirmPassword", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="security-question" className="text-sm">
                  Security Question
                </Label>
                <Select onValueChange={(value) => signupForm.setValue("securityQuestion", value)}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="Choose a security question" />
                  </SelectTrigger>
                  <SelectContent className="max-h-48">
                    {securityQuestions.map((question, index) => (
                      <SelectItem key={index} value={question} className="text-sm">
                        <span className="truncate">{question}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="security-answer" className="text-sm">
                  Security Answer
                </Label>
                <Input
                  id="security-answer"
                  placeholder="Enter your answer"
                  className="text-sm"
                  {...signupForm.register("securityAnswer", { required: true })}
                />
              </div>
              <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => signupForm.reset()} className="text-sm">
                  Clear
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-sm">
                  Create Account
                </Button>
              </div>
            </form>
          </TabsContent>

          <TabsContent value="forgot" className="space-y-4 mt-6">
            <form onSubmit={forgotPasswordForm.handleSubmit(handleForgotPassword)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="forgot-email" className="text-sm">
                  Email
                </Label>
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="Enter your email"
                  className="text-sm"
                  {...forgotPasswordForm.register("email", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="forgot-security-question" className="text-sm">
                  Security Question
                </Label>
                <Select onValueChange={(value) => forgotPasswordForm.setValue("securityQuestion", value)}>
                  <SelectTrigger className="text-sm">
                    <SelectValue placeholder="Choose your security question" />
                  </SelectTrigger>
                  <SelectContent className="max-h-48">
                    {securityQuestions.map((question, index) => (
                      <SelectItem key={index} value={question} className="text-sm">
                        <span className="truncate">{question}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="forgot-security-answer" className="text-sm">
                  Security Answer
                </Label>
                <Input
                  id="forgot-security-answer"
                  placeholder="Enter your answer"
                  className="text-sm"
                  {...forgotPasswordForm.register("securityAnswer", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password" className="text-sm">
                  New Password
                </Label>
                <Input
                  id="new-password"
                  type="password"
                  placeholder="Enter new password"
                  className="text-sm"
                  {...forgotPasswordForm.register("newPassword", { required: true })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-new-password" className="text-sm">
                  Confirm New Password
                </Label>
                <Input
                  id="confirm-new-password"
                  type="password"
                  placeholder="Confirm new password"
                  className="text-sm"
                  {...forgotPasswordForm.register("confirmPassword", { required: true })}
                />
              </div>
              <div className="flex flex-col sm:flex-row justify-between gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => forgotPasswordForm.reset()} className="text-sm">
                  Clear
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-sm">
                  Reset Password
                </Button>
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
