import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  MapPin,
  Camera,
  ChevronLeft,
  Loader2,
  Trash2,
  Edit2,
  Send,
  Tag,
  PackageOpen,
  Layers,
  Banknote,
  Weight,
  Navigation2,
  FileText,
  ImagePlus,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  LocateFixed,
  Building2,
  Map,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { listingsApi } from "@/api/listings.api";
import { masterDataApi } from "@/api/masterdata.api";
import { categoriesApi } from "@/api/categories.api";
import { uploadApi } from "@/api/upload.api";
import { useAuthStore } from "@/store/auth.store";
import { cn } from "@/lib/utils";
import { formatImageUrl, formatPrice } from "@/lib/helpers";
import type { MasterData, Listing, Category } from "@/types";

const DRAFT_KEY = "marketplace_listing_draft";

// ─── Section Card Wrapper ─────────────────────────────────────────────────────
function SectionCard({
  icon: Icon,
  step,
  title,
  required,
  children,
  className,
}: {
  icon: React.ElementType;
  step?: string;
  title: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-[#4D8D40]/12 bg-white p-6 shadow-[0_2px_20px_-4px_rgba(26,49,36,0.08)] transition-all duration-300 hover:shadow-[0_8px_32px_-8px_rgba(26,49,36,0.14)] hover:border-[#4D8D40]/25",
        className,
      )}
    >
      {/* Accent bar */}
      <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full bg-gradient-to-b from-[#4D8D40]/0 via-[#4D8D40]/60 to-[#4D8D40]/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#4D8D40]/15 to-[#1A3124]/10 shadow-inner">
          <Icon className="h-4 w-4 text-[#4D8D40]" strokeWidth={2.2} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {step && (
              <span className="rounded-md bg-[#F4F7EE] px-1.5 py-0.5 text-[9px] font-black uppercase tracking-widest text-[#4D8D40]">
                {step}
              </span>
            )}
            <span className="text-[11px] font-black uppercase tracking-widest text-[#1A3124]/70">
              {title}
            </span>
            {required && (
              <span className="text-[10px] font-bold text-[#4D8D40]">*</span>
            )}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── Styled Input ─────────────────────────────────────────────────────────────
function FieldInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input
      className={cn(
        "h-12 rounded-xl border border-[#4D8D40]/20 bg-[#F9FBF7] px-4 text-base font-semibold text-[#1A3124] shadow-none transition-all duration-200 placeholder:text-[#1A3124]/25 focus-visible:border-[#4D8D40] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#4D8D40]/20",
        className,
      )}
      {...props}
    />
  );
}

// ─── Styled Select Trigger ────────────────────────────────────────────────────
const selectTriggerClass =
  "h-12 w-full rounded-xl border border-[#4D8D40]/20 bg-[#F9FBF7] px-4 text-base font-semibold text-[#1A3124] shadow-none transition-all hover:bg-white focus-visible:border-[#4D8D40] focus-visible:ring-2 focus-visible:ring-[#4D8D40]/20 data-[placeholder]:text-[#1A3124]/25";

export default function CreateListingPage() {
  const navigate = useNavigate();
  const locationState = useLocation();
  const editingListing = locationState.state?.listing as Listing | undefined;

  const user = useAuthStore((s) => s.user);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editingListing?.title || "");
  const [price, setPrice] = useState(editingListing?.price?.toString() || "");
  const [weight, setWeight] = useState(editingListing?.weight?.toString() || "");
  const [weightUnit, setWeightUnit] = useState<"kg" | "tonnes">(
    (editingListing?.weightUnit as any) || "kg",
  );
  const [negotiable, setNegotiable] = useState(editingListing?.negotiable || false);
  const [location, setLocation] = useState(editingListing?.location || "");
  const [locationPreference, setLocationPreference] = useState<"MANUAL" | "GPS">("MANUAL");
  const [stateCode, setStateCode] = useState("");
  const [cityCode, setCityCode] = useState("");
  const [address, setAddress] = useState(() => {
    if (editingListing?.location) {
      const parts = editingListing.location.split(", ");
      return parts.length > 0 ? parts[0] : "";
    }
    return "";
  });
  const [states, setStates] = useState<MasterData[]>([]);
  const [cities, setCities] = useState<MasterData[]>([]);
  const [description, setDescription] = useState(editingListing?.description || "");
  const [imageUrls, setImageUrls] = useState<string[]>(editingListing?.imageUrls || []);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showReview, setShowReview] = useState(false);

  // Dynamic category state
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [childCategories, setChildCategories] = useState<Category[]>([]);
  const [selectedParentId, setSelectedParentId] = useState("");
  const [selectedSubId, setSelectedSubId] = useState("");
  const [selectedChildId, setSelectedChildId] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(false);

  // Custom category inputs
  const [customParent, setCustomParent] = useState("");
  const [customSub, setCustomSub] = useState("");
  const [customChild, setCustomChild] = useState("");

  // Computed display names for review/submit
  const selectedParent = parentCategories.find((c) => c.id === selectedParentId);
  const selectedSub = subCategories.find((c) => c.id === selectedSubId);
  const selectedChild = childCategories.find((c) => c.id === selectedChildId);

  // Draft restoration
  useEffect(() => {
    if (!editingListing) {
      const savedDraft = localStorage.getItem(DRAFT_KEY);
      if (savedDraft) {
        try {
          const draft = JSON.parse(savedDraft);
          if (draft.savedAt && Date.now() - draft.savedAt < 24 * 60 * 60 * 1000) {
            if (draft.title) setTitle(draft.title);
            if (draft.price) setPrice(draft.price);
            if (draft.weight) setWeight(draft.weight);
            if (draft.weightUnit) setWeightUnit(draft.weightUnit);
            if (draft.negotiable !== undefined) setNegotiable(draft.negotiable);
            if (draft.location) setLocation(draft.location);
            if (draft.description) setDescription(draft.description);
            if (draft.imageUrls) setImageUrls(draft.imageUrls);
            if (draft.selectedParentId) setSelectedParentId(draft.selectedParentId);
            if (draft.selectedSubId) setSelectedSubId(draft.selectedSubId);
            if (draft.selectedChildId) setSelectedChildId(draft.selectedChildId);
            if (draft.customParent) setCustomParent(draft.customParent);
            if (draft.customSub) setCustomSub(draft.customSub);
            if (draft.customChild) setCustomChild(draft.customChild);
            toast.success("Draft restored", {
              description: "Your previous form data has been recovered.",
              duration: 4000,
            });
          } else {
            localStorage.removeItem(DRAFT_KEY);
          }
        } catch (err) {
          console.error("Failed to restore draft:", err);
        }
      }
    }
  }, [editingListing]);

  // Draft persistence
  useEffect(() => {
    const hasData = title || price || location || description || imageUrls.length > 0;
    if (hasData && !editingListing) {
      const draft = {
        title,
        price,
        weight,
        weightUnit,
        negotiable,
        location,
        description,
        imageUrls,
        selectedParentId,
        selectedSubId,
        selectedChildId,
        customParent,
        customSub,
        customChild,
        savedAt: Date.now(),
      };
      const timeout = setTimeout(() => {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [
    title,
    price,
    weight,
    weightUnit,
    negotiable,
    location,
    description,
    imageUrls,
    selectedParentId,
    selectedSubId,
    selectedChildId,
    customParent,
    customSub,
    customChild,
    editingListing,
  ]);

  // Fetch parent categories on mount
  const fetchData = useCallback(async () => {
    setLoadingCategories(true);
    try {
      const [rootsRes, statesRes, citiesRes] = await Promise.all([
        categoriesApi.getRoots(),
        masterDataApi.getByType("STATE"),
        masterDataApi.getByType("CITY"),
      ]);
      if (rootsRes.success && rootsRes.data) {
        setParentCategories(
          rootsRes.data.filter(
            (c: any) =>
              c.name.toLowerCase() !== "services" &&
              c.name.toLowerCase() !== "service",
          ),
        );
      }
      if (statesRes.success && statesRes.data) setStates(statesRes.data);
      if (citiesRes.success && citiesRes.data) setCities(citiesRes.data);

      if (editingListing?.location) {
        const parts = editingListing.location.split(", ");
        if (parts.length > 2) {
          const initialStateValue = parts[2];
          const initialCityValue = parts[1];
          const matchedState = statesRes.data?.find(
            (s: any) =>
              s.value.toLowerCase() === initialStateValue.toLowerCase(),
          );
          if (matchedState) {
            setStateCode(matchedState.code);
            const stateCities =
              citiesRes.data?.filter(
                (c: any) => c.parentCode === matchedState.code,
              ) || [];
            const matchedCity = stateCities.find(
              (c: any) =>
                c.value.toLowerCase() === initialCityValue.toLowerCase(),
            );
            if (matchedCity) setCityCode(matchedCity.code);
          }
        }
      }
    } catch (err) {
      console.error("Fetch data error:", err);
    } finally {
      setLoadingCategories(false);
    }
  }, [editingListing]);

  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=/sell");
    } else {
      fetchData();
    }
  }, [user, navigate, fetchData]);

  // Fetch sub-categories when parent changes
  useEffect(() => {
    if (!selectedParentId || selectedParentId === "other") {
      setSubCategories([]);
      setChildCategories([]);
      setSelectedSubId("");
      setSelectedChildId("");
      return;
    }
    categoriesApi
      .getSubcategories(selectedParentId)
      .then((res) => {
        if (res.success && res.data) setSubCategories(res.data);
        else setSubCategories([]);
      })
      .catch(() => setSubCategories([]));
    setSelectedSubId("");
    setChildCategories([]);
    setSelectedChildId("");
  }, [selectedParentId]);

  // Fetch child categories when sub changes
  useEffect(() => {
    if (!selectedSubId || selectedSubId === "other") {
      setChildCategories([]);
      setSelectedChildId("");
      return;
    }
    categoriesApi
      .getSubcategories(selectedSubId)
      .then((res) => {
        if (res.success && res.data) setChildCategories(res.data);
        else setChildCategories([]);
      })
      .catch(() => setChildCategories([]));
    setSelectedChildId("");
  }, [selectedSubId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    if (imageUrls.length + files.length > 5) {
      toast.error("Maximum 5 images allowed");
      return;
    }
    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map((file) =>
        uploadApi.uploadImage(file),
      );
      const urls = await Promise.all(uploadPromises);
      setImageUrls([...imageUrls, ...urls]);
      toast.success("Images uploaded successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload images");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleUseGPS = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }
    toast.loading("Locating using GPS...", { id: "gps-loader" });
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await res.json();
          if (data && data.display_name) {
            const resolvedAddr = data.display_name || "";
            setLocation(resolvedAddr);
            setAddress(resolvedAddr);
            const detectedState = data.address?.state || "";
            const detectedCity =
              data.address?.city ||
              data.address?.town ||
              data.address?.suburb ||
              "";
            const matchedState = states.find((s) =>
              s.value.toLowerCase().includes(detectedState.toLowerCase()),
            );
            if (matchedState) {
              setStateCode(matchedState.code);
              const stateCities = cities.filter(
                (c) => c.parentCode === matchedState.code,
              );
              const matchedCity = stateCities.find((c) =>
                c.value.toLowerCase().includes(detectedCity.toLowerCase()),
              );
              if (matchedCity) setCityCode(matchedCity.code);
            }
            toast.success("Location resolved successfully via GPS!", {
              id: "gps-loader",
            });
          } else {
            toast.error("Failed to resolve location address", {
              id: "gps-loader",
            });
          }
        } catch {
          toast.error("Could not reach reverse geocoding API", {
            id: "gps-loader",
          });
        }
      },
      (err) => {
        toast.error(`GPS Error: ${err.message}`, { id: "gps-loader" });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    const isLocationValid =
      locationPreference === "GPS"
        ? address.trim() || location.trim()
        : stateCode && cityCode && address.trim();

    if (
      !title.trim() ||
      !price.trim() ||
      !isLocationValid ||
      (!selectedParentId && !customParent.trim())
    ) {
      const missing = [];
      if (!title.trim()) missing.push("Title");
      if (!price.trim()) missing.push("Price");
      if (!selectedParentId && !customParent.trim()) missing.push("Category");
      if (!isLocationValid) {
        if (locationPreference === "GPS") missing.push("GPS Location Detection");
        else missing.push("State, District, or Address");
      }
      toast.error(`Required fields missing: ${missing.join(", ")}`);
      return;
    }

    let fullLocation = address.trim();
    if (locationPreference === "MANUAL") {
      const cityVal =
        cities.find((c) => c.code === cityCode)?.value || cityCode;
      const stateVal =
        states.find((s) => s.code === stateCode)?.value || stateCode;
      fullLocation = [address.trim(), cityVal, stateVal]
        .filter(Boolean)
        .join(", ");
    }
    setLocation(fullLocation);
    setShowReview(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleConfirmSubmit = async () => {
    setLoading(true);
    try {
      const finalCategory =
        selectedParentId === "other"
          ? customParent.trim()
          : selectedParent?.name || selectedParentId;
      const finalSubcategory =
        selectedSubId === "other"
          ? customSub.trim()
          : selectedSub?.name || selectedSubId || "";
      const finalChildCategory =
        selectedChildId === "other"
          ? customChild.trim()
          : selectedChild?.name || selectedChildId || "";

      let finalLocation = location.trim();
      if (locationPreference === "MANUAL") {
        const cityVal =
          cities.find((c) => c.code === cityCode)?.value || cityCode;
        const stateVal =
          states.find((s) => s.code === stateCode)?.value || stateCode;
        finalLocation = [address.trim(), cityVal, stateVal]
          .filter(Boolean)
          .join(", ");
      }

      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        price: parseFloat(price),
        negotiable,
        condition: "NEW",
        location: finalLocation,
        wasteCategory: finalCategory,
        wasteSubcategory: finalSubcategory,
        wasteChildCategory: finalChildCategory,
        weight: weight ? parseFloat(weight) : undefined,
        weightUnit,
        imageUrls,
      };

      const res = editingListing
        ? await listingsApi.update(editingListing.id, payload)
        : await listingsApi.create(payload);

      if (res.success) {
        toast.success(
          editingListing
            ? "Listing updated successfully!"
            : "Material listed successfully!",
        );
        localStorage.removeItem(DRAFT_KEY);
        navigate("/account?tab=listings");
      } else {
        toast.error(res.message || "Failed to process listing");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ─── REVIEW SCREEN ──────────────────────────────────────────────────────────
  if (showReview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F4F7EE] via-white to-[#F9FBF7] pb-24 pt-10 font-sans">
        <div className="mx-auto max-w-5xl px-4">
          {/* Review Header */}
          <div className="mb-10 flex items-center gap-4">
            <button
              onClick={() => setShowReview(false)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4D8D40]/20 bg-white shadow-sm transition-all hover:border-[#4D8D40]/40 hover:bg-[#F4F7EE]"
            >
              <ChevronLeft className="h-5 w-5 text-[#1A3124]" />
            </button>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#1A3124]">
                {editingListing ? "Review Updates" : "Review Listing"}
              </h1>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#4D8D40]">
                Step 2 of 2 · Confirm details before publishing
              </p>
            </div>
            <div className="ml-auto">
              <Badge className="border border-[#4D8D40]/25 bg-[#F4F7EE] px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[#1A3124]">
                {editingListing ? "Updating Record" : "Verification Pending"}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left: Product Details */}
            <div className="space-y-5 lg:col-span-2">
              {/* Images */}
              <div className="overflow-hidden rounded-2xl border border-[#4D8D40]/12 bg-white shadow-sm">
                <div className="border-b border-[#4D8D40]/10 bg-[#F9FBF7] px-6 py-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#4D8D40]">
                    Preview Images
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-3 p-5 sm:grid-cols-4">
                  {imageUrls.map((url, i) => (
                    <div
                      key={i}
                      className="aspect-square overflow-hidden rounded-xl border border-[#4D8D40]/15 shadow-sm"
                    >
                      <img
                        src={formatImageUrl(url) ?? undefined}
                        className="h-full w-full object-cover"
                        alt={`Product image ${i + 1}`}
                      />
                    </div>
                  ))}
                  {imageUrls.length === 0 && (
                    <div className="col-span-full flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#4D8D40]/20 bg-[#F9FBF7] py-10">
                      <Camera className="h-8 w-8 text-[#1A3124]/15" />
                      <p className="mt-2 text-xs font-bold text-[#1A3124]/50">
                        No images uploaded
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Product Info */}
              <div className="overflow-hidden rounded-2xl border border-[#4D8D40]/12 bg-white shadow-sm">
                <div className="border-b border-[#4D8D40]/10 bg-[#F9FBF7] px-6 py-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#4D8D40]">
                    Product Details
                  </span>
                </div>
                <div className="space-y-6 p-6">
                  <div>
                    <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-[#4D8D40]/70">
                      Product Title
                    </p>
                    <p className="text-xl font-black text-[#1A3124]">{title}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
                    <div>
                      <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-[#4D8D40]/70">
                        Parent Category
                      </p>
                      <p className="font-bold text-[#1A3124]">
                        {selectedParentId === "other"
                          ? customParent
                          : selectedParent?.name || "—"}
                      </p>
                    </div>
                    {(selectedSub || customSub) && (
                      <div>
                        <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-[#4D8D40]/70">
                          Sub Category
                        </p>
                        <p className="font-bold text-[#1A3124]">
                          {selectedSubId === "other"
                            ? customSub
                            : selectedSub?.name}
                        </p>
                      </div>
                    )}
                    {(selectedChild || customChild) && (
                      <div>
                        <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-[#4D8D40]/70">
                          Child Category
                        </p>
                        <p className="font-bold text-[#1A3124]">
                          {selectedChildId === "other"
                            ? customChild
                            : selectedChild?.name}
                        </p>
                      </div>
                    )}
                  </div>
                  {description && (
                    <div>
                      <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-[#4D8D40]/70">
                        Description
                      </p>
                      <p className="text-sm leading-relaxed text-[#1A3124]/80">
                        {description}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Price, Weight, Location + Actions */}
            <div className="space-y-5">
              {/* Pricing Card */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1A3124] to-[#243d2e] p-6 text-white shadow-xl shadow-[#1A3124]/25">
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/5" />
                <div className="absolute -bottom-4 -left-4 h-16 w-16 rounded-full bg-white/5" />
                <div className="relative space-y-5">
                  <div>
                    <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-white/50">
                      Market Value
                    </p>
                    <div className="flex items-baseline gap-2">
                      <p className="text-3xl font-black">
                        {formatPrice(parseFloat(price))}
                      </p>
                      {negotiable && (
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[9px] font-black uppercase text-white/70">
                          Negotiable
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-px bg-white/10" />
                  <div>
                    <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-white/50">
                      Weight / Quantity
                    </p>
                    <p className="text-lg font-black">
                      {weight ? `${weight} ${weightUnit}` : "Not specified"}
                    </p>
                  </div>
                  <div>
                    <p className="mb-1 text-[9px] font-black uppercase tracking-widest text-white/50">
                      Pickup Location
                    </p>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-white/60" />
                      <p className="text-sm font-semibold leading-snug">
                        {location}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <Button
                  onClick={handleConfirmSubmit}
                  disabled={loading}
                  className="h-14 w-full rounded-xl bg-[#4D8D40] text-[11px] font-black uppercase tracking-widest text-white shadow-lg shadow-[#4D8D40]/25 transition-all hover:bg-[#4D8D40]/90 hover:shadow-[#4D8D40]/40 active:scale-[0.98]"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" /> Confirm & Post Listing
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowReview(false)}
                  variant="outline"
                  className="h-14 w-full rounded-xl border-2 border-[#4D8D40]/20 bg-white text-[11px] font-black uppercase tracking-widest text-[#1A3124] transition-all hover:border-[#4D8D40]/40 hover:bg-[#F4F7EE] active:scale-[0.98]"
                >
                  <Edit2 className="mr-2 h-4 w-4" /> Edit Details
                </Button>
              </div>

              {/* Trust Note */}
              <div className="rounded-xl border border-[#4D8D40]/15 bg-[#F9FBF7] p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#4D8D40]" />
                  <p className="text-[11px] leading-relaxed text-[#1A3124]/60">
                    Your listing will be reviewed and published to the
                    marketplace. Buyers can contact you directly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── MAIN FORM ──────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F4F7EE]/60 via-white to-[#F9FBF7] pb-24 font-sans">
      {/* Sticky Sub-Header */}
      <div className="sticky top-[73px] z-40 border-b border-[#4D8D40]/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-[#1A3124]/60 transition-all hover:bg-[#F4F7EE] hover:text-[#1A3124]"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>

          {/* Step Indicator */}
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1A3124] text-[10px] font-black text-white">
              1
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#1A3124]">
              Details
            </span>
            <div className="flex items-center gap-1">
              <div className="h-0.5 w-6 rounded-full bg-[#4D8D40]/20" />
              <div className="h-0.5 w-6 rounded-full bg-[#4D8D40]/20" />
            </div>
            <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#4D8D40]/30 text-[10px] font-black text-[#1A3124]/40">
              2
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#1A3124]/40">
              Review
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-[#4D8D40]" />
            <span className="hidden text-[10px] font-bold uppercase tracking-widest text-[#4D8D40] sm:block">
              Auto-saved
            </span>
          </div>
        </div>
      </div>

      {/* Page Title */}
      <div className="mx-auto max-w-7xl px-4 pb-4 pt-10 md:px-6">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black tracking-tight text-[#1A3124] sm:text-4xl">
            {editingListing ? "Edit Listing" : "Create Listing"}
          </h1>
          <p className="mt-2 text-sm font-medium text-[#1A3124]/50">
            {editingListing
              ? "Update your listing details below"
              : "Fill in the details below to list your material on the marketplace"}
          </p>
        </div>

        <form onSubmit={handleReview}>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            {/* ── LEFT COLUMN ── */}
            <div className="space-y-5">
              {/* 1. Product Title */}
              <SectionCard icon={Tag} step="01" title="Product Title" required>
                <FieldInput
                  placeholder="e.g. Bulk Copper Wire Scrap"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="text-lg font-black placeholder:text-[#1A3124]/20"
                />
              </SectionCard>

              {/* 2. Parent Category */}
              <SectionCard
                icon={PackageOpen}
                step="02"
                title="Parent Category"
                required
              >
                {loadingCategories ? (
                  <div className="flex h-12 items-center gap-2 rounded-xl border border-[#4D8D40]/20 bg-[#F9FBF7] px-4">
                    <Loader2 className="h-4 w-4 animate-spin text-[#4D8D40]" />
                    <span className="text-sm font-medium text-[#4D8D40]">
                      Loading categories...
                    </span>
                  </div>
                ) : (
                  <>
                    <Select
                      value={selectedParentId}
                      onValueChange={(val) => setSelectedParentId(val || "")}
                    >
                      <SelectTrigger className={selectTriggerClass}>
                        <SelectValue placeholder="Select Parent Category" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl border border-[#4D8D40]/20 bg-white p-1.5 shadow-xl">
                        {parentCategories
                          .filter((c) => c.active)
                          .map((cat) => (
                            <SelectItem
                              key={cat.id}
                              value={cat.id}
                              className="rounded-lg"
                            >
                              {cat.name}
                            </SelectItem>
                          ))}
                        <SelectItem
                          value="other"
                          className="rounded-lg font-bold text-[#4D8D40]"
                        >
                          Other (Specify)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {selectedParentId === "other" && (
                      <FieldInput
                        placeholder="Enter custom parent category"
                        className="mt-3"
                        value={customParent}
                        onChange={(e) => setCustomParent(e.target.value)}
                      />
                    )}
                  </>
                )}
              </SectionCard>

              {/* 3. Sub Category */}
              {selectedParentId && (
                <SectionCard icon={Layers} step="03" title="Sub Category">
                  <Select
                    value={selectedSubId}
                    onValueChange={(val) => {
                      setSelectedSubId(val || "");
                      setCustomSub("");
                      setSelectedChildId("");
                      setCustomChild("");
                    }}
                  >
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder="Select Sub Category" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border border-[#4D8D40]/20 bg-white p-1.5 shadow-xl">
                      {subCategories
                        .filter((c) => c.active)
                        .map((cat) => (
                          <SelectItem
                            key={cat.id}
                            value={cat.id}
                            className="rounded-lg"
                          >
                            {cat.name}
                          </SelectItem>
                        ))}
                      <SelectItem
                        value="other"
                        className="rounded-lg font-bold text-[#4D8D40]"
                      >
                        Other (Specify)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {selectedSubId === "other" && (
                    <FieldInput
                      placeholder="Enter custom sub category"
                      className="mt-3"
                      value={customSub}
                      onChange={(e) => setCustomSub(e.target.value)}
                    />
                  )}
                </SectionCard>
              )}

              {/* 4. Child Category */}
              {selectedSubId && childCategories.length > 0 && (
                <SectionCard icon={Layers} step="04" title="Child Category">
                  <Select
                    value={selectedChildId}
                    onValueChange={(val) => setSelectedChildId(val || "")}
                  >
                    <SelectTrigger className={selectTriggerClass}>
                      <SelectValue placeholder="Select Specific Type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border border-[#4D8D40]/20 bg-white p-1.5 shadow-xl">
                      {childCategories
                        .filter((c) => c.active)
                        .map((cat) => (
                          <SelectItem
                            key={cat.id}
                            value={cat.id}
                            className="rounded-lg"
                          >
                            {cat.name}
                          </SelectItem>
                        ))}
                      <SelectItem
                        value="other"
                        className="rounded-lg font-bold text-[#4D8D40]"
                      >
                        Other (Specify)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {selectedChildId === "other" && (
                    <FieldInput
                      placeholder="Enter custom specific type"
                      className="mt-3"
                      value={customChild}
                      onChange={(e) => setCustomChild(e.target.value)}
                    />
                  )}
                </SectionCard>
              )}

              {/* 5 & 6. Price + Weight — side by side */}
              <div className="grid grid-cols-2 gap-5">
                {/* Price */}
                <SectionCard icon={Banknote} step="05" title="Set Price (₹)" required>
                  <div className="mb-4 flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-[#1A3124]/50">
                      Negotiable
                    </Label>
                    <Switch
                      checked={negotiable}
                      onCheckedChange={setNegotiable}
                      className="data-[state=checked]:bg-[#1A3124] scale-90"
                    />
                  </div>
                  <FieldInput
                    type="number"
                    placeholder="0.00"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="text-xl font-black"
                  />
                </SectionCard>

                {/* Weight */}
                <SectionCard icon={Weight} step="06" title="Weight">
                  <div className="mb-4 flex items-center justify-between">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-[#1A3124]/50">
                      Unit
                    </Label>
                    <div className="flex rounded-lg border border-[#4D8D40]/20 bg-[#F4F7EE] p-0.5">
                      {(["kg", "tonnes"] as const).map((unit) => (
                        <button
                          key={unit}
                          type="button"
                          onClick={() => setWeightUnit(unit)}
                          className={cn(
                            "rounded-md px-2.5 py-1 text-[9px] font-black uppercase tracking-widest transition-all",
                            weightUnit === unit
                              ? "bg-[#1A3124] text-white shadow-sm"
                              : "text-[#4D8D40]",
                          )}
                        >
                          {unit}
                        </button>
                      ))}
                    </div>
                  </div>
                  <FieldInput
                    type="number"
                    placeholder="e.g. 500"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="text-xl font-black"
                  />
                </SectionCard>
              </div>

              {/* 7. Pickup Location */}
              <SectionCard
                icon={MapPin}
                step="07"
                title="Pickup Location"
                required
              >
                {/* Mode toggle */}
                <div className="mb-5 flex items-center gap-3">
                  {(["MANUAL", "GPS"] as const).map((pref) => (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => setLocationPreference(pref)}
                      className={cn(
                        "flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-[10px] font-black uppercase tracking-widest transition-all",
                        locationPreference === pref
                          ? "border-[#1A3124] bg-[#1A3124] text-white shadow-md"
                          : "border-[#4D8D40]/20 bg-[#F4F7EE] text-[#1A3124]/60 hover:border-[#4D8D40]/40 hover:bg-[#F4F7EE]",
                      )}
                    >
                      {pref === "GPS" ? (
                        <LocateFixed className="h-3.5 w-3.5" />
                      ) : (
                        <Map className="h-3.5 w-3.5" />
                      )}
                      {pref === "MANUAL" ? "Choose Manually" : "Use GPS"}
                    </button>
                  ))}
                </div>

                {locationPreference === "GPS" ? (
                  <div className="space-y-3">
                    <Button
                      type="button"
                      onClick={handleUseGPS}
                      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1A3124] text-[11px] font-black uppercase tracking-widest text-white shadow-md hover:bg-[#1A3124]/90"
                    >
                      <Navigation2 className="h-4 w-4" />
                      Detect Current Location
                    </Button>
                    {address && (
                      <div className="flex items-start gap-3 rounded-xl border border-[#4D8D40]/20 bg-[#F9FBF7] p-4">
                        <span className="mt-1 flex h-2 w-2 flex-shrink-0 rounded-full bg-[#4D8D40] animate-pulse" />
                        <div>
                          <span className="block text-[9px] font-black uppercase tracking-widest text-[#4D8D40]">
                            Location Resolved
                          </span>
                          <p className="mt-1 text-sm font-semibold text-[#1A3124]">
                            {address}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-[#1A3124]/50">
                          <Building2 className="h-3 w-3" /> State *
                        </Label>
                        <Select
                          value={stateCode}
                          onValueChange={(val) => {
                            setStateCode(val || "");
                            setCityCode("");
                          }}
                        >
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue placeholder="Select State" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border border-[#4D8D40]/20 bg-white p-1.5 shadow-xl">
                            {states.map((s) => (
                              <SelectItem
                                key={s.id}
                                value={s.code}
                                className="rounded-lg"
                              >
                                {s.value}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <Label className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-[#1A3124]/50">
                          <MapPin className="h-3 w-3" /> District *
                        </Label>
                        <Select
                          value={cityCode}
                          onValueChange={(val) => setCityCode(val || "")}
                          disabled={!stateCode}
                        >
                          <SelectTrigger className={selectTriggerClass}>
                            <SelectValue
                              placeholder={
                                stateCode
                                  ? "Select District"
                                  : "First select state"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border border-[#4D8D40]/20 bg-white p-1.5 shadow-xl">
                            {cities
                              .filter((c) => c.parentCode === stateCode)
                              .map((c) => (
                                <SelectItem
                                  key={c.id}
                                  value={c.code}
                                  className="rounded-lg"
                                >
                                  {c.value}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-[#1A3124]/50">
                        Street / Area / Address *
                      </Label>
                      <FieldInput
                        placeholder="Factory Address, Street name, Landmark"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </SectionCard>
            </div>

            {/* ── RIGHT COLUMN ── */}
            <div className="space-y-5">
              {/* 8. Product Photos */}
              <SectionCard
                icon={ImagePlus}
                step="08"
                title="Product Photos (Max 5)"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                />

                {/* Image Grid */}
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {imageUrls.map((url, index) => (
                    <div
                      key={index}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#4D8D40]/15 bg-[#F4F7EE] shadow-sm"
                    >
                      <img
                        src={formatImageUrl(url) ?? undefined}
                        alt={`Upload ${index}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {/* Overlay on hover */}
                      <div className="absolute inset-0 flex items-center justify-center bg-[#1A3124]/40 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() =>
                            setImageUrls(
                              imageUrls.filter((_, i) => i !== index),
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform hover:scale-110"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {imageUrls.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="group aspect-square flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#4D8D40]/25 bg-[#F9FBF7] transition-all hover:border-[#4D8D40]/50 hover:bg-[#F4F7EE] disabled:cursor-not-allowed"
                    >
                      {uploading ? (
                        <Loader2 className="h-5 w-5 animate-spin text-[#4D8D40]" />
                      ) : (
                        <>
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4D8D40]/10 transition-colors group-hover:bg-[#4D8D40]/20">
                            <Camera className="h-4 w-4 text-[#4D8D40]" />
                          </div>
                          <span className="text-[8px] font-black uppercase tracking-widest text-[#1A3124]/40 group-hover:text-[#4D8D40] transition-colors">
                            Add Photo
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Upload Count Indicator */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-1 w-5 rounded-full transition-all duration-300",
                          i < imageUrls.length
                            ? "bg-[#4D8D40]"
                            : "bg-[#4D8D40]/15",
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold text-[#1A3124]/40">
                    {imageUrls.length}/5 uploaded
                  </span>
                </div>

                {/* Drop hint */}
                {imageUrls.length === 0 && (
                  <p className="mt-3 text-center text-[11px] font-medium text-[#1A3124]/40">
                    High-quality photos attract more buyers
                  </p>
                )}
              </SectionCard>

              {/* 9. Description */}
              <SectionCard icon={FileText} step="09" title="Description">
                <Textarea
                  placeholder="Describe your product, its condition, and any other relevant details..."
                  className="min-h-[160px] resize-none rounded-xl border border-[#4D8D40]/20 bg-[#F9FBF7] px-4 py-3 text-sm font-medium text-[#1A3124] shadow-none transition-all placeholder:text-[#1A3124]/25 focus-visible:border-[#4D8D40] focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-[#4D8D40]/20"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <p className="mt-2 text-right text-[10px] font-bold text-[#1A3124]/30">
                  {description.length} characters
                </p>
              </SectionCard>

              {/* Submit CTA */}
              <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#1A3124] to-[#243d2e] p-1 shadow-xl shadow-[#1A3124]/20">
                <Button
                  type="submit"
                  className="h-16 w-full rounded-xl bg-gradient-to-r from-[#4D8D40] to-[#3d7332] text-[12px] font-black uppercase tracking-widest text-white shadow-none transition-all hover:from-[#4D8D40]/90 hover:to-[#3d7332]/90 active:scale-[0.99]"
                >
                  <span className="flex items-center gap-3">
                    Review Listing
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Button>
              </div>

              {/* Trust indicators */}
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { icon: CheckCircle2, label: "Verified\nSellers" },
                  { icon: Sparkles, label: "Instant\nListing" },
                  { icon: Send, label: "Direct\nContact" },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="rounded-xl border border-[#4D8D40]/10 bg-white p-3"
                  >
                    <Icon className="mx-auto mb-1.5 h-4 w-4 text-[#4D8D40]" />
                    <p className="whitespace-pre-line text-[9px] font-black uppercase leading-tight tracking-widest text-[#1A3124]/50">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
