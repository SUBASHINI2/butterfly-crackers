'use client';

import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { CheckoutModal } from './CheckoutModal'; // <- make sure path is correct

export function FloatingCart() {
  const {
    items,
    total,
    itemCount,
    updateQuantity,
    removeFromCart,
    isCartOpen,
    setIsCartOpen,
    clearCart,
  } = useCart();

  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

  const handleProceed = () => {
    const minOrder = 2500;
    if (Number(total) < minOrder) {
      toast.error(`Minimum order value is ₹${minOrder}. Add more items to proceed.`);
      return;
    }
    setShowCheckoutModal(true);
  };

  const handleModalSuccess = (payload: any) => {
    // On successful order:
    // clearCart();
    setIsCartOpen(false);
    // You can also send payload to server if needed
    console.log('Order payload', payload);
  };

  return (
    <>
      <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Shopping Cart ({itemCount})
            </SheetTitle>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center p-6">
              <ShoppingBag className="h-24 w-24 text-gray-300" />
              <div>
                <p className="text-lg font-semibold text-gray-900">Your cart is empty</p>
                <p className="text-sm text-gray-500">Add some fireworks to get started!</p>
              </div>
              <Button onClick={() => setIsCartOpen(false)} className="bg-brand-orange hover:bg-brand-600">
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-auto py-4 px-4">
                <div className="space-y-4">
                  {items.map((item) => {
                    const qty = item.quantity;
                    const lineTotal = Number(item.product.price) * qty;

                    return (
                      <div key={item.product.id} className="flex gap-4 rounded-2xl border border-gray-200 p-4 bg-white">
                        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                          {item.product.images && item.product.images[0] ? (
                            <Image
                              src={item.product.images[0]}
                              alt={item.product.name}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-gray-400">No image</div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between">
                            <div className="min-w-0">
                              <h4 className="font-semibold text-gray-900 truncate">{item.product.name}</h4>
                              <p className="text-xs text-gray-500 mt-1">
                                {item.product.itemsPerBox ?? item.product.itemsPerBox} pieces / box
                              </p>
                            </div>

                            <div className="flex flex-col items-end">
                              <div className="text-sm text-gray-500">
                                <span className="line-through">₹{Number(item.product.mrpPrice).toFixed(0)}</span>
                              </div>
                              <div className="text-lg font-bold text-brand-red">₹{Number(item.product.price).toFixed(0)}</div>
                            </div>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex items-center gap-2 rounded-full border border-gray-300 px-2 py-1">
                              <button
                                onClick={() =>
                                  qty === 1 ? removeFromCart(item.product.id) : updateQuantity(item.product.id, qty - 1)
                                }
                                className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-gray-100"
                                aria-label={qty === 1 ? 'Remove item' : 'Decrease quantity'}
                              >
                                {qty === 1 ? <Trash2 className="h-4 w-4 text-gray-700" /> : <Minus className="h-4 w-4 text-gray-700" />}
                              </button>

                              <span className="w-8 text-center font-semibold">{qty}</span>

                              <button
                                onClick={() => updateQuantity(item.product.id, qty + 1)}
                                className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-gray-100"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-4 w-4 text-gray-700" />
                              </button>
                            </div>

                            <p className="font-bold text-brand-red">₹{lineTotal.toFixed(0)}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 px-4 pb-6 bg-white">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">₹{Number(total).toFixed(0)}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Shipping</span>
                    <span className="font-semibold text-green-600">Free</span>
                  </div>

                  <div className="flex justify-between border-t pt-3">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold text-brand-red">₹{Number(total).toFixed(0)}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <Button className="w-full bg-brand-orange text-white hover:bg-brand-600 h-12 text-lg" onClick={handleProceed}>
                    Proceed to Checkout
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Checkout modal */}
      <CheckoutModal
        open={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        total={Number(total)}
        onSuccess={handleModalSuccess}
      />
    </>
  );
}
