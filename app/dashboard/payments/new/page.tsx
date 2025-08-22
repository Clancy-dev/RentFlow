"use client"

import { useRouter } from "next/navigation"
import { PaymentDialog } from "@/components/payments/payment-dialog"
import { toast } from "react-hot-toast"

export default function NewPaymentPage() {
  const router = useRouter()

  const handleCreatePayment = (paymentData: any) => {
    // TODO: Implement actual payment creation
    console.log("Creating payment:", paymentData)
    toast.success("Payment recorded successfully!")
    router.push("/dashboard/payments")
  }

  return (
    <PaymentDialog
      open={true}
      onOpenChange={(open) => {
        if (!open) router.push("/dashboard/payments")
      }}
      onSubmit={handleCreatePayment}
      onClose={() => router.push("/dashboard/payments")}
    />
  )
}
