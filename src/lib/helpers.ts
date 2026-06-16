import { BASE_URL } from "@/api/client";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  currency: "INR",
  maximumFractionDigits: 0,
  style: "currency",
});

const numberFormatter = new Intl.NumberFormat("en-IN");

export function formatPrice(price: number): string {
  try {
    return inrFormatter.format(price ?? 0);
  } catch {
    return `₹${price}`;
  }
}

export function formatNumber(value: number): string {
  try {
    return numberFormatter.format(value ?? 0);
  } catch {
    return `${value}`;
  }
}

export function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function formatMaterialName(name: string): string {
  if (!name) return "";
  return name
    .replace(/_/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function getConditionLabel(condition: string): string {
  const normalized = (condition || "").toUpperCase().replace(/_/g, "");
  const map: Record<string, string> = {
    NEW: "Brand New",
    BRANDNEW: "Brand New",
    BRAND_NEW: "Brand New",
    USED_LIKE_NEW: "Like New",
    USED_GOOD: "Good",
    USED_FAIR: "Fair",
  };
  return map[normalized] || map[condition] || condition;
}

export function getTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
}

export function formatImageUrl(url: string | undefined): string | null {
  if (!url) return null;

  // Filter out invalid mobile local paths
  if (url.startsWith("file://")) return null;

  const serverUrl = BASE_URL.replace("/api/v1", "");

  // If it's a full URL, check if it belongs to our uploads
  if (url.startsWith("http")) {
    if (url.includes("/uploads/images/")) {
      const pathOnly = url.substring(url.indexOf("/uploads/images/"));
      const cleanPath = pathOnly.startsWith("/") ? pathOnly.slice(1) : pathOnly;
      return `${serverUrl}/${cleanPath}`;
    }
    return url;
  }

  // Ensure we don't have double slashes
  const cleanUrl = url.startsWith("/") ? url.slice(1) : url;
  return `${serverUrl}/${cleanUrl}`;
}
