"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RoomRentalDialog } from "@/components/room-rentals/room-rental-dialog"
import { toast } from "react-hot-toast"

export default function NewRoomRentalPage() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(true)

  const handleSubmit = (data: any) => {
    // TODO: Implement actual room rental creation
    console.log("Creating room rental:", data)
    toast.success("Room rental created successfully!")
    router.push("/dashboard/room-rentals")
  }

  const handleClose = () => {
    router.push("/dashboard/room-rentals")
  }

  return <RoomRentalDialog open={isOpen} onOpenChange={setIsOpen} onSubmit={handleSubmit} onClose={handleClose} />
}
