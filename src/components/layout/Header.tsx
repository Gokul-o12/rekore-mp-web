import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { useWishlistStore } from "@/store/wishlist.store";
import { ordersApi } from "@/api/orders.api";
import { cn } from "@/lib/utils";
import { categoriesApi } from "@/api/categories.api";
import { authApi } from "@/api/auth.api";
import type { CategoryTree } from "@/api/categories.api";
import { listingsApi } from "@/api/listings.api";
import {
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  ChevronRight,
  Heart,
  MessageSquare,
  LogIn,
  PlusCircle,
  X
} from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Logo } from "@/components/shared/Logo";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";

function SubCategoryMenuItem({ sub }: { sub: CategoryTree }) {
  const [open, setOpen] = useState(false);

  if (!sub.children || sub.children.length === 0) {
    return (
      <li>
        <Link
          to={`/search?category=${sub.name}`}
          className="flex items-center gap-4 px-12 py-2 text-[10px] font-black text-[#1A3124]/70 hover:text-[#1A3124] transition-colors uppercase tracking-[0.15em]"
        >
          {sub.name}
        </Link>
      </li>
    );
  }

  return (
    <li className="flex flex-col">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center justify-between px-12 py-2 text-[10px] font-black text-[#1A3124]/70 hover:text-[#1A3124] hover:bg-[#1A3124]/5 transition-all uppercase tracking-[0.15em]",
          open && "bg-[#1A3124]/5 text-[#1A3124]"
        )}
      >
        {sub.name}
        <ChevronRight className={cn("h-3 w-3 text-[#1A3124]/30 transition-transform duration-300", open && "rotate-90")} />
      </button>

      {open && (
        <ul className="bg-transparent pl-4 border-l border-[#4D8D40]/5 py-1 space-y-0.5">
          <li key="all-sub">
            <Link
              to={`/search?category=${sub.name}`}
              className="flex items-center gap-4 px-12 py-1.5 text-[9px] font-bold text-[#1A3124]/60 hover:text-[#1A3124] transition-colors uppercase tracking-[0.15em]"
            >
              All {sub.name}
            </Link>
          </li>
          {sub.children.map((innerSub) => (
            <li key={innerSub.id}>
              <Link
                to={`/search?category=${sub.name}&subcategory=${innerSub.name}`}
                className="flex items-center gap-4 px-12 py-1.5 text-[9px] font-bold text-[#1A3124]/60 hover:text-[#1A3124] transition-colors uppercase tracking-[0.15em]"
              >
                {innerSub.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function CategoryMenuItem({ category }: { category: CategoryTree }) {
  const [open, setOpen] = useState(false);

  return (
    <li className="flex flex-col">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center justify-between px-8 py-4 text-sm font-black text-[#1A3124] hover:bg-[#1A3124]/5 transition-all uppercase tracking-widest text-[12px]",
          open && "bg-[#1A3124]/5"
        )}
      >
        {category.name}
        <ChevronRight className={cn("h-4 w-4 text-[#1A3124]/30 transition-transform duration-300", open && "rotate-90")} />
      </button>
      
      {open && (
        <ul className="bg-transparent border-y border-[#4D8D40]/5 py-2 space-y-1">
          <li key="all">
            <Link
              to={`/search?major=${category.name}`}
              className="flex items-center gap-4 px-12 py-2 text-[10px] font-black text-[#1A3124]/70 hover:text-[#1A3124] transition-colors uppercase tracking-[0.15em]"
            >
              All {category.name}
            </Link>
          </li>
          {category.children.map((sub) => (
            <SubCategoryMenuItem key={sub.id} sub={sub} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function Header() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const clearUser = useAuthStore((s) => s.clearUser);
  const totalItems = useCartStore((s) => s.totalItems);
  const wishlistItems = useWishlistStore((s) => s.items);

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [searchCategory, setSearchCategory] = useState(searchParams.get("category") || "ALL");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [dynamicCategories, setDynamicCategories] = useState<CategoryTree[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // NEW STATE: Tracks if the user has scrolled past the hero section
  const [isScrolled, setIsScrolled] = useState(false);

  // SCROLL LISTENER EFFECT
  useEffect(() => {
    const handleScroll = () => {
      // 550px roughly matches the height of your hero section. 
      if (window.scrollY > 550) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    // Initial check on mount
    handleScroll();
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    categoriesApi.getTree().then(res => {
      if (res.success && res.data) {
        setDynamicCategories(res.data);
      }
    });
  }, []);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    const fetchUnreadCount = async () => {
      try {
        const receivedRes = await ordersApi.getReceived({ page: 0, size: 50 });
        if (receivedRes.success && receivedRes.data?.content) {
          const pendingCount = receivedRes.data.content.filter(
            (o) => o.status === "PENDING"
          ).length;
          setUnreadCount(pendingCount);
        }
      } catch (err) {
        console.error("Failed to fetch unread count:", err);
      }
    };
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 10000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleOpen = () => setSidebarOpen(true);
    window.addEventListener("open-rekore-sidebar", handleOpen);
    return () => window.removeEventListener("open-rekore-sidebar", handleOpen);
  }, []);

  useEffect(() => {
    setSearchQuery(searchParams.get("q") || "");
    setSearchCategory(searchParams.get("category") || "ALL");
  }, [searchParams]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchQuery.trim().length > 0) {
        listingsApi.search({ keyword: searchQuery.trim(), page: 0, size: 40 }).then((res) => {
          if (res.success && res.data?.content) {
            const content = res.data.content;
            const uniqueTitles = Array.from(new Set(content.map((l: any) => l.title)))
              .filter((t: string) => t.toLowerCase().includes(searchQuery.trim().toLowerCase()))
              .slice(0, 5) as string[];
            setSuggestions(uniqueTitles);
          }
        });
      } else {
        setSuggestions([]);
      }
    }, 400);

    return () => clearTimeout(handler);
  }, [searchQuery]);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();

    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
    }

    if (searchCategory !== "ALL") {
      params.set("category", searchCategory);
    }

    navigate(params.toString() ? `/search?${params.toString()}` : "/search");
  };

  const handleLogout = () => {
    if (user?.email) {
      authApi.logout(user.email).catch((err) => console.error("Logout error", err));
    }
    clearUser();
    navigate("/");
  };

  // DYNAMIC HEADER CLASSES BASED ON SCROLL
  const headerClasses = cn(
    "sticky top-0 z-50 w-full transition-all duration-300",
    isScrolled
      ? "border-b border-[#4D8D40] bg-[#1a3622] text-white shadow-[0_12px_32px_-24px_rgba(26,49,36,0.8)]"
      : "bg-[#edf3ec] text-[#1a3622]"
  );

  // DYNAMIC ICON BUTTON CLASSES
  const iconBtnClasses = cn(
    "relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all active:scale-95 backdrop-blur-sm",
    isScrolled 
      ? "border-white/10 bg-white/5 text-white hover:bg-white/15" 
      : "border-[#1a3622]/20 bg-white/50 text-[#1a3622] hover:bg-white"
  );

  return (
    <header className={headerClasses}>
      <div className="mx-auto max-w-[1440px] px-3 py-4 sm:px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-3 lg:gap-4">
          
          <Link
            className="flex shrink-0 items-center gap-3 pr-2 py-1"
            to="/"
          >
            <div className="flex flex-col items-center leading-none transition-all duration-300">
              <Logo size="md" className={cn("transition-all duration-300", isScrolled && "brightness-0 invert")} />
              <span className={cn(
                "block text-[8.2px] font-black uppercase tracking-[0.2em] mt-0.5 transition-colors duration-300",
                isScrolled ? "text-white" : "text-[#1A3124]/60"
              )}>
                Market place
              </span>
            </div>
          </Link>

          <form className="order-3 w-full md:order-none md:flex-1 mx-2 my-1.5 md:my-0 relative" onSubmit={handleSearch}>
            <div
              className={cn(
                "flex items-center overflow-hidden rounded-full border shadow-sm transition-all focus-within:shadow-md",
                isScrolled
                  ? "border-[#4D8D40]/30 bg-white text-[#1A3124] focus-within:border-[#4D8D40]"
                  : "border-[#1a3622]/20 bg-white text-[#1a3622] focus-within:border-[#1a3622]"
              )}
            >
              <input
                className="h-10 flex-1 bg-transparent px-6 text-[13px] placeholder:text-current/60 focus:outline-none font-medium border-none outline-none ring-0 focus:ring-0"
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Search materials or verified suppliers..."
                value={searchQuery}
              />

              <Button
                className={cn(
                  "mr-1.5 h-8 rounded-full px-5 text-[9px] font-black uppercase tracking-[0.15em] shadow-sm transition-all active:scale-95",
                  isScrolled
                    ? "bg-[#1A3124] text-white hover:bg-[#1A3124]"
                    : "bg-[#1a3622] text-white hover:bg-[#1a3622]/90"
                )}
                type="submit"
              >
                <Search className="mr-2 h-3 w-3" strokeWidth={3} />
                Search
              </Button>
            </div>
            
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-[#4D8D40]/20 overflow-hidden z-[100]">
                {suggestions.map((title, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="w-full text-left px-6 py-3 text-[13px] text-[#1A3124] font-medium hover:bg-[#f0f3ef] hover:text-[#1A3124] transition-colors border-b border-stone-50 last:border-none flex items-center gap-3"
                    onClick={() => {
                      setSearchQuery(title);
                      setShowSuggestions(false);
                      navigate(`/search?q=${encodeURIComponent(title)}`);
                    }}
                  >
                    <Search className="h-4 w-4 text-[#4D8D40]" />
                    {title}
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="ml-auto flex items-center gap-3">
            <Button
              className={cn(
                "hidden rounded-full px-6 text-[11px] font-black uppercase tracking-[0.12em] lg:inline-flex h-10 transition-all active:scale-95 border",
                isScrolled
                  ? "bg-white text-[#1A3124] hover:bg-gray-50 shadow-sm border-transparent"
                  : "bg-[#1a3622] text-white hover:bg-[#1a3622]/90 shadow-sm border-transparent"
              )}
              onClick={() => navigate(user ? "/sell" : "/login?redirect=/sell")}
              type="button"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              Sell
            </Button>

            <div className="flex items-center gap-2">
              <button
                className={iconBtnClasses}
                onClick={() => navigate("/wishlist")}
                type="button"
              >
                <Heart className="h-4.5 w-4.5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[8px] font-black text-[#1A3124] shadow-lg">
                    {wishlistItems.length}
                  </span>
                )}
              </button>

              <button
                className={iconBtnClasses}
                onClick={() => navigate(user ? "/messages" : "/login?redirect=/messages")}
                type="button"
              >
                <MessageSquare className="h-4.5 w-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[8px] font-black text-[#4D8D40] shadow-lg">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                className={iconBtnClasses}
                onClick={() => navigate("/cart")}
                type="button"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                {totalItems() > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[8px] font-black text-[#1A3124] shadow-lg">
                    {totalItems()}
                  </span>
                )}
              </button>
            </div>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    "hidden rounded-full border p-2.5 text-sm font-bold transition-all md:inline-flex md:items-center h-10 w-10 justify-center",
                    isScrolled 
                      ? "border-white/20 bg-white/10 text-white hover:bg-white/20" 
                      : "border-[#1a3622]/20 bg-white/50 text-[#1a3622] hover:bg-white"
                  )}
                >
                  <User className="h-5 w-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="mt-4 w-64 border-[#4D8D40]/10 bg-white p-2 shadow-xl rounded-2xl">
                  <div className="px-4 py-3 mb-2 bg-[#1A3124]/5 rounded-xl">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#1A3124]/60">Verified Portal</p>
                    <p className="text-sm font-bold text-[#1A3124] truncate">{user.firstName} {user.lastName}</p>
                  </div>
                  <DropdownMenuItem className="cursor-pointer rounded-xl py-3 text-[11px] font-bold uppercase tracking-widest text-[#1A3124] focus:bg-[#1A3124]/10 focus:text-[#1A3124]" onClick={() => navigate("/account#profile")}>
                    <User className="mr-3 h-4 w-4" />
                    Profile details
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer rounded-xl py-3 text-[11px] font-bold uppercase tracking-widest text-[#1A3124] focus:bg-[#1A3124]/10 focus:text-[#1A3124]" onClick={() => navigate("/account#dashboard")}>
                    <LayoutGrid className="mr-3 h-4 w-4" />
                    Account dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl py-3 text-[11px] font-bold uppercase tracking-widest text-[#1A3124] focus:bg-[#1A3124]/10 focus:text-[#1A3124]"
                    onClick={() => navigate("/account#listings")}
                  >
                    <LayoutGrid className="mr-3 h-4 w-4" />
                    My listings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl py-3 text-[11px] font-bold uppercase tracking-widest text-[#1A3124] focus:bg-[#1A3124]/10 focus:text-[#1A3124]"
                    onClick={() => navigate("/account#orders")}
                  >
                    <Package className="mr-3 h-4 w-4" />
                    My orders
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl py-3 text-[11px] font-bold uppercase tracking-widest text-[#1A3124] focus:bg-[#1A3124]/10 focus:text-[#1A3124]"
                    onClick={() => navigate("/wishlist")}
                  >
                    <Heart className="mr-3 h-4 w-4" />
                    My wishlist
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-black/5 my-2" />
                  <DropdownMenuItem className="cursor-pointer rounded-xl py-3 text-[11px] font-bold uppercase tracking-widest text-[#4D8D40] focus:bg-[#4D8D40]/10 focus:text-[#4D8D40]" onClick={handleLogout}>
                    <LogOut className="mr-3 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                className={cn(
                  "hidden rounded-full border p-2.5 md:inline-flex h-10 w-10 items-center justify-center transition-all active:scale-95",
                  isScrolled
                    ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
                    : "border-[#1a3622]/20 bg-white/50 text-[#1a3622] hover:bg-white"
                )}
                onClick={() => navigate("/login")}
                type="button"
                variant="ghost"
              >
                <LogIn className="h-5 w-5" />
              </Button>
            )}

            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full border transition-colors",
                isScrolled
                  ? "border-white/16 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#1a3622]/20 bg-white/50 text-[#1a3622] hover:bg-white"
              )}>
                <Menu className="h-5 w-5" />
              </SheetTrigger>
              <SheetContent
                className="w-[365px] border-[#4D8D40] bg-white p-0 text-[#1A3124] flex flex-col"
                side="left"
                showCloseButton={false}
              >
                <div className="bg-[#1A3124] px-8 py-10 text-left relative">
                  <SheetPrimitive.Close className="absolute right-6 top-6 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white transition-all">
                    <X className="h-5 w-5" />
                  </SheetPrimitive.Close>
                  
                  <div className="flex items-center gap-5">
                    <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-inner">
                      <User className="h-9 w-9 text-white" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/50 mb-1">Welcome to Rekore</p>
                      <h2 className="text-2xl font-black text-white tracking-tight">
                        {user ? `Hello, ${user.firstName}` : "Hello, Sign In"}
                      </h2>
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto scrollbar-hide bg-white">
                  <div className="pt-4 pb-8">
                    <div className="py-0">
                      <h3 className="px-8 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#1A3124]/40">Trade Categories</h3>
                      <ul className="flex flex-col">
                        {dynamicCategories.map((category) => (
                           <CategoryMenuItem key={category.id} category={category} />
                        ))}
                      </ul>
                    </div>

                    <div className="mx-8 my-4 h-[1px] bg-[#1A3124]/5" />

                    <div className="py-0 pb-10">
                      <h3 className="px-8 py-2 text-[11px] font-black uppercase tracking-[0.2em] text-[#1A3124]/40">Portal Settings</h3>
                      <ul className="flex flex-col">
                        <li>
                          <Link to="/account" className="flex items-center gap-5 px-8 py-4 text-[11px] font-black uppercase tracking-widest text-[#1A3124] hover:bg-[#1A3124]/5 transition-colors">
                            <User className="h-4 w-4 text-[#1A3124]/40" /> Your Account
                          </Link>
                        </li>
                        <li>
                          <button 
                            onClick={() => {
                              navigate(user ? "/sell" : "/login?redirect=/sell");
                            }}
                            className="w-full flex items-center gap-5 px-8 py-4 text-left text-[11px] font-black uppercase tracking-widest text-[#1A3124] hover:bg-[#1A3124]/5 transition-colors"
                          >
                            <Package className="h-4 w-4 text-[#1A3124]/40" /> Start Selling
                          </button>
                        </li>
                        <li>
                          {user ? (
                            <button onClick={handleLogout} className="w-full flex items-center gap-5 px-8 py-4 text-left text-[11px] font-black uppercase tracking-widest text-[#4D8D40] hover:bg-[#4D8D40]/10 transition-colors">
                              <LogOut className="h-4 w-4" /> Sign Out
                            </button>
                          ) : (
                            <Link to="/login" className="flex items-center gap-5 px-8 py-4 text-[11px] font-black uppercase tracking-widest text-[#1A3124] hover:bg-[#1A3124]/5 transition-colors">
                              <LogOut className="h-4 w-4 rotate-180" /> Sign In
                            </Link>
                          )}
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}