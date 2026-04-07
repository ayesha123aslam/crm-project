'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Check } from 'lucide-react';

interface PlanProps {
  name: string;
  price: number;
  description: string;
  features: string[];
  highlighted?: boolean;
}

const PricingCard = ({ name, price, description, features, highlighted }: PlanProps) => (
  <Card
    className={`p-8 relative transition-all duration-300 hover:shadow-xl ${
      highlighted ? 'border-2 border-gradient' : ''
    }`}
  >
    {highlighted && (
      <div className="absolute -top-4 left-1/2 -translate-x-1/2">
        <span className="bg-gradient-to-r from-teal-500 to-teal-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
          Most Popular
        </span>
      </div>
    )}

    <div className={highlighted ? 'pt-8' : ''}>
      <h3 className="text-2xl font-bold mb-2">{name}</h3>
      <p className="text-muted-foreground text-sm mb-4">{description}</p>

      <div className="mb-6">
        <span className="text-4xl font-bold">£{price}</span>
        <span className="text-muted-foreground ml-2">{name === 'Website Design' ? 'one-time' : '/month'}</span>
      </div>

      <Button
        className={
          highlighted
            ? 'w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white mb-6'
            : 'w-full mb-6'
        }
        variant={highlighted ? 'default' : 'outline'}
      >
        Get Started
      </Button>

      <div className="space-y-4">
        {features.map((feature, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-sm">{feature}</span>
          </div>
        ))}
      </div>
    </div>
  </Card>
);

export default function PricingPage() {
  const plans: PlanProps[] = [
    {
      name: 'SEO Marketing',
      price: 150,
      description: 'Monthly digital marketing service',
      features: [
        'Keyword research & optimization',
        'Content strategy & planning',
        'On-page SEO optimization',
        'Link building & outreach',
        'Monthly performance reports',
        'Technical SEO audit',
        'Competitor analysis',
        'Meta tags & schema markup',
      ],
    },
    {
      name: 'Website Design',
      price: 850,
      description: 'Complete one-time cost',
      features: [
        'Custom website design & build',
        'Mobile responsive layout',
        'Up to 10 pages included',
        'Contact & lead forms',
        'E-commerce integration',
        'SSL certificate',
        'All maintenance & updates included',
        'Lifetime free support',
        '1 year hosting included',
        'Backup & security setup',
      ],
      highlighted: true,
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-500/10 to-teal-400/10 dark:from-teal-900/20 dark:to-teal-800/20 border-b border-border">
        <div className="px-6 md:px-8 py-12 text-center">
          <h1 className="text-4xl font-bold mb-4">Our Services & Pricing</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Professional UK-based services for your call center, website, and digital marketing needs.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-12">
        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
          {plans.map((plan) => (
            <PricingCard key={plan.name} {...plan} />
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">Frequently Asked Questions</h2>

          <div className="space-y-6">
            {[
              {
                q: 'Can I change plans anytime?',
                a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect at the next billing cycle.',
              },
              {
                q: 'Is there a setup fee?',
                a: 'No, there are no setup fees or hidden charges. You only pay the monthly subscription price.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit cards, bank transfers, and digital payment methods.',
              },
              {
                q: 'Do you offer discounts for annual billing?',
                a: 'Yes! Get 20% off when you pay annually instead of monthly.',
              },
              {
                q: 'What happens if I exceed my plan limits?',
                a: 'We\'ll notify you when you\'re approaching your limits and help you upgrade to a suitable plan.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-6 bg-card border border-border rounded-lg hover:shadow-md transition-shadow"
              >
                <h3 className="font-semibold mb-2">{item.q}</h3>
                <p className="text-muted-foreground text-sm">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
