"use client"

import { useEffect, useState } from "react"
import ArrowToTop from "@/components/ArrowToTop"

export default function ScrollToTopButton() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggle = () => setIsVisible(window.scrollY > 100)
    window.addEventListener("scroll", toggle)
    return () => window.removeEventListener("scroll", toggle)
  }, [])

  return (
    <ArrowToTop
      isVisible={isVisible}
      scrollToTop={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    />
  )
}
