"use client"

import { useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"

interface AnimatedHeroProps {
  listingCount?: number
}

export function AnimatedHero({ listingCount }: AnimatedHeroProps) {
  const [titleNumber, setTitleNumber] = useState(0)
  const titles = useMemo(
    () => ["affordable", "verified", "modern", "spacious", "convenient"],
    []
  )

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0)
      } else {
        setTitleNumber(titleNumber + 1)
      }
    }, 2000)
    return () => clearTimeout(timeoutId)
  }, [titleNumber, titles])

  return (
    <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center px-4 pb-6 pt-[113px] text-center sm:px-6 sm:pb-8 sm:pt-[121px]">
      <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl lg:text-5xl max-w-3xl">
        <span>Find </span>
        <span className="relative inline-flex justify-center overflow-hidden text-center align-bottom">
          {titles.map((title, index) => (
            <motion.span
              key={index}
              className="absolute whitespace-nowrap font-bold text-blue-300"
              initial={{ opacity: 0, y: 40 }}
              transition={{ type: "spring", stiffness: 50, damping: 15 }}
              animate={
                titleNumber === index
                  ? { y: 0, opacity: 1 }
                  : { y: titleNumber > index ? -60 : 60, opacity: 0 }
              }
            >
              {title}
            </motion.span>
          ))}
          <span className="invisible">{titles[0]}</span>
        </span>
        <span className="ml-2">rentals in Nairobi</span>
      </h1>

      {listingCount != null && listingCount > 0 ? (
        <p className="mt-3 text-lg font-medium text-white/90 sm:text-xl">
          <span className="text-blue-300 font-bold">{listingCount.toLocaleString()}</span> properties listed
        </p>
      ) : (
        <p className="mt-1 max-w-2xl text-base text-white/80 sm:text-lg">
          Real photos. Real prices. No broker fees.
        </p>
      )}
    </div>
  )
}
