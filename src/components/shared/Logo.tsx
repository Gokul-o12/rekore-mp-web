import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  isLight?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Logo({ className, isLight = false, size = "md" }: LogoProps) {
  const heightClasses = {
    sm: "h-6",
    md: "h-8",
    lg: "h-11",
    xl: "h-16",
  };

  return (
    <img
      src="/rekore-logo.png"
      alt="Rekore Logo"
      className={cn(
        "object-contain w-auto select-none",
        heightClasses[size],
        isLight && "brightness-0 invert",
        className
      )}
    />
  );
}
