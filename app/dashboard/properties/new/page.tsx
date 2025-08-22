"use client"

import { useRouter } from "next/navigation"
import { PropertyDialog } from "@/components/properties/property-dialog"
import { toast } from "react-hot-toast"

export default function NewPropertyPage() {
  const router = useRouter()

  const handleCreateProperty = (propertyData: any) => {
    // TODO: Implement actual property creation
    console.log("Creating property:", propertyData)
    toast.success("Property created successfully!")
    router.push("/dashboard/properties")
  }

  return (
    <PropertyDialog
      open={true}
      onOpenChange={(open) => {
        if (!open) router.push("/dashboard/properties")
      }}
      onSubmit={handleCreateProperty}
      onClose={() => router.push("/dashboard/properties")}
    />
  )
}
