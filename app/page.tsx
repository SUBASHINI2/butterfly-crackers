import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { ProductsSection } from '@/components/products-section';
import { AboutSection } from '@/components/about-section';
import { Footer } from '@/components/footer';
import FireworksWithSound from '@/components/ui/FireworksEffect';
import { FloatingCart } from '@/components/floating-cart';
// import { FloatingCartManual } from '@/components/floating-cart';

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <Hero />
      <ProductsSection />
      <AboutSection />
      <Footer />
      <FloatingCart/>
{/* <FloatingCartManual/> */}
      {/* <FireworksWithSound /> */}
    </main>
  );
}
