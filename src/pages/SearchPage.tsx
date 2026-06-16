import { useEffect, useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { listingsApi } from "@/api/listings.api"

import { ListingCard } from "@/components/listing/ListingCard"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

import { cn } from "@/lib/utils"
import { useAuthStore } from "@/store/auth.store"
import type { Listing } from "@/types"
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  ArrowUpDown,
} from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const PAGE_SIZE = 16
const MAX_VISIBLE_SUBCATS = 4

import { categoriesApi } from "@/api/categories.api"
import type { CategoryTree } from "@/api/categories.api"

type SortOption = "newest" | "price_low" | "price_high"
type ViewMode = "grid" | "list"

export default function SearchPage() {
  const user = useAuthStore((s) => s.user)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const [listings, setListings] = useState<Listing[]>([])
  const [categoriesTree, setCategoriesTree] = useState<CategoryTree[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [totalElements, setTotalElements] = useState(0)
  const [sortBy, setSortBy] = useState<SortOption>("newest")
  const [viewMode, setViewMode] = useState<ViewMode>("grid")

  // Hero Slideshow States
  const [activeSlide, setActiveSlide] = useState(0)
  const [isHovering, setIsHovering] = useState(false)

  // Auto-rotate slideshow every 5 seconds (pause on hover)
  useEffect(() => {
    if (isHovering) return
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 5)
    }, 5000)
    return () => clearInterval(interval)
  }, [isHovering])

  const query = searchParams.get("q")?.trim() || ""
  const categoryParam = searchParams.get("category") || "ALL"
  const subcategoryParam = searchParams.get("subcategory") || ""
  const pageParam = Number.parseInt(searchParams.get("page") || "1", 10)
  const currentPage =
    Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1

  // Compute active majorCategoryParam from categoryParam if not explicitly in URL
  const explicitMajor = searchParams.get("major")
  let majorCategoryParam = "ALL"
  if (explicitMajor) {
    majorCategoryParam = explicitMajor
  } else if (categoryParam !== "ALL") {
    if (["PRODUCTS", "MACHINARIES", "SERVICE"].includes(categoryParam)) {
      majorCategoryParam = categoryParam
    } else {
      majorCategoryParam = "WASTE"
    }
  }

  const ORDER_MAP: Record<string, number> = {
    waste: 0,
    Products: 1,
    products: 1,
    machines: 2,
    machinaries: 2,
    services: 3,
    service: 3,
    woods: 4,
    wood: 4,
  }

  useEffect(() => {
    let isMounted = true
    const fetchTree = async () => {
      try {
        const catRes = await categoriesApi.getTree()
        if (!isMounted) return
        if (catRes.success && catRes.data) {
          const sorted = catRes.data.slice().sort((a, b) => {
            const nameA = a.name
            const nameB = b.name
            const indexA = ORDER_MAP[nameA] !== undefined ? ORDER_MAP[nameA] : (ORDER_MAP[nameA.toLowerCase()] !== undefined ? ORDER_MAP[nameA.toLowerCase()] : 99)
            const indexB = ORDER_MAP[nameB] !== undefined ? ORDER_MAP[nameB] : (ORDER_MAP[nameB.toLowerCase()] !== undefined ? ORDER_MAP[nameB.toLowerCase()] : 99)
            return indexA - indexB
          })
          setCategoriesTree(sorted)
        }
      } catch (err) {
        console.error("Categories API Error:", err)
      }
    }
    fetchTree()
    return () => {
      isMounted = false
    }
  }, [])

  const activeMajorNode = categoriesTree.find(
    (c) => c.name === majorCategoryParam
  )
  const activeSubcategories = activeMajorNode?.children || []

  useEffect(() => {
    let isMounted = true
    const fetchListings = async () => {
      setLoading(true)
      try {
        const response = await listingsApi.search({
          page: currentPage - 1,
          size: PAGE_SIZE,
          keyword: query || undefined,
          wasteCategory:
            majorCategoryParam !== "ALL" ? majorCategoryParam : undefined,
          wasteSubcategory: categoryParam !== "ALL" ? categoryParam : undefined,
          wasteChildCategory: subcategoryParam || undefined,
        })

        if (!isMounted) return
        if (response.success && response.data) {
          let content = response.data.content || []

          // Exclude self listings
          if (user?.userId) {
            content = content.filter(
              (item: any) =>
                String(item.seller?.id || item.sellerId) !== String(user.userId)
            )
          }

          setListings(content)
          setTotalElements(response.data.totalElements)
        }
      } catch {
        setError("Could not load listings. Please try again.")
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    fetchListings()
    return () => {
      isMounted = false
    }
  }, [
    majorCategoryParam,
    categoryParam,
    subcategoryParam,
    currentPage,
    query,
    user?.userId,
  ])

  const sortedListings = [...listings].sort((a, b) => {
    if (sortBy === "price_low") return a.price - b.price
    if (sortBy === "price_high") return b.price - a.price
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const handleMajorClick = (code: string) => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set("major", code)
    if (code === "ALL") {
      nextParams.delete("major")
      nextParams.delete("category")
      nextParams.delete("subcategory")
    } else {
      nextParams.set("category", "ALL")
      nextParams.delete("subcategory")
    }
    nextParams.delete("page")
    setSearchParams(nextParams)
  }

  const handleSubcategoryClick = (code: string) => {
    const nextParams = new URLSearchParams(searchParams)
    if (code === "ALL") {
      nextParams.set("category", "ALL")
    } else {
      nextParams.set("category", code)
    }
    nextParams.delete("subcategory")
    nextParams.delete("page")
    setSearchParams(nextParams)
  }

  const handleClearFilters = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete("major")
    nextParams.delete("category")
    nextParams.delete("subcategory")
    nextParams.delete("page")
    setSearchParams(nextParams)
  }

  return (
    <div className="min-h-screen bg-[#F0F3EF] pb-24 font-sans text-[#1A3124] overflow-x-hidden">
      {/* Hero Slideshow Section */}
      <section 
        className="relative w-full px-6 pt-8 pb-4"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="relative mx-auto max-w-6xl">
          {/* Main Slide Container - FIXED HEIGHT HERE prevents jumping */}
          <div className="relative bg-white pt-10 px-8 pb-12 md:pt-16 md:px-12 md:pb-16 shadow-sm flex flex-col justify-between overflow-hidden h-[500px] md:h-[460px]">
            
            {/* Render Slide Content */}
            <div className="relative w-full flex-1 flex items-center mb-8 h-full">
              
              {/* Slide 0: About Rekore Marketplace */}
              {activeSlide === 0 && (
                <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 md:gap-8 h-full items-center w-full animate-in fade-in duration-500 text-left">
                  <div className="space-y-6 pr-0 md:pr-4">
                    <h2 className="text-[28px] sm:text-[38px] font-serif tracking-normal text-[#2A332C] leading-[1.15]">
                      Sustainable Material Sourcing Across India
                    </h2>
                    <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-[#4A554E] max-w-[600px]">
                      Rekore is India's leading circular economy marketplace for sustainable
                      material sourcing, industrial by products, recyvable materials, and
                      verification's suppliers. We help factories, aggregators, and recycling
                      facilities exchange surplus materials and scrap with absolute
                      confidence.
                    </p>
                    <Button
                      onClick={() => navigate("/sell")}
                      className="h-11 rounded bg-[#4E8B45] text-white px-7 text-[15px] font-normal hover:bg-[#437A3B] transition-colors shadow-none"
                    >
                      Sell a Product
                    </Button>
                  </div>
                  {/* Fixed height image wrapper */}
                  <div className="hidden md:flex justify-end items-center w-full h-[240px] md:h-[300px]">
                    <img src="/src/assets/HR1.jpg" alt="Waste Collection Truck" className="h-full w-full object-contain object-right" />
                  </div>
                </div>
              )}

              {/* Slide 1: TWMF × Rekore */}
              {activeSlide === 1 && (
                <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 md:gap-8 h-full items-center w-full animate-in fade-in duration-500 text-left">
                  <div className="space-y-6 pr-0 md:pr-4">
                    <h2 className="text-[28px] sm:text-[38px] font-serif tracking-normal text-[#2A332C] leading-[1.15]">
                      Connecting Waste Generators & Recycling Industries
                    </h2>
                    <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-[#4A554E] max-w-[600px]">
                      Through the Rekore platform, the Tamil Nadu Waste Management Forum (TWMF) seamlessly connects waste generators, recyclers, industries, and circular economy stakeholders. Together, we accelerate compliant waste governance, resource recovery, and industrial synergy across the state.
                    </p>
                    <a
                      href="https://twmf.org/join-member.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-11 rounded bg-[#4E8B45] text-white px-7 text-[15px] font-normal hover:bg-[#437A3B] transition-colors"
                    >
                      Become a Member
                    </a>
                  </div>
                  <div className="hidden md:flex justify-end items-center w-full h-[240px] md:h-[300px]">
                    <img src="/src/assets/HR2.jpg" alt="Connecting Industries" className="h-full w-full object-contain object-right" />
                  </div>
                </div>
              )}

              {/* Slide 2: TWMF Objectives */}
              {activeSlide === 2 && (
                <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 md:gap-8 h-full items-center w-full animate-in fade-in duration-500 text-left">
                  <div className="space-y-6 pr-0 md:pr-4">
                    <h2 className="text-[28px] sm:text-[38px] font-serif tracking-normal text-[#2A332C] leading-[1.15]">
                      Sustainable Waste Governance & Synergy
                    </h2>
                    <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-[#4A554E] max-w-[600px]">
                      TWMF works with government agencies, industries, and circular economy experts to promote holistic waste management, create resource recovery pathways, and implement industrial synergy. We assist member organizations in achieving compliance and environmental stewardship.
                    </p>
                    <a
                      href="https://twmf.org/objectives.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-11 rounded bg-[#4E8B45] text-white px-7 text-[15px] font-normal hover:bg-[#437A3B] transition-colors"
                    >
                      Learn More
                    </a>
                  </div>
                  <div className="hidden md:flex justify-end items-center w-full h-[240px] md:h-[300px]">
                     <img src="/src/assets/HR3.jpg" alt="Sustainable Governance" className="h-full w-full object-contain object-right" />
                  </div>
                </div>
              )}

              {/* Slide 3: TWMF Membership */}
              {activeSlide === 3 && (
                <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 md:gap-8 h-full items-center w-full animate-in fade-in duration-500 text-left">
                  <div className="space-y-6 pr-0 md:pr-4">
                    <h2 className="text-[28px] sm:text-[38px] font-serif tracking-normal text-[#2A332C] leading-[1.15]">
                      Connect with Circular Economy Leaders
                    </h2>
                    <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-[#4A554E] max-w-[600px]">
                      Join Tamil Nadu's premier network of waste generators, professional recyclers, and policy makers. Gain access to compliant waste governance, synergy matches, and exclusive training programs to elevate your circular business practices.
                    </p>
                    <a
                      href="https://twmf.org/join-member.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-11 rounded bg-[#4E8B45] text-white px-7 text-[15px] font-normal hover:bg-[#437A3B] transition-colors"
                    >
                      Join TWMF today
                    </a>
                  </div>
                  <div className="hidden md:flex justify-end items-center w-full h-[240px] md:h-[300px]">
                    <img src="/src/assets/HR4.jpg" alt="Circular Economy Leaders" className="h-full w-full object-contain object-right" />
                  </div>
                </div>
              )}

              {/* Slide 4: Dynamic TWMF Live Feed */}
              {activeSlide === 4 && (
                <div className="grid md:grid-cols-[1.2fr_0.8fr] gap-6 md:gap-8 h-full items-center w-full animate-in fade-in duration-500 text-left">
                  <div className="space-y-6 pr-0 md:pr-4">
                    <h2 className="text-[28px] sm:text-[38px] font-serif tracking-normal text-[#2A332C] leading-[1.15]">
                      TWMF Live Platform Integration
                    </h2>
                    <p className="text-[14px] sm:text-[15px] font-light leading-relaxed text-[#4A554E] max-w-[600px]">
                      Direct, live view of the Tamil Nadu Waste Management Forum updates. View announcements and news directly from the source to stay compliant and informed.
                    </p>
                    <a
                      href="https://www.twmf.org/index.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center h-11 rounded bg-[#4E8B45] text-white px-7 text-[15px] font-normal hover:bg-[#437A3B] transition-colors"
                    >
                      Open Live Site
                    </a>
                  </div>
                  {/* Fixed height iframe wrapper matching images */}
                  <div className="hidden md:block w-full h-[240px] md:h-[300px] border border-gray-200 overflow-hidden bg-white shadow-sm rounded">
                    <iframe
                      src="https://www.twmf.org/index.html"
                      title="TWMF Live Updates"
                      className="w-full h-full border-none"
                      sandbox="allow-scripts allow-same-origin"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Pagination Dots Center Aligned */}
            <div className="relative z-20 flex justify-center items-center w-full mt-auto">
              <div className="flex gap-2">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    className={cn(
                      "transition-all duration-300 rounded-full",
                      activeSlide === idx 
                        ? "bg-[#4E8B45] w-10 h-3" 
                        : "bg-transparent border border-gray-400 w-3 h-3 hover:border-[#4E8B45]"
                    )}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Search Header */}
      <div className="bg-white text-[#1A3124]">
        <div className="w-full px-6 py-4">
          <div className="flex flex-col gap-6">
            <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between min-w-0">
              {/* Left Column: Heading */}
              <div className="flex shrink-0 items-center justify-center md:justify-start">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#1A3124] capitalize md:text-3xl">
                  {majorCategoryParam !== "ALL"
                    ? `${majorCategoryParam}${
                        categoryParam !== "ALL" ? ` — ${categoryParam}` : ""
                      }`
                    : "Marketplace"}
                </h1>
              </div>

              {/* Center Column: Category Filters (Scrollable, centered) */}
              <div className="scrollbar-hide flex flex-1 min-w-0 items-center overflow-x-auto py-1 md:mx-4">
                <div className="flex flex-row flex-nowrap items-center gap-2 px-1 mx-auto">
                  <Button
                    variant={
                      majorCategoryParam === "ALL" ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => handleMajorClick("ALL")}
                    className={cn(
                      "h-10 shrink-0 rounded-full px-6 text-[11px] font-black tracking-widest uppercase shadow-sm transition-all",
                      majorCategoryParam === "ALL"
                        ? "border-[#4D8D40] bg-[#1A3124] text-white shadow-emerald-900/20"
                        : "border-[#4D8D40]/30 bg-white text-[#1A3124]/85 hover:border-[#4D8D40] hover:bg-[#1A3124]/5 hover:text-[#1A3124]"
                    )}
                  >
                    All Streams
                  </Button>
                  {categoriesTree.map((mcat) => (
                    <Button
                      key={mcat.id}
                      variant={
                        majorCategoryParam === mcat.name
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() => handleMajorClick(mcat.name)}
                      className={cn(
                        "h-10 shrink-0 rounded-full px-6 text-[11px] font-black tracking-widest uppercase shadow-sm transition-all",
                        majorCategoryParam === mcat.name
                          ? "border-[#4D8D40] bg-[#1A3124] text-white shadow-emerald-900/20"
                          : "border-[#4D8D40]/30 bg-white text-[#1A3124]/85 hover:border-[#4D8D40] hover:bg-[#1A3124]/5 hover:text-[#1A3124]"
                      )}
                    >
                      {mcat.name}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Right Column: View mode and Sorting grouped together */}
              <div className="flex shrink-0 items-center justify-center gap-3 md:justify-end">
                <div className="flex h-10 shrink-0 items-center rounded-full border border-[#4D8D40]/30 bg-white p-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-8 w-8 rounded-full transition-all",
                      viewMode === "grid"
                        ? "bg-[#F0F3EF] text-[#1A3124] shadow-sm"
                        : "text-[#4D8D40]"
                    )}
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-8 w-8 rounded-full transition-all",
                      viewMode === "list"
                        ? "bg-[#F0F3EF] text-[#1A3124] shadow-sm"
                        : "text-[#4D8D40]"
                    )}
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>

                {/* Vertical Divider */}
                <div className="h-6 w-px shrink-0 bg-slate-300" />

                <Select
                  value={sortBy}
                  onValueChange={(v) => setSortBy(v as SortOption)}
                >
                  <SelectTrigger className="h-10 w-[180px] rounded-full border-[#4D8D40]/30 bg-white text-[10px] font-bold tracking-widest text-[#1A3124] uppercase shadow-sm focus:ring-emerald-500">
                    <ArrowUpDown className="mr-2 h-3.5 w-3.5" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Latest Arrivals</SelectItem>
                    <SelectItem value="price_low">
                      Price: Low to High
                    </SelectItem>
                    <SelectItem value="price_high">
                      Price: High to Low
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 2: Subcategories */}
            {majorCategoryParam !== "ALL" && (
              <div className="scrollbar-hide flex w-full animate-in justify-start overflow-x-auto border-t border-[#4D8D40]/10 pt-4 duration-200 fade-in slide-in-from-top-1 md:justify-center">
                <div className="flex flex-row flex-nowrap items-center gap-3">
                  <Button
                    variant={categoryParam === "ALL" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSubcategoryClick("ALL")}
                    className={cn(
                      "h-8 shrink-0 rounded-full border px-6 text-[9px] font-black tracking-widest uppercase shadow-sm transition-all",
                      categoryParam === "ALL"
                        ? "border-[#4D8D40] bg-[#1A3124] text-white"
                        : "border-[#4D8D40]/30 bg-white text-[#1A3124]/85 hover:border-[#4D8D40] hover:bg-[#1A3124]/5 hover:text-[#1A3124]"
                    )}
                  >
                    All Subcategories
                  </Button>

                  {activeSubcategories
                    .slice(0, MAX_VISIBLE_SUBCATS)
                    .map((cat) => {
                      const isActive = categoryParam === cat.name
                      return (
                        <Button
                          key={cat.id}
                          variant={isActive ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleSubcategoryClick(cat.name)}
                          className={cn(
                            "h-8 shrink-0 rounded-full border px-6 text-[9px] font-black tracking-widest uppercase shadow-sm transition-all",
                            isActive
                              ? "border-[#4D8D40] bg-[#1A3124] text-white"
                              : "border-[#4D8D40]/30 bg-white text-[#1A3124]/85 hover:border-[#4D8D40] hover:bg-[#1A3124]/5 hover:text-[#1A3124]"
                          )}
                        >
                          {cat.name}
                        </Button>
                      )
                    })}
                  {activeSubcategories.length > MAX_VISIBLE_SUBCATS && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        window.dispatchEvent(
                          new CustomEvent("open-rekore-sidebar")
                        )
                      }
                      className="h-8 shrink-0 animate-pulse rounded-full border border-[#4D8D40]/20 bg-white px-6 text-[9px] font-black tracking-widest text-[#1A3124] uppercase shadow-sm transition-all hover:border-[#4D8D40] hover:bg-[#1A3124]/5 hover:text-[#1A3124]"
                    >
                      See All
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <main className="w-full px-6 py-8">
        {error && (
          <div className="rounded-[32px] border border-rose-100 bg-rose-50 p-8 text-center">
            <p className="mb-4 font-bold text-rose-700">{error}</p>
            <Button
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#4D8D40] hover:bg-rose-700"
            >
              Try Again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-square rounded-[40px]" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : sortedListings.length > 0 ? (
          <div
            className={cn(
              "grid gap-8",
              viewMode === "grid"
                ? "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                : "grid-cols-1"
            )}
          >
            {sortedListings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                variant={viewMode === "list" ? "horizontal" : "vertical"}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white">
              <Search className="h-8 w-8 text-[#1A3124]" />
            </div>
            <h3 className="mb-2 text-2xl font-bold text-[#1A3124]">
              No materials found
            </h3>
            <p className="mx-auto max-w-md text-[#1A3124]">
              We couldn't find any listings matching your current filters. Try
              expanding your search or clearing filters.
            </p>
            <Button
              variant="outline"
              className="mt-8 rounded-full border-[#4D8D40]"
              onClick={handleClearFilters}
            >
              Clear All Filters
            </Button>
          </div>
        )}

        {/* Pagination */}
        {totalElements > PAGE_SIZE && (
          <div className="mt-20 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              disabled={currentPage <= 1}
              onClick={() => {
                const next = new URLSearchParams(searchParams)
                next.set("page", String(currentPage - 1))
                setSearchParams(next)
              }}
              className="h-12 w-12 rounded-full border-[#4D8D40] bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#1A3124]">
                Page {currentPage}
              </span>
              <span className="text-sm font-medium text-[#4D8D40]">
                of {Math.ceil(totalElements / PAGE_SIZE)}
              </span>
            </div>
            <Button
              variant="outline"
              size="icon"
              disabled={currentPage >= Math.ceil(totalElements / PAGE_SIZE)}
              onClick={() => {
                const next = new URLSearchParams(searchParams)
                next.set("page", String(currentPage + 1))
                setSearchParams(next)
              }}
              className="h-12 w-12 rounded-full border-[#4D8D40] bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}