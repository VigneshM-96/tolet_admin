import { ToletLogo } from "@/components/shared/ToletLogo";
import { cn } from "@/lib/utils";

type ToletBrandProps = {
  className?: string;
  logoClassName?: string;
  height?: number;
  showSubtitle?: boolean;
  variant?: "light" | "dark";
};

export function ToletBrand({
  className,
  logoClassName,
  height = 32,
  showSubtitle = true,
  variant = "dark",
}: ToletBrandProps) {
  const textClass = variant === "light" ? "text-white" : "text-[#191c1e]";
  const subtitleClass = variant === "light" ? "text-white/80" : "text-[#6b7280]";

  return (
    <div className={cn("inline-flex min-w-0 items-center gap-2.5", className)}>
      <ToletLogo height={height} className={logoClassName} />
      <div className="min-w-0">
        <p className={cn("truncate text-base font-bold leading-tight", textClass)}>
          Tolet
        </p>
        {showSubtitle && (
          <p className={cn("text-[10px] font-medium uppercase tracking-widest", subtitleClass)}>
            Admin Panel
          </p>
        )}
      </div>
    </div>
  );
}
