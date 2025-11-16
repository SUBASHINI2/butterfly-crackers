# Butterfly Crackers - Factory-Direct Fireworks

A modern, responsive e-commerce landing page built with Next.js 14 for Butterfly Crackers, showcasing factory-direct fireworks with a premium user experience.

## Features

- **Modern Design**: Premium aesthetic with brand colors from logo, soft shadows, and smooth animations
- **Responsive Layout**: Fully responsive from mobile to desktop
- **Shopping Cart**: Persistent cart with localStorage, real-time updates, and slide-over panel
- **Image Slider**: Touch-enabled product image galleries with swipe support
- **Smooth Navigation**: Anchor scroll navigation with sticky header
- **Animations**: Entrance animations, hover effects, and add-to-cart feedback
- **Accessibility**: Keyboard navigation, ARIA labels, and semantic HTML
- **SEO Optimized**: Proper meta tags, Open Graph support

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS with custom theme
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Icons**: Lucide React
- **State Management**: React Context API
- **Notifications**: Sonner for toast messages
- **Font**: Poppins (Google Fonts)

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Main landing page
│   └── globals.css         # Global styles
├── components/
│   ├── header.tsx          # Header with navigation
│   ├── hero.tsx            # Hero section
│   ├── products-section.tsx # Products grid
│   ├── product-card.tsx    # Individual product card
│   ├── image-slider.tsx    # Product image carousel
│   ├── about-section.tsx   # About us section
│   ├── footer.tsx          # Footer with newsletter
│   └── floating-cart.tsx   # Shopping cart drawer
├── lib/
│   ├── cart-context.tsx    # Cart state management
│   └── products.ts         # Mock product data
├── types/
│   └── index.ts            # TypeScript interfaces
├── components/ui/          # shadcn/ui components
└── public/
    └── logo.png            # Brand logo
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

### Build

Create a production build:

```bash
npm run build
```

### Start Production Server

After building, start the production server:

```bash
npm run start
```

### Type Checking

Run TypeScript type checking:

```bash
npm run typecheck
```

## Configuration

### Brand Colors

The theme uses colors extracted from the Butterfly Crackers logo:

- **Orange**: `#F7931E` - Primary brand color
- **Red**: `#FF6B35` - Accent color
- **Blue**: `#0891B2` - Secondary accent
- **Navy**: `#1E3A5F` - Dark text color
- **Cream**: `#F5E6D3` - Background accent

Colors are configured in `tailwind.config.ts` and available as `brand-*` utilities.

### Custom Animations

The project includes custom Tailwind animations:
- `animate-fade-in` - Fade in from bottom
- `animate-slide-in-left` - Slide in from left
- `animate-slide-in-right` - Slide in from right
- `animate-scale-in` - Scale up entrance
- `animate-fly-to-cart` - Flying cart animation

## Features Detail

### Shopping Cart

- Persistent storage using localStorage
- Add/remove items with quantity control
- Real-time total calculation
- Slide-over drawer interface
- Item count badge on cart icon
- Toast notifications for cart actions

### Product Catalog

- 9 mock products across 5 categories:
  - Rockets
  - Sparklers
  - Bombs
  - Ground Spinners
  - Flower Pots
- Each product includes:
  - Image slider with 3 images
  - Name, description, price
  - Pieces per box information
  - Quantity stepper
  - Add to cart functionality

### Navigation

- Smooth scroll to sections
- Mobile hamburger menu
- Categories dropdown
- Sticky header with backdrop blur
- Cart icon with item count

### Responsive Design

- Mobile-first approach
- Breakpoints:
  - Mobile: < 640px
  - Tablet: 640px - 1024px
  - Desktop: > 1024px
- Adaptive layouts for all sections
- Touch-friendly interactions

## Customization

### Adding Products

Edit `lib/products.ts` to add or modify products:

```typescript
{
  id: 'unique-id',
  name: 'Product Name',
  description: 'Product description',
  price: 299,
  piecesPerBox: 12,
  category: 'Rockets',
  images: ['url1', 'url2', 'url3'],
  inStock: true,
}
```

### Modifying Colors

Update colors in `tailwind.config.ts`:

```typescript
colors: {
  brand: {
    orange: '#F7931E',
    red: '#FF6B35',
    // ... add custom colors
  }
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance

- Static export ready (`output: 'export'`)
- Optimized images with next/image
- Code splitting and lazy loading
- Minimal client-side JavaScript
- Fast page loads

## License

All rights reserved - Butterfly Crackers

## Contact

For inquiries:
- Email: info@butterflycrackers.com
- Phone: +91 12345 67890
- Location: Sivakasi, Tamil Nadu 626189
