// src/lib/cart-context.tsx
'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { Cart, CartItem, Product } from '@/types';

interface CartContextType extends Cart {
  addToCart: (product: Product | CartItem['product'], quantity: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'butterfly-crackers-cart-v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  // hydrate from localStorage once on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        // defensive: ensure parsed is an array
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch (e) {
      // ignore parse errors
      // console.error('Failed to read cart from localStorage', e);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // persist to localStorage after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      // console.warn('Failed to save cart to localStorage', e);
    }
  }, [items, isHydrated]);

  // derived totals
  const total = useMemo(
    () =>
      items.reduce((sum, it) => {
        const price = Number(it.product.price ?? 0);
        return sum + price * it.quantity;
      }, 0),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, it) => sum + it.quantity, 0),
    [items]
  );

  // normalize incoming "Product" (from your flattened product) into cart product shape
  const normalizeProductForCart = (p: any): CartItem['product'] => {
    // Accept both your Product type and a minimal object. Ensure fields exist.
    return {
      id: String(p.id),
      name: String(p.name ?? p.sNo ?? 'Unnamed'),
      price: Number(p.price ?? p.afterDiscountPrice ?? p.afterDiscountPrice ?? p.afterDiscountPrice ?? 0),
      mrpPrice: Number(p.mrpPrice ?? p.mrpPrice ?? 0),
      images: Array.isArray(p.images) ? p.images : Array.isArray(p.imageSource) ? p.imageSource : [],
      itemsPerBox: Number(p.itemsPerBox ?? p.itemsPerBox ?? 1),
      categoryId: p.categoryId ?? undefined,
      inStock: Boolean(p.inStock ?? true),
      sNo: p.sNo ?? undefined,
      // copy remaining fields as-is for flexibility
      ...p,
    };
  };

  const addToCart = (product: Product | CartItem['product'], quantity: number) => {
    if (!product || quantity <= 0) return;
    const norm = normalizeProductForCart(product);

    setItems((prev) => {
      const existing = prev.find((it) => it.product.id === norm.id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        toast.success(`Updated ${norm.name} quantity to ${newQty}`);
        return prev.map((it) =>
          it.product.id === norm.id ? { ...it, quantity: newQty } : it
        );
      } else {
        toast.success(`Added ${norm.name} to cart`);
        return [...prev, { product: norm, quantity }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => {
      const found = prev.find((it) => it.product.id === productId);
      if (found) toast.success(`Removed ${found.product.name} from cart`);
      return prev.filter((it) => it.product.id !== productId);
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) => prev.map((it) => (it.product.id === productId ? { ...it, quantity } : it)));
  };

  const clearCart = () => {
    setItems([]);
    // toast.success('Cart cleared');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        itemCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
