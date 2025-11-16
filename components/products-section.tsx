'use client';

import React, { useMemo } from 'react';
import { ProductCard } from '@/components/product-card';
import productsList from '@/public/data/ProductsList';

/**
 * Product shape produced for ProductCard
 * (derived from your CrackerProduct)
 */
export type FlattenedProduct = {
  id: string; // unique id (we use categoryId + sNo)
  name: string;
  mrpPrice: number;
  afterDiscountPrice: number;
  itemsPerBox: number;
  images: string[];
  inStock: boolean;
  categoryId: number;
  sNo: number;
  // any other fields you want to pass through
};

export function ProductsSection() {
  // flatten categories -> products (memoized)
  const products = useMemo<FlattenedProduct[]>(() => {
    if (!Array.isArray(productsList)) return []
    const out: FlattenedProduct[] = []
    productsList.forEach((cat: any) => {
      const catId = cat.categoryId ?? 0
      const items = Array.isArray(cat.items) ? cat.items : []
      items.forEach((it: any) => {
        const id = `${catId}-${it.sNo ?? Math.random().toString(36).slice(2, 9)}`
        out.push({
          id,
          name: it.name,
          mrpPrice: Number(it.mrpPrice ?? it.mrpPrice ?? 0),
          afterDiscountPrice: Number(it.afterDiscountPrice ?? 0),
          itemsPerBox: Number(it.itemsPerBox ?? it.itemsPerBox ?? 1),
          images: Array.isArray(it.imageSource) ? it.imageSource : [],
          inStock:it?.inStock ?? true,
          categoryId: catId,
          sNo: it.sNo ?? 0,
        })
      })
    })
    return out
  }, [])

  return (
    <section id="products" className="py-12 bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold text-brand-navy">Our Premium Collection</h2>
          <p className="mt-2 text-gray-600 max-w-2xl mx-auto">
            Handpicked factory-direct fireworks — quality you can trust.
          </p>
        </div>

        <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
