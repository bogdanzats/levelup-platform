"use client"

import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"

type Direction = "up" | "left" | "right"

type RevealOnScrollProps = {
  children: ReactNode
  className?: string
  direction?: Direction
  /** Seconds. Pass increasing values to sibling reveals to create a stagger. */
  delay?: number
}

const OFFSETS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: 16 },
  left: { x: -24, y: 0 },
  right: { x: 24, y: 0 },
}

export default function RevealOnScroll({
  children,
  className,
  direction = "up",
  delay = 0,
}: RevealOnScrollProps) {
  const reducedMotion = useReducedMotion()
  const offset = OFFSETS[direction]

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, x: offset.x, y: offset.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 240, damping: 30, delay }
      }
    >
      {children}
    </motion.div>
  )
}
