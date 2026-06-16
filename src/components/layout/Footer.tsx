import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react"
import { Link } from "react-router-dom"
import { useState, useEffect } from "react"
import { categoriesApi } from "@/api/categories.api"
import type { CategoryTree } from "@/api/categories.api"
import { Logo } from "@/components/shared/Logo"

export function Footer() {
  const [dynamicCategories, setDynamicCategories] = useState<CategoryTree[]>([])

  const ORDER_MAP: Record<string, number> = {
    waste: 0,
    Products: 1,
    machines: 2,
    machinaries: 2,
    services: 3,
    service: 3,
    woods: 4,
    wood: 4,
  }

  useEffect(() => {
    categoriesApi.getTree().then((res) => {
      if (res.success && res.data) {
        const sorted = res.data.slice().sort((a, b) => {
          const nameA = a.name
          const nameB = b.name
          const indexA = ORDER_MAP[nameA] !== undefined ? ORDER_MAP[nameA] : (ORDER_MAP[nameA.toLowerCase()] !== undefined ? ORDER_MAP[nameA.toLowerCase()] : 99)
          const indexB = ORDER_MAP[nameB] !== undefined ? ORDER_MAP[nameB] : (ORDER_MAP[nameB.toLowerCase()] !== undefined ? ORDER_MAP[nameB.toLowerCase()] : 99)
          return indexA - indexB
        })
        setDynamicCategories(sorted)
      }
    })
  }, [])


  return (
    <footer className="relative overflow-hidden border-t border-[#4D8D40]/10 bg-[#F4F7EE] text-[#1A3124]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(77,141,64,0.06),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(26,49,36,0.05),transparent_34%)]" />

      <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-6 rounded-[32px] border border-white/40 bg-white/30 p-8 shadow-[0_26px_60px_-40px_rgba(26,49,36,0.1)] lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs tracking-[0.28em] text-[#2c4738] uppercase">
              Marketplace onboarding
            </p>
            <h2 className="font-serif text-3xl text-[#1A3124] sm:text-4xl">
              Smarter material sourcing and seamless marketplace trading.
            </h2>
            <p className="text-sm leading-7 text-[#1A3124]">
              Rekore enables factories, aggregators, and recyclers to
              efficiently list inventory, discover verified opportunities,
              compare offers, and manage procurement operations through a
              centralized platform designed for the circular economy.
            </p>
          </div>

          <Link
            className="inline-flex h-12 items-center rounded-full border border-[#4D8D40]/30 bg-white px-6 text-sm font-semibold tracking-[0.18em] text-[#1A3124] uppercase transition-colors hover:bg-[#F4F7EE]"
            to="/sell"
          >
            Start selling
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="leading-tight flex flex-col items-center">
                <Logo size="md" />
                <p className="block text-[7.9px] tracking-[0.24em] text-[#1A3124] uppercase">
                  Market place
                </p>
              </div>
            </div>

            <p className="max-w-md text-sm leading-7 text-[#1A3124]">
              A premium marketplace for recyclable materials, industrial
              by-products, and verified circular sourcing across India.
            </p>

            <div className="flex flex-col gap-3 text-sm text-[#1A3124]">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#2c4738]" />
                Erode, Tamil Nadu
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#2c4738]" />
                +91 98941 83516
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#2c4738]" />
                support@rekore.in
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs tracking-[0.28em] text-[#2c4738] uppercase">
              Explore
            </p>
            <div className="grid gap-3 text-sm">
              <Link
                className="transition-colors hover:text-[#1A3124]"
                to="/search"
              >
                Browse marketplace
              </Link>
              <Link
                className="transition-colors hover:text-[#1A3124]"
                to="/sell"
              >
                List material
              </Link>
              <Link
                className="transition-colors hover:text-[#1A3124]"
                to="/account"
              >
                Account
              </Link>
              <Link
                className="transition-colors hover:text-[#1A3124]"
                to="/cart"
              >
                Cart
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs tracking-[0.28em] text-[#2c4738] uppercase">
              Categories
            </p>
            <div className="grid gap-3 text-sm">
              {dynamicCategories.map((category) => (
                <Link
                  className="transition-colors hover:text-[#1A3124]"
                  key={category.id}
                  to={`/search?major=${category.name}`}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs tracking-[0.28em] text-[#2c4738] uppercase">
              Policies
            </p>
            <div className="grid gap-3 text-sm">
              <span className="transition-colors hover:text-[#1A3124]">
                Privacy policy
              </span>
              <span className="transition-colors hover:text-[#1A3124]">
                Terms of service
              </span>
              <span className="transition-colors hover:text-[#1A3124]">
                Seller standards
              </span>
              <span className="transition-colors hover:text-[#1A3124]">
                Support desk
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-[#4D8D40]/10 pt-5 text-sm text-[#1A3124] text-center">
          © {new Date().getFullYear()} Rekore Marketplace. Designed for circular
          trade.
        </div>
      </div>
    </footer>
  )
}
