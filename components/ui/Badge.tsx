import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "default" | "success" | "warning" | "danger" | "verified";
  children: React.ReactNode;
  className?: string;
}

export default function Badge({
  variant = "default",
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
        {
          "bg-[#F3F4F6] text-[#6B7280]": variant === "default",
          "bg-[#DCFCE7] text-[#16A34A]": variant === "success" || variant === "verified",
          "bg-[#FEF3C7] text-[#D97706]": variant === "warning",
          "bg-[#FEE2E2] text-[#DC2626]": variant === "danger",
        },
        className
      )}
    >
      {variant === "verified" && <span>✓</span>}
      {children}
    </span>
  );
}
