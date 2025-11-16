'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { FloatingCartButton } from './ui/FloatingCartButton';
import { ShoppingCart, Menu, Search as SearchIcon, X as XIcon } from 'lucide-react';
import { useCart } from '@/lib/cart-context';

// Manual dropdown components
import {
  ManualDropdown,
  ManualDropdownTrigger,
  ManualDropdownContent,
} from './ui/dropdown-menu';

// Direct import from your TS file
import productsList from '@/public/data/ProductsList';

// Category type
interface CategoryList {
  name: string;
  categoryId: number;
  items: any[];
}

export function Header() {
  const { itemCount, setIsCartOpen } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // categories extracted from your data file
  const [categories, setCategories] = useState<string[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<string[]>([]);
  const [search, setSearch] = useState('');

  // dropdown control
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  const scrollToSection = (href: string) => {
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setMobileMenuOpen(false);
    }
  };

  // sync categories from file
  useEffect(() => {
    if (Array.isArray(productsList)) {
      const names = productsList.map((cat: CategoryList) => cat.name);
      setCategories(names);
      setFilteredCategories(names);
    }
  }, []);

  // search filter shared by desktop + mobile
  useEffect(() => {
    setFilteredCategories(
      categories.filter((c) =>
        c.toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [search, categories]);

  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'Products', href: '#products' },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">

            {/* LOGO */}
            <div className="flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2">
                <Image
                  src="/assets/logo/logoWithNoBg.png"
                  alt="Butterfly Crackers Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10"
                />
                <span className="hidden font-bold text-brand-red sm:inline-block">
                  Butterfly Crackers
                </span>
              </Link>
            </div>

            {/* DESKTOP NAVIGATION */}
            <nav className="hidden items-center gap-6 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => scrollToSection(item.href)}
                  className="text-sm font-medium text-gray-700 hover:text-brand-orange"
                >
                  {item.label}
                </button>
              ))}

              {/* DESKTOP CATEGORIES DROPDOWN */}
              <ManualDropdown>
                <ManualDropdownTrigger
                  ref={triggerRef}
                  onClick={() => setIsCategoriesOpen((s) => !s)}
                >
                  Categories
                </ManualDropdownTrigger>

                <ManualDropdownContent
                  open={isCategoriesOpen}
                  anchorRef={triggerRef}
                  onClose={() => setIsCategoriesOpen(false)}
                  search={search}
                  setSearch={setSearch}
                  filteredCategories={filteredCategories}
                  setFilteredCategories={setFilteredCategories}
                  categories={categories}
                  onSelectCategory={(cat) => {
                    scrollToSection('#products');
                    setSearch('');
                    setFilteredCategories(categories);
                    setIsCategoriesOpen(false);
                  }}
                />
              </ManualDropdown>
            </nav>

            {/* RIGHT SIDE: CART + MOBILE MENU */}
            <div className="flex items-center gap-4">

              {/* CART BUTTON */}
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setIsCartOpen(true)}
              >
                <ShoppingCart className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-brand-red text-xs text-white font-bold">
                    {itemCount}
                  </span>
                )}
              </Button>

              {/* MOBILE MENU */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>

                <SheetContent side="right" className="w-[300px] sm:w-[380px]">

                  <nav className="flex flex-col gap-4 mt-8">

                    {/* MOBILE LINKS */}
                    {navItems.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => scrollToSection(item.href)}
                        className="text-left text-lg text-gray-700 hover:text-brand-orange"
                      >
                        {item.label}
                      </button>
                    ))}

                    {/* MOBILE CATEGORIES SECTION */}
                    <div className="border-t pt-4">
                      <p className="mb-2 text-sm font-semibold text-gray-500">
                        Categories
                      </p>

                      {/* SEARCH BAR */}
                      <div className="relative mb-3">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />

                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search categories..."
                          className="w-full pl-10 pr-10 py-2 rounded-lg border border-gray-200 text-sm outline-none focus:border-brand-orange"
                        />

                        {search !== '' && (
                          <button
                            onClick={() => setSearch('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                          >
                            <XIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>

                      {/* SCROLLABLE CATEGORY LIST */}
                      <div className="max-h-[50vh] overflow-y-auto border rounded-lg bg-white">
                        {filteredCategories.map((category) => (
                          <button
                            key={category}
                            onClick={() => {
                              scrollToSection('#products');
                              setMobileMenuOpen(false);
                              setSearch('');
                            }}
                            className="
                              w-full text-left px-3 py-3
                              text-gray-700 text-[15px]
                              hover:bg-gray-50
                              border-b border-gray-200
                              last:border-none
                            "
                          >
                            {category}
                          </button>
                        ))}

                        {filteredCategories.length === 0 && (
                          <p className="text-center py-6 text-gray-500 text-sm">
                            No categories found
                          </p>
                        )}
                      </div>
                    </div>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>

          </div>
        </div>
      </header>

      <FloatingCartButton />
    </>
  );
}
