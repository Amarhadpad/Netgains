import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Header } from "../components/shared/Header";
import { Footer } from "../components/shared/Footer";
import { Breadcrumb } from "../components/shared/Breadcrumb";
import { MobileScrollWrapper } from "../components/shared/MobileScrollWrapper";
import { Microsoft365V2Hero } from "../components/microsoft365v2/Microsoft365V2Hero";
import { Microsoft365V2TrustBar } from "../components/microsoft365v2/Microsoft365V2TrustBar";
import { Microsoft365V2WhyChoose } from "../components/microsoft365v2/Microsoft365V2WhyChoose";
import { Microsoft365V2Plans } from "../components/microsoft365v2/Microsoft365V2Plans";
import { Microsoft365V2Migration } from "../components/microsoft365v2/Microsoft365V2Migration";
import { Microsoft365V2Comparison } from "../components/microsoft365v2/Microsoft365V2Comparison";
import { Microsoft365V2FAQ } from "../components/microsoft365v2/Microsoft365V2FAQ";
import { Microsoft365V2CTA } from "../components/microsoft365v2/Microsoft365V2CTA";
import microsoft365Logo from "@/assets/1e921ab8b769bb1ebfbc5cd05676543c0f774f88.png";

interface Microsoft365V2PageProps {
  onNavigate?: (page: string) => void;
  previousPage?: string;
}

export function Microsoft365V2Page({ onNavigate, previousPage }: Microsoft365V2PageProps) {

  useEffect(() => {
    document.documentElement.style.scrollBehavior = "smooth";
    return () => {
      document.documentElement.style.scrollBehavior = "auto";
    };
  }, []);

  const faqItems = [
    {
      question: "Why should I buy Microsoft 365 from NetGains instead of directly from Microsoft?",
      answer: "Microsoft 365 costs the same regardless of where you buy. But when you buy direct from Microsoft, you get basic online support with 24-48 hour response times. With NetGains, you get 24/7 phone support in Hindi & English, free migration, dedicated account manager, and SpamFence security integration — all at no extra cost."
    },
    {
      question: "How long does migration from Gmail/Google Workspace take?",
      answer: "Most migrations complete in 5-7 days. We follow a proven process: Day 1 (discovery), Day 2-3 (setup), Day 4-5 (data migration), Day 6-7 (user onboarding). For urgent migrations, we can complete everything over a weekend. Zero downtime guaranteed."
    },
    {
      question: "Will I lose any emails during migration?",
      answer: "No. We guarantee zero data loss. Our migration process includes multiple verification steps to ensure every email, attachment, contact, and calendar entry is transferred. We also maintain your original email system as backup for 30 days post-migration."
    },
    {
      question: "What happens if I have issues after migration?",
      answer: "Every migration includes 90 days of dedicated post-migration support. Call us anytime — day or night — and our engineers will help. Most issues are resolved in under 30 minutes."
    },
    {
      question: "Can I mix different Microsoft 365 plans for different users?",
      answer: "Yes! You can assign different plans to different users based on their needs. For example, executives can get Business Premium (advanced security) while staff gets Business Basic (web apps only). We help you optimize licensing costs."
    },
    {
      question: "What's the difference between Business Standard and Business Premium?",
      answer: "Business Standard includes desktop Office apps, Outlook, Teams, and 1TB storage. Business Premium adds advanced security: threat protection, mobile device management (MDM), Azure Information Protection, and conditional access policies. Choose Premium if you handle sensitive data or need mobile device security."
    },
    {
      question: "Do you provide training for our team?",
      answer: "Yes, free training is included. We conduct live training sessions (in-person or virtual) covering Outlook, Teams, OneDrive, and SharePoint. We also provide video tutorials and quick reference guides. Additional advanced training available at extra cost."
    },
    {
      question: "Can we try Microsoft 365 before committing?",
      answer: "Absolutely! We provide a 30-day free trial with full functionality. We'll migrate a test group of users so you can evaluate everything before committing. No credit card required for trial."
    },
    {
      question: "What if we need to add or remove users later?",
      answer: "You can add or remove users anytime. On annual plans, new users are prorated. Removed users' data is archived for 90 days. Just email your account manager or call support — changes are implemented within 2 hours during business hours."
    },
    {
      question: "Is SpamFence security really necessary? Microsoft 365 has built-in security.",
      answer: "Microsoft's Exchange Online Protection (EOP) catches about 70% of spam and threats. SpamFence catches 99.9% including zero-day threats, ransomware, and sophisticated phishing. For most businesses, SpamFence pays for itself by preventing just one successful attack."
    },
    {
      question: "What payment terms do you offer?",
      answer: "We offer monthly and annual billing. Annual plans save 14% (equivalent to 2 months free). For businesses with 50+ users, we offer quarterly payment terms. We accept bank transfer, credit card, and for established businesses, we can provide 30-day payment terms."
    },
    {
      question: "What happens to our data if we decide to leave Microsoft 365?",
      answer: "Your data is always yours. We provide free export of all emails, contacts, calendars, and OneDrive files in standard formats. We also assist with migration to your new platform. No lock-in, no data hostage situations."
    }
  ];

  // Structured Data: FAQ Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  };

  // Structured Data: Product Schema for Microsoft 365 Plans
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "Microsoft 365 Business Services India",
    "description": "Enterprise Microsoft 365 services with business email, Teams collaboration, advanced security, and seamless migration support from NetGains.",
    "brand": {
      "@type": "Brand",
      "name": "Microsoft 365"
    },
    "provider": {
      "@id": "https://www.netgainstechnologies.com/#organization"
    },
    "offers": [
      {
        "@type": "Offer",
        "name": "Microsoft 365 Business Basic"
      },
      {
        "@type": "Offer",
        "name": "Microsoft 365 Business Standard"
      },
      {
        "@type": "Offer",
        "name": "Microsoft 365 Business Premium"
      }
    ]
  };

  return (
    <>
      <Helmet>
        {/* Open Graph / Social Media */}
        <meta property="og:title" content="Microsoft 365 Services for Business | NetGains" />
        <meta 
          property="og:description" 
          content="Enterprise Microsoft 365 services with business email, Teams collaboration, advanced security, and seamless migration support from NetGains." 
        />
        <meta property="og:image" content={microsoft365Logo} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.netgainstechnologies.com/service/microsoft365" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Microsoft 365 Services for Business | NetGains" />
        <meta 
          name="twitter:description" 
          content="Enterprise Microsoft 365 services with business email, Teams collaboration, advanced security, and seamless migration support from NetGains." 
        />
        <meta name="twitter:image" content={microsoft365Logo} />
        
        {/* Structured Data: FAQ Schema */}
        <script type="application/ld+json">
          {JSON.stringify(faqSchema)}
        </script>

        {/* Structured Data: Product Schema */}
        <script type="application/ld+json">
          {JSON.stringify(productSchema)}
        </script>
      </Helmet>

      <MobileScrollWrapper
        header={
          <Header
            activeService="Microsoft 365"
            onNavigate={onNavigate}
          />
        }
      >
        <div className="min-h-screen bg-white">
          {/* Breadcrumb */}
          <Breadcrumb
            items={
              previousPage === 'solutions'
                ? [
                    { label: "Solutions", href: "solutions", onClick: () => onNavigate?.('solutions') },
                    { label: "Microsoft 365" }
                  ]
                : previousPage === 'quickfinder'
                ? [
                    { label: "Quick Finder", href: "quickfinder", onClick: () => onNavigate?.('quickfinder') },
                    { label: "Microsoft 365" }
                  ]
                : [
                    { label: "Services" },
                    { label: "Microsoft 365" }
                  ]
            }
            onNavigate={onNavigate}
          />

          {/* Sections */}
          <Microsoft365V2Hero onNavigate={onNavigate} />
          <Microsoft365V2TrustBar />
          <Microsoft365V2WhyChoose />

          {/* 👇 SCROLL TARGET */}
          <section id="m365-plans">
            <Microsoft365V2Plans onNavigate={onNavigate} />
          </section>

          <Microsoft365V2Migration onNavigate={onNavigate} />
          <Microsoft365V2Comparison />
          <Microsoft365V2FAQ onNavigate={onNavigate} />
          <Microsoft365V2CTA onNavigate={onNavigate} />

          <Footer onNavigate={onNavigate} />
        </div>
      </MobileScrollWrapper>
    </>
  );
}
