"use client"

import { useRouter } from "next/navigation"
import { TenantDialog } from "@/components/tenants/tenant-dialog"
import { toast } from "react-hot-toast"

export default function NewTenantPage() {
  const router = useRouter()

  const handleCreateTenant = (tenantData: any) => {
    // TODO: Implement actual tenant creation
    console.log("Creating tenant:", tenantData)
    toast.success("Tenant created successfully!")
    router.push("/dashboard/tenants")
  }

  return (
    <TenantDialog
      open={true}
      onOpenChange={(open) => {
        if (!open) router.push("/dashboard/tenants")
      }}
      onSubmit={handleCreateTenant}
      onClose={() => router.push("/dashboard/tenants")}
    />
  )
}
