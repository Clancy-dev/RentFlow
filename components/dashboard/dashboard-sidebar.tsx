"use client"

import type React from "react"
import { useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Bell,
  User,
  LogOut,
  ChevronDown,
  ChevronRight,
  Home,
  UserPlus,
  Receipt,
  BarChart3,
  Settings,
  PieChart,
  Bed,
  Calendar,
  Clock,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardSidebarProps {
  collapsed: boolean
  isMobile?: boolean
  sidebarOpen?: boolean
  onClose?: () => void
}

interface NavItem {
  title: string
  href?: string
  icon: React.ComponentType<{ className?: string }>
  children?: NavItem[]
}

const navItems: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Properties",
    icon: Building2,
    children: [
      { title: "All Properties", href: "/dashboard/properties", icon: Home },
      { title: "Add Property", href: "/dashboard/properties/new", icon: Building2 },
    ],
  },
  {
    title: "Tenants",
    icon: Users,
    children: [
      { title: "All Tenants", href: "/dashboard/tenants", icon: Users },
      { title: "Add Tenant", href: "/dashboard/tenants/new", icon: UserPlus },
    ],
  },
  {
    title: "Room Rentals",
    icon: Bed,
    children: [
      { title: "All Rentals", href: "/dashboard/room-rentals", icon: Bed },
      { title: "Add Rental", href: "/dashboard/room-rentals/new", icon: Calendar },
      { title: "Overdue Rentals", href: "/dashboard/room-rentals/overdue", icon: Clock },
    ],
  },
  {
    title: "Rent Tracking",
    icon: CreditCard,
    children: [
      { title: "Payments", href: "/dashboard/payments", icon: Receipt },
      { title: "Record Payment", href: "/dashboard/payments/new", icon: CreditCard },
      { title: "Reports", href: "/dashboard/reports", icon: BarChart3 },
    ],
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: PieChart,
  },
  {
    title: "Notifications",
    href: "/dashboard/notifications",
    icon: Bell,
  },
]

export function DashboardSidebar({ collapsed, isMobile, sidebarOpen, onClose }: DashboardSidebarProps) {
  const pathname = usePathname()
  const [openItems, setOpenItems] = useState<string[]>(["Properties", "Tenants", "Room Rentals", "Rent Tracking"])

  const toggleItem = (title: string) => {
    setOpenItems((prev) => (prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]))
  }

  const handleLinkClick = () => {
    if (isMobile && onClose) {
      onClose()
    }
  }

  const NavItemComponent = ({ item, level = 0 }: { item: NavItem; level?: number }) => {
    const isActive = pathname === item.href
    const isOpen = openItems.includes(item.title)
    const hasChildren = item.children && item.children.length > 0

    if (hasChildren) {
      return (
        <Collapsible open={isOpen} onOpenChange={() => toggleItem(item.title)}>
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className={cn("w-full justify-start h-10 px-3", level > 0 && "ml-4", collapsed && "px-2 justify-center")}
            >
              <item.icon className={cn("h-4 w-4", collapsed ? "" : "mr-2")} />
              {!collapsed && (
                <>
                  <span className="flex-1 text-left">{item.title}</span>
                  {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </>
              )}
            </Button>
          </CollapsibleTrigger>
          {!collapsed && (
            <CollapsibleContent className="space-y-1">
              {item.children?.map((child) => (
                <NavItemComponent key={child.title} item={child} level={level + 1} />
              ))}
            </CollapsibleContent>
          )}
        </Collapsible>
      )
    }

    return (
      <Link href={item.href || "#"} onClick={handleLinkClick}>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start h-10 px-3",
            level > 0 && "ml-4",
            collapsed && "px-2 justify-center",
            isActive && "bg-primary/10 text-primary border-r-2 border-primary",
          )}
        >
          <item.icon className={cn("h-4 w-4", collapsed ? "" : "mr-2")} />
          {!collapsed && <span className="text-left">{item.title}</span>}
        </Button>
      </Link>
    )
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-16 h-[calc(100vh-4rem)] bg-sidebar border-r transition-all duration-300",
        isMobile ? "z-40" : "z-30",
        isMobile && !sidebarOpen && "-translate-x-full",
        isMobile && sidebarOpen && "translate-x-0",
        !isMobile && (collapsed ? "w-16" : "w-64"),
        isMobile && "w-64",
      )}
    >
      <div className="flex flex-col h-full">
        {isMobile && sidebarOpen && (
          <div className="flex justify-end p-4 border-b">
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavItemComponent key={item.title} item={item} />
          ))}
        </nav>

        {/* User Section at Bottom */}
        <div className="p-4 border-t">
          {!collapsed ? (
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="/diverse-user-avatars.png" alt="User" />
                  <AvatarFallback>JD</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">Clancy</p>
                  <p className="text-xs text-muted-foreground truncate">Property Manager</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Link href="/dashboard/profile" className="flex-1" onClick={handleLinkClick}>
                  <Button variant="ghost" size="sm" className="w-full">
                    <User className="h-4 w-4 mr-2" />
                    Profile
                  </Button>
                </Link>
                <Link href="/dashboard/settings" onClick={handleLinkClick}>
                  <Button variant="ghost" size="sm">
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Link href="/dashboard/profile" onClick={handleLinkClick}>
                <Button variant="ghost" size="sm" className="w-full p-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/diverse-user-avatars.png" alt="User" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                </Button>
              </Link>
              <Button variant="ghost" size="sm" className="w-full p-2 text-destructive hover:text-destructive">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
