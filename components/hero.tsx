'use client';

import React, { useLayoutEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Sparkles, Rocket } from 'lucide-react';
import Image from 'next/image';
import { motion, useAnimation } from 'framer-motion';

export function Hero() {
  const rootRef = useRef<HTMLElement | null>(null);
  const leftRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);

  const controlsLeft = useAnimation();
  const controlsRight = useAnimation();

  const scrollToSection = (id: string) => {
    const element = document.querySelector(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useLayoutEffect(() => {
    // Apply initial states synchronously before paint to avoid flash/blank.
    // set() is synchronous so the starting transform/opacities are in place.
    try {
      controlsLeft.set({ x: -160, opacity: 0 });
      controlsRight.set({ scale: 0.82, opacity: 0 });
    } catch (err) {
      // ignore if controls not ready
    }

    const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

    let stopLoopTimeout: number | undefined;

    (async () => {
      try {
        // animate left in
        controlsLeft.start({
          x: 0,
          opacity: 1,
          transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.12 },
        });

        // initial pop-in for right
        await controlsRight.start({
          scale: 1,
          opacity: 1,
          transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.28 },
        });

        if (!prefersReducedMotion) {
          // start subtle zoom loop
          controlsRight.start({
            scale: [1, 1.08, 1],
            transition: {
              duration: 1.2,
              ease: 'easeInOut',
              repeat: Infinity,
              repeatType: 'loop',
            },
          });

          // stop loop after 10s and settle to scale:1
          stopLoopTimeout = window.setTimeout(() => {
            try {
              controlsRight.stop();
            } catch {}
            controlsRight.start({
              scale: 1,
              transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
            });
          }, 10000);
        } else {
          // If reduced motion is preferred, just ensure final settled state.
          controlsRight.start({ scale: 1, transition: { duration: 0.4 } });
        }
      } catch (err) {
        // If animations fail, ensure elements are visible so UI isn't broken
        try {
          controlsLeft.set({ x: 0, opacity: 1 });
          controlsRight.set({ scale: 1, opacity: 1 });
        } catch {}
      }
    })();

    return () => {
      if (stopLoopTimeout) window.clearTimeout(stopLoopTimeout);
      try {
        controlsLeft.stop();
        controlsRight.stop();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // controls are stable; we intentionally run this once at mount

  return (
    <section
      id="home"
      ref={rootRef}
      className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-brand-100 to-brand-cream h-[65vh] md:h-screen"
    >
      <div className="absolute inset-0 bg-gradient-brand opacity-10" />

      {/* Make container fill height and center content vertically */}
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        <div className="flex flex-col items-center text-center lg:flex-row lg:text-left w-full">
          {/* LEFT: content - animate from left (hidden on mobile via responsive utilities) */}
          <motion.div
            ref={leftRef}
            className="hidden sm:block flex-1 space-y-6"
            animate={controlsLeft}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-md">
              <Sparkles className="h-5 w-5 text-brand-orange" />
              <span className="text-sm font-semibold text-brand-navy">Factory-Direct Quality</span>
            </div>

            <h1 className="text-4xl font-bold leading-tight text-brand-navy sm:text-5xl md:text-6xl lg:text-7xl">
              Butterfly Crackers
            </h1>

            <p className="text-xl text-gray-700 sm:text-2xl md:text-3xl">Factory-direct Fireworks</p>

            <p className="max-w-2xl text-base text-gray-600 sm:text-lg">
              Light up your celebrations with premium fireworks delivered straight from our factory. Quality assured, safety tested, and priced right.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <Button
                size="lg"
                className="bg-brand-orange text-white hover:bg-brand-600 shadow-lg transition-all hover:scale-105 hover:shadow-xl"
                onClick={() => scrollToSection('#products')}
              >
                <Rocket className="mr-2 h-5 w-5" />
                Shop Bestsellers
              </Button>
            </div>

            <div className="flex flex-wrap justify-center gap-8 pt-8 lg:justify-start">
              <div className="text-center">
                <p className="text-3xl font-bold text-brand-red">500+</p>
                <p className="text-sm text-gray-600">Happy Customers</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-brand-orange">100%</p>
                <p className="text-sm text-gray-600">Safety Tested</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-brand-blue">24/7</p>
                <p className="text-sm text-gray-600">Support</p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT: image block - zoom animation */}
          <div className="mt-12 flex-1 lg:mt-0">
            <div className="relative">
              <div className="absolute -inset-4 rounded-full bg-gradient-brand opacity-20 blur-3xl" />
              <div className="relative aspect-square max-w-lg mx-auto h-full flex items-center justify-center">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-48 w-48 rounded-full bg-gradient-to-br from-brand-orange to-brand-red opacity-20 blur-2xl" />
                </div>

                <motion.div
                  ref={rightRef}
                  className="relative z-10 flex h-full items-center justify-center"
                  animate={controlsRight}
                >
                  <div className="text-center space-y-4">
                    <Image
                      src="/assets/logo/logo.png"
                      alt="Butterfly Crackers"
                      width={500}
                      height={500}
                      className="w-[300px] h-[300px] mx-auto sm:w-[500px] sm:h-[500px]"
                    />

                    <p className="text-gray-600">Celebrating moments since 2010</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brand-orange to-transparent" />
    </section>
  );
}
