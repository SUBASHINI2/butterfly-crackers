'use client';

import { Shield, Truck, BadgeCheck, Award } from 'lucide-react';

const features = [
  {
    icon: BadgeCheck,
    title: 'Factory-Direct Pricing',
    description:
      'Skip the middleman and get the best prices directly from our manufacturing facility.',
  },
  {
    icon: Shield,
    title: 'Safety-Tested Products',
    description:
      'Every product undergoes rigorous quality and safety testing to ensure worry-free celebrations.',
  },
  {
    icon: Truck,
    title: 'Fast Shipping',
    description:
      'Quick and reliable delivery across the country with secure packaging.',
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description:
      'Over a decade of expertise in creating stunning fireworks displays.',
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-20 bg-gradient-to-br from-brand-cream via-brand-50 to-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-3xl font-bold text-brand-navy sm:text-4xl md:text-5xl">
            Why Choose Butterfly Crackers?
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Your trusted partner for safe, spectacular, and affordable fireworks
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group rounded-2xl bg-white p-6 shadow-md transition-all hover:shadow-xl hover:-translate-y-1 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="mb-4 inline-flex rounded-full bg-brand-50 p-3 transition-colors group-hover:bg-brand-orange">
                <feature.icon className="h-6 w-6 text-brand-orange transition-colors group-hover:text-white" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-brand-navy">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-3xl bg-gradient-brand p-8 text-center text-white shadow-xl animate-fade-in md:p-12">
          <h3 className="text-2xl font-bold sm:text-3xl">
            Factory-Direct Excellence
          </h3>
          <p className="mt-4 text-lg opacity-90 max-w-3xl mx-auto">
            Since 2010, Butterfly Crackers has been manufacturing premium fireworks
            with a focus on safety, quality, and customer satisfaction. Our
            state-of-the-art facility ensures every product meets the highest
            standards.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-12">
            <div>
              <p className="text-4xl font-bold">15+</p>
              <p className="mt-1 opacity-90">Years Experience</p>
            </div>
            <div>
              <p className="text-4xl font-bold">10k+</p>
              <p className="mt-1 opacity-90">Products Sold</p>
            </div>
            <div>
              <p className="text-4xl font-bold">100%</p>
              <p className="mt-1 opacity-90">Quality Assured</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
