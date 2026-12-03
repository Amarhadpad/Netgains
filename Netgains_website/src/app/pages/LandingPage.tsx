import { lazy, Suspense } from 'react';
import { Header } from '../components/shared/Header';
import { Breadcrumb } from '../components/shared/Breadcrumb';
import { SEOHead } from '../components/shared/SEOHead';
import { MobileScrollWrapper } from '../components/shared/MobileScrollWrapper';
import { LandingHero } from '../components/landing/LandingHero';

const lazyDeferredSection = (exportName: string) =>
  lazy(async () => {
    const module = await import('../components/landing/deferredLandingSections');
    return { default: module[exportName as keyof typeof module] };
  });

const LandingStats = lazyDeferredSection('LandingStats');
const LandingValueProposition = lazyDeferredSection('LandingValueProposition');
const LandingServices = lazyDeferredSection('LandingServices');
const LandingFeaturedProducts = lazyDeferredSection('LandingFeaturedProducts');
const LandingInnovations = lazyDeferredSection('LandingInnovations');
const LandingWhyChoose = lazyDeferredSection('LandingWhyChoose');
const LandingTrustCompliance = lazyDeferredSection('LandingTrustCompliance');
const LandingTestimonials = lazyDeferredSection('LandingTestimonials');
const LandingInsights = lazyDeferredSection('LandingInsights');
const LandingCTA = lazyDeferredSection('LandingCTA');
const FloatingQuickFinder = lazyDeferredSection('FloatingQuickFinder');
const Footer = lazyDeferredSection('Footer');

interface LandingPageProps {
  onNavigate?: (page: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  return (
    <>
      <SEOHead
        title="NetGains - Enterprise SaaS Offerings for Modern Business"
        description="Empowering businesses with cutting-edge cloud solutions. From email services to security, infrastructure, and compliance - all hosted in India with 24/7 support."
        canonicalUrl="https://www.netgainstechnologies.com/"
        robots="index, follow"
      />
      
      <MobileScrollWrapper
        header={<Header onNavigate={onNavigate} activeService="" />}
      >
        <div className="bg-white">
          <main>
            {/* Hero Section */}
            <LandingHero onNavigate={onNavigate} />
            
            <Suspense fallback={null}>
              {/* Stats Section */}
              <LandingStats />
              
              {/* Value Proposition Section */}
              <LandingValueProposition onNavigate={onNavigate} />
              
              {/* Services Section */}
              <LandingServices onNavigate={onNavigate} />
              
              {/* Featured Products Section */}
              <LandingFeaturedProducts onNavigate={onNavigate} />
              
              {/* Innovations Section */}
              <LandingInnovations onNavigate={onNavigate} />
              
              {/* Why Choose Us Section */}
              <LandingWhyChoose />
              
              {/* Trust & Compliance Section */}
              <LandingTrustCompliance />
              
              {/* Testimonials Section */}
              <LandingTestimonials />
              
              {/* Insights Section */}
              <LandingInsights onNavigate={onNavigate} />
              
              {/* CTA Section */}
              <LandingCTA onNavigate={onNavigate} />
              
              {/* Floating Quick Finder */}
              <FloatingQuickFinder onNavigate={onNavigate} />
            </Suspense>
          </main>
          
          <Suspense fallback={null}>
            <Footer onNavigate={onNavigate} />
          </Suspense>
        </div>
      </MobileScrollWrapper>
    </>
  );
}
