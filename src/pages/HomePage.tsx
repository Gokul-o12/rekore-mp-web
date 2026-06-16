import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingCard } from "@/components/listing/ListingCard";
import { listingsApi } from "@/api/listings.api";
import { categoriesApi } from "@/api/categories.api";
import { appConfigApi, type TwmfEvent } from "@/api/app-config.api";
import { formatImageUrl, formatNumber, formatPrice } from "@/lib/helpers";
import {
  MARKETPLACE_PROMISES,
} from "@/lib/marketplace";
import { useAuthStore } from "@/store/auth.store";
import type { Listing, Category } from "@/types";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BadgeCheck,
  Leaf,
  MoveRight,
  Search,
  ShieldCheck,
  Truck,
  Zap,
  Settings,
  Package,
  Wrench,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";


const CATEGORY_STYLING: Record<
  string,
  { icon: LucideIcon; gradient: string }
> = {
  waste: { icon: Leaf, gradient: "from-[#dce7df] via-[#eef4ef] to-[#f8fbf7]" },
  Products: { icon: Package, gradient: "from-[#efe0cf] via-[#f7efe6] to-[#fcf8f3]" },
  products: { icon: Package, gradient: "from-[#efe0cf] via-[#f7efe6] to-[#fcf8f3]" },
  machines: { icon: Settings, gradient: "from-[#d9dce7] via-[#eef0f8] to-[#fafbfe]" },
  machinaries: { icon: Settings, gradient: "from-[#d9dce7] via-[#eef0f8] to-[#fafbfe]" },
  services: { icon: Wrench, gradient: "from-[#dfe8d5] via-[#f0f6ea] to-[#fafcf7]" },
  service: { icon: Wrench, gradient: "from-[#dfe8d5] via-[#f0f6ea] to-[#fafcf7]" },
  woods: { icon: Leaf, gradient: "from-[#d8e5ea] via-[#eef6f8] to-[#fafdfe]" },
  wood: { icon: Leaf, gradient: "from-[#d8e5ea] via-[#eef6f8] to-[#fafdfe]" },
};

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
};

const ONBOARDING_STEPS = [
  {
    number: "01",
    title: "Curate the material brief",
    description: "Start with material type, condition, quantity, and requirements so buyers see exactly what matters.",
    icon: Search,
  },
  {
    number: "02",
    title: "Review verified matches",
    description: "Shortlist suppliers with stronger profiles, clearer imagery, and transparent commercial details.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Lock pricing and support",
    description: "Compare fixed and negotiable offers, then move ahead with coordinated logistics.",
    icon: BadgeCheck,
  },
  {
    number: "04",
    title: "Move with confidence",
    description: "Coordinate pickup and delivery while keeping the full trade flow inside one calm workspace.",
    icon: Truck,
  },
] as const;

export default function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [totalListings, setTotalListings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [twmfEvents, setTwmfEvents] = useState<TwmfEvent[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    let isMounted = true;
    appConfigApi.getTwmfEvents()
      .then(events => {
        if (isMounted) {
          setTwmfEvents(events || []);
        }
      })
      .catch(err => {
        console.error("Failed to fetch TWMF events:", err);
      });
    return () => { isMounted = false; };
  }, []);


  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        const [listingResponse, rootsResponse] = await Promise.all([
          listingsApi.search({ page: 0, size: 24 }),
          categoriesApi.getRoots(),
        ]);
        if (!isMounted) return;
        if (listingResponse.success && listingResponse.data) {
          const content = listingResponse.data.content || [];
          if (user?.userId) {
            setListings(content.filter((item: any) => String(item.seller?.id || item.sellerId) !== String(user.userId)));
          } else {
            setListings(content);
          }
          setTotalListings(listingResponse.data.totalElements);
        }
        if (rootsResponse.success && rootsResponse.data) {
          const sorted = rootsResponse.data.slice().sort((a: any, b: any) => {
            const nameA = a.name;
            const nameB = b.name;
            const indexA = ORDER_MAP[nameA] !== undefined ? ORDER_MAP[nameA] : (ORDER_MAP[nameA.toLowerCase()] !== undefined ? ORDER_MAP[nameA.toLowerCase()] : 99);
            const indexB = ORDER_MAP[nameB] !== undefined ? ORDER_MAP[nameB] : (ORDER_MAP[nameB.toLowerCase()] !== undefined ? ORDER_MAP[nameB.toLowerCase()] : 99);
            return indexA - indexB;
          });
          setCategories(sorted);
        }
      } catch (error) {
        console.error("Fetch Home Data Error:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchData();
    return () => { isMounted = false; };
  }, [user?.userId]);

  const recentListings = listings.slice(0, 8);

  interface SlideData {
    id: string;
    badge: string;
    title: string;
    description: string;
    ctaText: string;
    ctaLink: string;
    isExternalCta?: boolean;
    secondaryCtaText?: string;
    secondaryCtaLink?: string;
    isExternalSecondaryCta?: boolean;
    icon: any;
    imageUrl?: string | null;
    isFeatured?: boolean;
    showStats?: boolean;
  }

  const staticSlides: SlideData[] = [
    {
      id: "rekore-intro",
      badge: "Circular Economy Platform",
      title: "Sustainable Material Sourcing Across India",
      description: "Rekore Marketplace is a circular economy platform focused on sustainable material sourcing, industrial by-products, recyclable materials, and verified suppliers across India. The platform connects factories, recyclers, aggregators, and buyers in a centralized marketplace—conceptually similar to Recykal's marketplace.",
      ctaText: "Explore Inventory",
      ctaLink: "/search",
      isExternalCta: false,
      secondaryCtaText: "List Surplus",
      secondaryCtaLink: "/sell",
      isExternalSecondaryCta: false,
      icon: Leaf,
      imageUrl: listings[0]?.imageUrls?.[0] ? formatImageUrl(listings[0].imageUrls[0]) : null,
      isFeatured: true,
      showStats: true
    },
    {
      id: "twmf-integration",
      badge: "TWMF & Rekore Integration",
      title: "Connecting Waste Generators & Recycling Industries",
      description: "Through the Rekore platform, the Tamil Nadu Waste Management Forum (TWMF) connects waste generators, recyclers, industries, and circular economy stakeholders. This partnership facilitates streamlined compliant waste governance, resource recovery, and industrial synergy.",
      ctaText: "Become a Member",
      ctaLink: "https://twmf.org/join-member.html",
      isExternalCta: true,
      secondaryCtaText: "View Objectives",
      secondaryCtaLink: "https://twmf.org/objectives.html",
      isExternalSecondaryCta: true,
      icon: Leaf,
      imageUrl: "https://res.cloudinary.com/dx5lg8mei/image/upload/v1758777365/overflowing-trash-can-visual-representation-waste-environmental-concerns_sviqij.png",
      isFeatured: false,
      showStats: false
    }
  ];

  const dynamicSlides: SlideData[] = twmfEvents.map((event, idx) => ({
    id: `twmf-event-${idx}`,
    badge: event.type.toUpperCase() === "EVENT" ? "TWMF Live Event" : "TWMF Live Announcement",
    title: event.title,
    description: "Stay updated with the latest events and announcements published by the Tamil Nadu Waste Management Forum. Tap below to read the complete details on the TWMF website.",
    ctaText: "Learn More",
    ctaLink: event.url,
    isExternalCta: true,
    secondaryCtaText: "",
    secondaryCtaLink: "",
    isExternalSecondaryCta: false,
    icon: Zap,
    imageUrl: null,
    isFeatured: false,
    showStats: false
  }));

  const allSlides: SlideData[] = [...staticSlides, ...dynamicSlides];


  useEffect(() => {
    if (allSlides.length <= 1 || isHovering) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % allSlides.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [allSlides.length, isHovering]);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % allSlides.length);
  };
  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + allSlides.length) % allSlides.length);
  };
  return (
    <div className="bg-background text-[#1A3124] font-sans">
      {/* Hero Slideshow Section */}
      <section 
        className="relative overflow-hidden bg-background pt-24 pb-12 lg:pt-32 lg:pb-16"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,197,94,0.05),transparent_35%)]" />
        
        {/* Navigation Arrows */}
        {allSlides.length > 1 && (
          <>
            <button 
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-12 h-12 rounded-full border border-[#4D8D40] bg-white/80 backdrop-blur-sm text-[#1A3124] hover:bg-[#1A3124] hover:text-white transition duration-300 shadow-md"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button 
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-12 h-12 rounded-full border border-[#4D8D40] bg-white/80 backdrop-blur-sm text-[#1A3124] hover:bg-[#1A3124] hover:text-white transition duration-300 shadow-md"
              aria-label="Next Slide"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
 
        <div className="relative mx-auto max-w-7xl px-6">
          <div className="relative h-[720px] sm:h-[580px] lg:h-[500px]">
            {allSlides.map((slide, idx) => {
              const isActive = idx === activeSlide;
              const Icon = slide.icon;
              return (
                <div
                  key={slide.id}
                  className={`absolute inset-0 grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] transition-all duration-700 ease-in-out ${
                    isActive ? "opacity-100 translate-x-0 z-10" : "opacity-0 translate-x-8 pointer-events-none z-0"
                  }`}
                >
                  {/* Left Column: Text Content */}
                  <div className="space-y-8">
                    <div className="space-y-6 text-center lg:text-left">
                      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-[#F4F7EE] px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-[#1A3124] shadow-sm mx-auto lg:mx-0">
                        <Icon className="h-3.5 w-3.5 text-[#4D8D40]" />
                        <span>{slide.badge}</span>
                      </div>
                      <h1 className="text-4xl font-extrabold tracking-tight text-[#1A3124] sm:text-6xl lg:text-7xl lg:leading-[1.1]">
                        {slide.title}
                      </h1>
                      <p className="max-w-xl text-base font-medium leading-relaxed text-[#1A3124]/80 mx-auto lg:mx-0">
                        {slide.description}
                      </p>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center justify-center lg:justify-start">
                      {slide.isExternalCta ? (
                        <a
                          href={slide.ctaLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center h-14 rounded-full bg-[#1A3124] px-10 text-sm font-bold uppercase tracking-widest text-white hover:bg-[#1A3124]/90 shadow-xl transition-all active:scale-95"
                        >
                          {slide.ctaText}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                      ) : (
                        <Button
                          className="h-14 rounded-full bg-[#1A3124] px-10 text-sm font-bold uppercase tracking-widest text-white hover:bg-[#1A3124]/90 shadow-xl transition-all active:scale-95"
                          onClick={() => navigate(slide.ctaLink)}
                        >
                          {slide.ctaText}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      )}

                      {slide.secondaryCtaText && (
                        slide.isExternalSecondaryCta ? (
                          <a
                            href={slide.secondaryCtaLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center h-14 rounded-full border-2 border-[#4D8D40]/30 bg-[#F4F7EE] px-10 text-sm font-bold uppercase tracking-widest text-[#1A3124] hover:bg-[#F4F7EE]/80 transition-all active:scale-95"
                          >
                            {slide.secondaryCtaText}
                          </a>
                        ) : (
                          <Button
                            className="h-14 rounded-full border-2 border-[#4D8D40]/30 bg-[#F4F7EE] px-10 text-sm font-bold uppercase tracking-widest text-[#1A3124] hover:bg-[#F4F7EE]/80 transition-all active:scale-95"
                            onClick={() => slide.secondaryCtaLink && navigate(slide.secondaryCtaLink)}
                            variant="outline"
                          >
                            {slide.secondaryCtaText}
                          </Button>

                        )
                      )}
                    </div>

                    {slide.showStats && (
                      <div className="grid gap-8 grid-cols-3 pt-4 text-center lg:text-left border-t border-[#4D8D40]/25">
                        <HeroStatCard
                          label="Live listings"
                          value={loading ? "..." : `${formatNumber(totalListings || 1200)}+`}
                        />
                        <HeroStatCard
                          label="Active categories"
                          value={loading ? "..." : formatNumber(categories.length || 5)}
                        />
                        <HeroStatCard
                          label="Movement support"
                          value="Pan-India"
                        />
                      </div>
                    )}
                  </div>

                  {/* Right Column: Visual Elements */}
                  <div className="relative group hidden lg:block h-full flex items-center justify-center">
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-100 to-amber-100 rounded-[40px] blur opacity-30 group-hover:opacity-50 transition duration-1000" />
                    <div className="relative w-full max-w-[400px] aspect-[4/4.5] rounded-[40px] border border-[#4D8D40]/30 bg-[#F4F7EE] p-3 shadow-2xl overflow-hidden flex flex-col justify-between">
                      {slide.imageUrl ? (
                        <div className="h-full rounded-[32px] overflow-hidden bg-[#F4F7EE]">
                          <img
                            alt={slide.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                            src={slide.imageUrl}
                          />
                        </div>
                      ) : (
                        <div className="h-full rounded-[32px] bg-gradient-to-tr from-[#dce7df] via-[#eef4ef] to-[#f8fbf7] flex flex-col items-center justify-center p-8 text-center border border-dashed border-[#4D8D40]/55">
                          <Icon className="h-20 w-20 text-[#4D8D40]/40 mb-6 animate-pulse" />
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40]">Tamil Nadu Waste Management Forum</p>
                          <p className="text-sm font-semibold text-[#1A3124] mt-2">Connecting Stakeholders to Build Smarter Waste Solutions</p>
                        </div>
                      )}
                      {slide.isFeatured && (
                        <div className="absolute bottom-10 left-10 right-10 p-6 bg-[#F4F7EE]/95 backdrop-blur-md rounded-2xl border border-white/50 shadow-lg">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] mb-1">Featured Surplus</p>
                          <h3 className="text-xl font-bold text-[#1A3124] mb-2 truncate">{listings[0]?.title || "Verified Material Batch"}</h3>
                          <div className="flex items-center justify-between">
                            <p className="text-lg font-bold text-[#1A3124]">{formatPrice(listings[0]?.price || 0)}</p>
                            <Badge variant="secondary" className="bg-white text-[#1A3124] border-emerald-100">Verified</Badge>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Navigation Dots */}
          {allSlides.length > 1 && (
            <div className="flex justify-center gap-3 mt-8">
              {allSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    idx === activeSlide 
                      ? "bg-[#1A3124] w-8" 
                      : "bg-[#4D8D40]/30 hover:bg-[#1A3124]/50"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promises Section */}
      <section className="relative z-10 -mt-10 mx-auto max-w-7xl px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MARKETPLACE_PROMISES.map((promise) => (
            <div key={promise.title} className="group rounded-[32px] bg-[#F9FBF7] border border-[#4D8D40]/30 p-8 shadow-xl shadow-slate-200/50 transition-all hover:shadow-2xl hover:-translate-y-1">
              <div className="h-12 w-12 rounded-2xl bg-[#F4F7EE] flex items-center justify-center mb-6 text-[#4D8D40] transition-colors group-hover:bg-[#1A3124] group-hover:text-white">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] mb-2">Rekore Trust</p>
              <h3 className="text-xl font-bold text-[#1A3124] mb-3 leading-tight">{promise.title}</h3>
              <p className="text-sm leading-relaxed text-[#1A3124] font-medium">{promise.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-24 space-y-32">
        {/* Categories Section */}
        <section className="space-y-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F7EE] text-[#1A3124] text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                Marketplace Categories
              </div>
              <h2 className="text-4xl font-extrabold text-[#1A3124] tracking-tight">Browse by material stream</h2>
              <p className="max-w-2xl text-[#1A3124] font-medium leading-relaxed">
                Each material family gets a curated entry point so procurement teams can find verified listings with ease and context.
              </p>
            </div>
            <Button variant="ghost" className="rounded-full text-[#4D8D40] font-bold hover:bg-[#F4F7EE] h-12 px-6" onClick={() => navigate("/search")}>
              View all categories
              <MoveRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {loading ? Array.from({length: 5}).map((_, i) => <Skeleton key={i} className="h-64 rounded-[40px]" />) : 
             categories.map((category) => {
              const nameLower = category.name.toLowerCase();
              const style = CATEGORY_STYLING[nameLower] || { icon: Leaf, gradient: "from-[#dce7df] via-[#eef4ef] to-[#f8fbf7]" };
              const Icon = style.icon;
              const sampleListing = listings.find((l) => l.wasteCategory?.toLowerCase() === nameLower);
              return (
                <Link
                  key={category.id}
                  to={`/search?major=${category.name}`}
                  className="group relative overflow-hidden rounded-[40px] border border-[#4D8D40]/20 bg-[#F9FBF7] shadow-xl shadow-slate-200/30 transition-all hover:shadow-2xl hover:-translate-y-1"
                >
                  <div className="relative h-64 overflow-hidden">
                    {sampleListing?.imageUrls?.[0] ? (
                      <img
                        src={formatImageUrl(sampleListing.imageUrls[0]) || undefined}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className={`h-full w-full bg-gradient-to-tr flex items-center justify-center ${style.gradient}`}>
                        <Icon className="h-16 w-16 text-[#1A3124]/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent" />
                    <div className="absolute top-6 left-6">
                      <div className="h-12 w-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                    <div className="absolute bottom-6 left-6 right-6">
                      <h3 className="text-2xl font-bold text-white mb-1">{category.name}</h3>
                      <p className="text-white/70 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                        Explore Inventory <MoveRight className="h-3 w-3" />
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* How It Works Section */}
        <section className="rounded-[48px] border border-[#4D8D40]/30 bg-[#F4F7EE] p-8 sm:p-12 shadow-2xl shadow-slate-200/40 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F4F7EE] rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-50" />
          <div className="mb-12 space-y-4 relative z-10">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40]">Seamless Flow</p>
            <h2 className="text-4xl font-extrabold text-[#1A3124] tracking-tight max-w-2xl">
              Trading industrial surplus with a premium storefront feel.
            </h2>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 relative z-10">
            {ONBOARDING_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-4xl font-extrabold text-slate-100">{step.number}</span>
                    <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-[#1A3124]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-[#1A3124]">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-[#1A3124] font-medium">{step.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Arrivals Section */}
        <section className="space-y-12">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4F7EE] text-[#1A3124] text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                New Arrivals
              </div>
              <h2 className="text-4xl font-extrabold text-[#1A3124] tracking-tight">Recently listed materials</h2>
              <p className="max-w-2xl text-[#1A3124] font-medium leading-relaxed">
                Discover fresh batches of verified materials directly from local factories and traders.
              </p>
            </div>
            <Button variant="ghost" className="rounded-full text-[#4D8D40] font-bold hover:bg-[#F4F7EE] h-12 px-6" onClick={() => navigate("/search")}>
              See all arrivals
              <MoveRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {loading ? Array.from({length: 8}).map((_, i) => <Skeleton key={i} className="h-96 rounded-[32px]" />) : 
             recentListings.map((listing) => (
               <ListingCard key={listing.id} listing={listing} />
             ))}
          </div>
        </section>
      </div>

      {/* CTA Footer */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="bg-[#1A3124] rounded-[48px] p-12 sm:p-20 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(192, 212, 76,0.1),transparent)] opacity-50" />
          <div className="relative z-10 space-y-8">
            <h2 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight">Ready to clear your inventory?</h2>
            <p className="text-emerald-50/70 text-lg max-w-xl mx-auto font-medium">
              Join hundreds of factories across India moving their by-products and surplus materials through Rekore.
            </p>
            <Button 
              className="h-16 rounded-full bg-[#F4F7EE] text-[#1A3124] px-12 text-sm font-bold uppercase tracking-widest hover:bg-white transition-all active:scale-95 shadow-2xl"
              onClick={() => navigate(user ? "/sell" : "/login?redirect=/sell")}
            >
              Start Selling Now
              <Zap className="ml-2 h-4 w-4 fill-current" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function HeroStatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-bold uppercase tracking-widest text-[#4D8D40]">{label}</p>
      <p className="text-3xl font-extrabold text-[#1A3124] tracking-tight">{value}</p>
    </div>
  );
}
