'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Minus, Plus, ShoppingCart, Package, Trash2 } from 'lucide-react';
import { useCart } from '@/lib/cart-context';
import type { FlattenedProduct } from './products-section';

// small helper to build the product object the cart expects
function buildCartProduct(p: FlattenedProduct) {
  return {
    id: p.id,
    name: p.name,
    price: p.afterDiscountPrice,
    mrpPrice: p.mrpPrice,
    images: p.images ?? [],
    itemsPerBox: p.itemsPerBox,
    inStock: p.inStock,
    categoryId: p.categoryId,
    sNo: p.sNo,
  };
}

interface ProductCardProps {
  product: FlattenedProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { items, addToCart, removeFromCart, updateQuantity } = useCart();

  // check if this product is in cart & its current quantity
  const cartItem = items.find((it) => it.product.id === product.id);
  const quantityInCart = cartItem?.quantity ?? 0;

  // local UI state to disable buttons briefly while updating
  const [loading, setLoading] = useState(false);

  // Add one (used by Add button and + button)
  const handleAddOne = () => {
    setLoading(true);
    const cartProduct = buildCartProduct(product);
    addToCart(cartProduct as any, 1);
    // Provider toast + state updated; small debounce for UX
    setTimeout(() => setLoading(false), 300);
  };

  // Increase quantity (if already in cart)
  const handleIncrease = () => {
    setLoading(true);
    // using updateQuantity if item exists ensures exact quantity
    if (quantityInCart > 0) {
      updateQuantity(product.id, quantityInCart + 1);
    } else {
      const cartProduct = buildCartProduct(product);
      addToCart(cartProduct as any, 1);
    }
    setTimeout(() => setLoading(false), 200);
  };

  // Decrease quantity (if > 1), or remove when 1 and user hits delete/trash
  const handleDecreaseOrDelete = () => {
    if (quantityInCart <= 1) {
      // remove
      setLoading(true);
      removeFromCart(product.id);
      setTimeout(() => setLoading(false), 200);
    } else {
      setLoading(true);
      updateQuantity(product.id, quantityInCart - 1);
      setTimeout(() => setLoading(false), 200);
    }
  };

  return (
    <article className="group bg-white rounded-2xl shadow-sm hover:shadow-lg transition-shadow overflow-hidden">
      {/* image area */}
      <div className="relative aspect-[4/3] bg-gray-100">
        {product.images && product.images.length > 0 ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 300px, 500px"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">No image</div>
        )}

        {product.inStock && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-green-500 px-2 py-1 text-xs font-semibold text-white">
            In Stock
          </span>
        )}
      </div>

      {/* content */}
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{product.name}</h3>

        <div className="mt-2 flex items-center text-xs text-gray-500 gap-3">
          <Package className="h-4 w-4" />
          <span>{product.itemsPerBox} pieces / box</span>
        </div>

        <div className="mt-3 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="text-sm text-gray-500">
              <span className="line-through">₹{product.mrpPrice.toFixed(0)}</span>
            </div>
            <div className="text-lg font-extrabold text-brand-red">₹{product.afterDiscountPrice.toFixed(0)}</div>
            <div className="text-xs text-gray-400">per box</div>
          </div>

          {/* ---- Add-to-cart OR compact qty control ---- */}
          <div className="flex items-center">
            {/* If not in cart: show Add to Cart */}
            {quantityInCart === 0 ? (
              <Button
                className="bg-brand-orange text-white hover:bg-brand-600 px-4 py-2 rounded-full"
                onClick={handleAddOne}
                disabled={!product.inStock || loading}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to cart
              </Button>
            ) : (
              /* Compact control: left (delete or minus), qty center, plus right */
              <div className="inline-flex items-center gap-3 rounded-full border border-yellow-400 px-3 py-1 bg-white">
                <button
                  onClick={handleDecreaseOrDelete}
                  aria-label={quantityInCart === 1 ? 'Delete item' : 'Decrease quantity'}
                  className="p-1 rounded-full hover:bg-gray-100"
                  disabled={loading}
                >
                  {quantityInCart === 1 ? (
                    <Trash2 className="h-4 w-4 text-gray-700" />
                  ) : (
                    <Minus className="h-4 w-4 text-gray-700" />
                  )}
                </button>

                <div className="min-w-[30px] text-center font-semibold">
                  {quantityInCart}
                </div>

                <button
                  onClick={handleIncrease}
                  aria-label="Increase quantity"
                  className="p-1 rounded-full hover:bg-gray-100"
                  disabled={loading}
                >
                  <Plus className="h-4 w-4 text-gray-700" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
