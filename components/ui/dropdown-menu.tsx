'use client'

import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown, X, Search as SearchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

/**
 * ManualDropdown exports:
 * - ManualDropdown (wrap)
 * - ManualDropdownTrigger (button)
 * - ManualDropdownContent (the panel)
 */

export function ManualDropdown({
  children,
}: {
  children: React.ReactNode
}) {
  return <div>{children}</div>
}

/* Trigger: simply forwards ref and props */
export const ManualDropdownTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & { label?: string }
>(({ children, className, ...props }, ref) => {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      className={cn(
        'inline-flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-brand-orange',
        className
      )}
    >
      {children}
      <ChevronDown className="h-4 w-4" />
    </button>
  )
})
ManualDropdownTrigger.displayName = 'ManualDropdownTrigger'

type ManualDropdownContentProps = {
  open: boolean
  anchorRef: React.RefObject<HTMLElement | null>
  onClose: () => void
  search: string
  setSearch: (s: string) => void
  filteredCategories: string[]
  setFilteredCategories: any
  categories: string[]
  onSelectCategory: (c: string) => void
}

/* Content: portal, fixed positioned, includes the search + list UI */
export function ManualDropdownContent({
  open,
  anchorRef,
  onClose,
  search,
  setSearch,
  filteredCategories,
  setFilteredCategories,
  categories,
  onSelectCategory,
}: ManualDropdownContentProps) {
  const panelRef = useRef<HTMLDivElement | null>(null)
  const [style, setStyle] = useState<React.CSSProperties>({ display: 'none' })

  // position the fixed panel relative to anchor
  const positionPanel = () => {
    const anchor = anchorRef.current
    if (!anchor) return
    const rect = anchor.getBoundingClientRect()
    const width = 400 // equal to w-80 (20rem)
    const gap = 8
    const top = rect.bottom + gap
    // right-align to the trigger's right edge if possible
    const left = Math.max(rect.right - width, 8)
    setStyle({
      position: 'fixed',
      top: `${top}px`,
      left: `${left}px`,
      width: `${width}px`,
      zIndex: 99999,
      display: 'block',
    })
  }

  useEffect(() => {
    if (open) {
      positionPanel()
      window.addEventListener('resize', positionPanel)
      window.addEventListener('scroll', positionPanel, { passive: true })
    } else {
      window.removeEventListener('resize', positionPanel)
      window.removeEventListener('scroll', positionPanel)
    }
    return () => {
      window.removeEventListener('resize', positionPanel)
      window.removeEventListener('scroll', positionPanel)
    }
  }, [open, anchorRef])

  // close on outside click / escape
  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      const panel = panelRef.current
      const anchor = anchorRef.current
      if (!panel) return
      if (panel.contains(e.target as Node)) return
      if (anchor && anchor.contains(e.target as Node)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, anchorRef, onClose])

  // Render nothing when closed
  if (!open) return null

  // Panel inner content
  const panel = (
    <div
      ref={panelRef}
      style={style}
      role="menu"
      aria-label="Categories"
      className="p-3 rounded-xl shadow-lg bg-white ring-1 ring-black ring-opacity-5 font-sans"
    >
      <div className="relative mb-3">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />

        <input
          value={search}
          onChange={(e) => {
            const q = e.target.value
            setSearch(q)
            setFilteredCategories(
              categories.filter((c) => c.toLowerCase().includes(q.toLowerCase()))
            )
          }}
          placeholder="Search categories..."
          className="
            w-full pl-10 pr-10 py-2
            rounded-lg border border-gray-200
            text-sm font-medium text-gray-700 outline-none
            focus:border-brand-orange focus:ring-0
            transition
          "
          autoFocus
        />

        {search !== '' && (
          <button
            onClick={() => {
              setSearch('')
              setFilteredCategories(categories)
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* list */}
      {filteredCategories.length > 0 ? (
        <div className="max-h-64 overflow-y-auto">
          <div className="grid grid-cols-2 gap-x-4">
            {filteredCategories.map((category, idx) => {
              // left column items (idx % 2 === 0) get a faint right divider
              const isLeft = idx % 2 === 0
              return (
                <button
                  key={category}
                  onClick={() => onSelectCategory(category)}
                  className={cn(
                    'w-full text-left py-3 px-2 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-orange rounded-sm',
                    // bottom border for row separation (applies to both columns)
                    'border-b border-gray-100',
                    // vertical divider on left column
                    isLeft ? 'pr-4 border-r border-gray-100' : 'pl-4'
                  )}
                  type="button"
                >
                  <span className="block text-sm font-semibold text-gray-800">{category}</span>
                  {/* optional small description line could go here */}
                  {/* <span className="block text-xs text-gray-400 mt-0.5">X items</span> */}
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-8 px-4">
          <div className="rounded-full bg-gray-100 p-4">
            <SearchIcon className="h-7 w-7 text-gray-300" />
          </div>
          <p className="mt-3 text-sm font-semibold text-gray-700">No categories found</p>
          <p className="text-xs text-gray-400">Try searching with another name</p>
        </div>
      )}
    </div>
  )

  return createPortal(panel, document.body)
}
