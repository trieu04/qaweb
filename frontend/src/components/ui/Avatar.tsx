import type { ImgHTMLAttributes } from "react";
import { cn, getInitials } from "@/lib/utils";

interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "h-10 w-10 text-sm",
  md: "h-14 w-14 text-base",
  lg: "h-20 w-20 text-lg"
};

export function Avatar({ className, name, size = "md", src, ...props }: AvatarProps) {
  return src ? (
    <img alt={name} className={cn("rounded-full object-cover", sizeMap[size], className)} src={src} {...props} />
  ) : (
    <div
      aria-label={name}
      className={cn(
        "flex items-center justify-center rounded-full bg-brand-secondary font-semibold text-white",
        sizeMap[size],
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
