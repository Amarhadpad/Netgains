import { Header } from "../components/shared/Header";
import { Footer } from "../components/shared/Footer";
import { Breadcrumb } from "../components/shared/Breadcrumb";
import { MobileScrollWrapper } from "../components/shared/MobileScrollWrapper";
import { SEOHead } from "../components/shared/SEOHead";
import { SmartHybridHero } from "../components/smarthybrid/SmartHybridHero";
import { SmartHybridStats } from "../components/smarthybrid/SmartHybridStats";
import { SmartHybridFeatures } from "../components/smarthybrid/SmartHybridFeatures";
import { SmartHybridHowItWorks } from "../components/smarthybrid/SmartHybridHowItWorks";
import { SmartHybridPlatformToggle } from "../components/smarthybrid/SmartHybridPlatformToggle";
import { SmartHybridPricing } from "../components/smarthybrid/SmartHybridPricing";
import { SmartHybridComparison } from "../components/smarthybrid/SmartHybridComparison";
import { SmartHybridTestimonials } from "../components/smarthybrid/SmartHybridTestimonials";
import { SmartHybridFAQ } from "../components/smarthybrid/SmartHybridFAQ";
import { SmartHybridCTA } from "../components/smarthybrid/SmartHybridCTA";

interface SmartHybridPageProps {
  onNavigate?: (page: string) => void;
  previousPage?: string;
}

export function SmartHybridPage({ onNavigate, previousPage }: SmartHybridPageProps) {
  // SEO structured data for SmartHybrid service
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "SmartHybrid",
    "serviceType": "Hybrid Email Platform Integration",
    "provider": {
      "@id": "https://www.netgainstechnologies.com/#organization"
    },
    "areaServed": {
      "@type": "Country",
      "name": "India"
    },
    "description": "SmartHybrid is a cost-smart hybrid email solution that seamlessly integrates with Google Workspace and Microsoft 365, allowing businesses to optimize licensing costs by giving power users premium mailboxes while keeping other employees on efficient OfficeConnect accounts. One domain, one admin panel, smarter licensing.",
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Cost Savings",
        "value": "Up to 60% reduction in licensing costs"
      },
      {
        "@type": "PropertyValue",
        "name": "Support",
        "value": "24x7 Customer Support"
      },
      {
        "@type": "PropertyValue",
        "name": "Data Location",
        "value": "Hosted in India"
      }
    ]
  };

  return (
    <>
      <SEOHead 
        title="SmartHybrid - Cost-Effective Hybrid Email for Microsoft 365 & Google Workspace | NetGains"
        description="SmartHybrid integrates seamlessly with Microsoft 365 and Google Workspace, reducing email licensing costs by up to 60%. Give power users premium mailboxes while keeping other employees on efficient OfficeConnect. One domain, one admin panel, smarter licensing. Book a free demo today."
        keywords="smart hybrid email, hybrid email solution, microsoft 365 hybrid, google workspace hybrid, email cost optimization, reduce microsoft 365 costs, reduce google workspace costs, hybrid mailbox solution, enterprise email integration, cost-effective email, mixed email environment, email license optimization, office 365 alternative, workspace alternative, unified email management"
        canonicalUrl="https://www.netgainstechnologies.com/service/smarthybrid"
        ogType="website"
        ogImage="https://www.netgainstechnologies.com/og-smarthybrid.png"
        robots="index, follow"
        jsonLd={structuredData}
      />
      
      <MobileScrollWrapper
        header={
          <Header 
            activeService="SmartHybrid"
            onNavigate={onNavigate}
          />
        }
      >
        <div className="min-h-screen bg-white">
          {/* Breadcrumb Navigation */}
          <Breadcrumb 
            items={
              previousPage === 'solutions'
                ? [
                    { label: "Solutions", href: "solutions", onClick: () => onNavigate?.('solutions') },
                    { label: "SmartHybrid" }
                  ]
                : previousPage === 'quickfinder'
                ? [
                    { label: "Quick Finder", href: "quickfinder", onClick: () => onNavigate?.('quickfinder') },
                    { label: "SmartHybrid" }
                  ]
                : [
                    { label: "Services" },
                    { label: "SmartHybrid" }
                  ]
            }
            onNavigate={onNavigate}
          />

          {/* Main Content with semantic HTML */}
          <main role="main" aria-label="SmartHybrid Hybrid Email Platform">
            {/* Page Sections */}
            <SmartHybridHero onNavigate={onNavigate} />
            
            <section aria-label="SmartHybrid Statistics and Benefits">
              <SmartHybridStats />
            </section>
            
            <section aria-label="SmartHybrid Key Features">
              <SmartHybridFeatures />
            </section>
            
            <section aria-label="How SmartHybrid Works">
              <SmartHybridHowItWorks />
            </section>
            
            <section aria-label="Platform Integration Options">
              <SmartHybridPlatformToggle onNavigate={onNavigate} />
            </section>
            
            <section aria-label="SmartHybrid Pricing and Savings" id="pricing">
              <SmartHybridPricing />
            </section>
            
            <section aria-label="Platform Comparison">
              <SmartHybridComparison />
            </section>
            
            <section aria-label="Customer Testimonials and Success Stories">
              <SmartHybridTestimonials />
            </section>
            
            <section aria-label="Frequently Asked Questions">
              <SmartHybridFAQ onNavigate={onNavigate} />
            </section>
            
            <section aria-label="Get Started with SmartHybrid">
              <SmartHybridCTA />
            </section>
          </main>

          {/* Global Footer */}
          <Footer onNavigate={onNavigate} />
        </div>
      </MobileScrollWrapper>
    </>
  );
}
