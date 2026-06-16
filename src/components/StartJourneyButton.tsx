"use client"

import { useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import RegistrationModal from "@/components/registrationModal"
import { useUserStore } from "@/store/useUserStore"

export default function StartJourneyButton() {
  const [modalOpen, setModalOpen] = useState(false)
  const isLoaded = useUserStore((s) => s.isLoaded)

  return (
    <>
      <AnimatePresence>
        {modalOpen && <RegistrationModal onClose={() => setModalOpen(false)} />}
      </AnimatePresence>
      <Button
        size="lg"
        className="cursor-pointer rounded-xl bg-orange-500 px-7 text-base font-semibold text-white shadow-[0_8px_24px_-8px_rgba(249,115,22,0.5)] transition-all hover:bg-orange-600 hover:shadow-[0_12px_32px_-8px_rgba(249,115,22,0.6)] active:translate-y-px focus-visible:border-orange-500/50 focus-visible:ring-orange-500/50"
        onClick={() => {
          if (isLoaded) {
            document.querySelector("#first-card")?.scrollIntoView({ behavior: "smooth", block: "start" })
          } else {
            setModalOpen(true)
          }
        }}
      >
        Start Your Journey
      </Button>
    </>
  )
}
