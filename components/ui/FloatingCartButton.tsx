"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { cn } from "@/lib/utils";

export function FloatingCartButton() {
  const { itemCount, isCartOpen, setIsCartOpen } = useCart();

  // If cart is open → hide the floating button
  if (isCartOpen) return null;

  return (
    <button
      onClick={() => setIsCartOpen(true)}
      aria-label={`Open cart with ${itemCount} items`}
      className={cn(
        // Base positioning and z-index
        "fixed bottom-8 right-8 z-[99999]",

        // Size, Shape, and Flex centering
        "h-14 w-14 rounded-2xl", 
        "flex items-center justify-center",

        // 🌟 CUSTOM GRADIENT APPLIED HERE 🌟
        // Gradient: Orange (#FF6B35) -> Darker Orange (#ff8900) -> White (#ffffff)
        "bg-[linear-gradient(135deg,#FF6B35_0%,#ff8900_50%,#ffffff_100%)]",

        // Icon Color: Set to a dark color for contrast against the white side of the gradient
        "text-gray-900", 

        // Shadow and Depth (Subtle, using the middle gradient color)
        "shadow-lg shadow-[#ff8900]/50", 

        // Transition for hover/active effects
        "transition-all duration-200 ease-in-out",

        // Hover Effect: Lift and increase shadow
        "hover:scale-[1.05]",
        "hover:shadow-xl hover:shadow-[#FF6B35]/70", 

        // Active Effect: Push down
        "active:scale-95",
      )}
    >
      <ShoppingCart className="h-6 w-6" />

      {itemCount > 0 && (
        <span
          className="
            // Badge Positioning
            absolute -top-1 -right-1
            
            // Badge Shape and Size
            flex h-5 w-5 items-center justify-center
            rounded-full
            
            // Badge Color: Using a strong, single color (Red) for urgency
            bg-red-600 text-white 
            
            // Text and Shadow
            text-xs font-semibold
            shadow-lg shadow-red-600/50
          "
        >
          {itemCount}
        </span>
      )}
    </button>
  );
}