import { Header } from '../components/shared/Header';
import { Footer } from '../components/shared/Footer';
import { Breadcrumb } from '../components/shared/Breadcrumb';
import { AboutService } from '../components/shared/AboutService';
import { FAQ } from '../components/shared/FAQ';
import { SEOHead } from '../components/shared/SEOHead';
import { MobileScrollWrapper } from '../components/shared/MobileScrollWrapper';
import { HeroSection } from '../components/m3c/HeroSection';
import { M3CHero } from '../components/m3c/M3CHero';
import { StatsSection } from '../components/m3c/StatsSection';
import { M3CProblems } from '../components/m3c/M3CProblems';
import { FeaturesSection } from '../components/m3c/FeaturesSection';
import { M3CIntegrations } from '../components/m3c/M3CIntegrations';
import { ComparisonSection } from '../components/m3c/ComparisonSection';
import { TestimonialsSection } from '../components/m3c/TestimonialsSection';
import { FinalCTASection } from '../components/m3c/FinalCTASection';

interface M3CPageProps {
  onNavigate?: (page: string) => void;
  previousPage?: string;
}

export function M3CPage({ onNavigate, previousPage }: M3CPageProps) {
  const faqItems = [
    {
      question: "How does M3C Quantum differ from traditional email delivery platforms?",
      answer: "M3C Quantum goes beyond basic SMTP relay by providing multi-channel messaging orchestration across email, SMS, WhatsApp, and push notifications from a single unified API. Unlike traditional platforms that focus solely on email, M3C offers intelligent channel selection, real-time failover, advanced analytics, and enterprise-grade compliance features. Our platform includes built-in deliverability optimization, suppression list management, and detailed tracking that traditional SMTP services lack."
    },
    {
      question: "Can M3C integrate with our existing application infrastructure?",
      answer: "Yes, M3C Quantum integrates seamlessly with any application through our comprehensive REST API, SMTP relay, and SDK support for major programming languages including Python, Node.js, PHP, Java, and .NET. We provide detailed documentation, code examples, and migration tools to help you transition from existing providers like SendGrid, Mailgun, or Amazon SES with minimal code changes. Our team offers full technical support during integration."
    },
    {
      question: "What email volume can M3C handle and how does pricing scale?",
      answer: "M3C Quantum is built for enterprise scale, handling from thousands to millions of messages per hour with auto-scaling infrastructure. Our pricing is transparent and volume-based, starting with a generous free tier and scaling linearly without surprise charges. Unlike competitors who charge for contact storage or features, we only bill for messages sent. High-volume customers receive dedicated support and custom pricing tailored to their needs."
    },
    {
      question: "How does M3C ensure email deliverability and inbox placement?",
      answer: "M3C Quantum employs a multi-layered deliverability strategy including dedicated IP warming, domain reputation monitoring, ISP feedback loop processing, and automated bounce/complaint handling. Our platform maintains relationships with major ISPs, monitors sender scores in real-time, and provides actionable recommendations to improve inbox placement. We achieve industry-leading delivery rates above 99% through continuous optimization and proactive monitoring."
    },
    {
      question: "What compliance and security features does M3C provide?",
      answer: "M3C Quantum is fully compliant with GDPR, CAN-SPAM, CASL, and data residency requirements. We provide automatic unsubscribe management, double opt-in workflows, audit trails, data encryption in transit and at rest, and SOC 2 Type II certification. Our platform includes built-in tools for managing consent, processing deletion requests, and generating compliance reports for regulatory audits."
    },
    {
      question: "How does M3C handle delivery failures and channel failover?",
      answer: "M3C Quantum features intelligent failover that automatically retries failed messages and can switch between communication channels (email to SMS, for example) based on predefined rules. Our platform categorizes bounce types, automatically suppresses invalid addresses, and provides detailed webhook notifications for every delivery event. You maintain complete visibility and control over retry logic, timeout settings, and escalation workflows."
    }
  ];

  return (
    <>
      <SEOHead
        title="M3C.quantum | Reliable Transactional Email API & Multi-Channel Messaging"
        description="Enterprise transactional email delivery with 99.99% uptime. DPDPA-compliant, India-based infrastructure for Email, SMS, and WhatsApp messaging via a single REST API."
        keywords="transactional email API, email delivery service, SMS API, WhatsApp API, multi-channel messaging, DPDPA compliance, India email service, REST API messaging, enterprise email, SMTP relay"
        canonicalUrl="https://www.netgainstechnologies.com/service/m3c-quantum/"
        robots="index, follow"
      />
      
      <MobileScrollWrapper
        header={
          <Header 
            activeService="M3C Quantum"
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
                    { label: "M3C Quantum" }
                  ]
                : previousPage === 'quickfinder'
                ? [
                    { label: "Quick Finder", href: "quickfinder", onClick: () => onNavigate?.('quickfinder') },
                    { label: "M3C Quantum" }
                  ]
                : [
                    { label: "Services" },
                    { label: "M3C Quantum" }
                  ]
            }
            onNavigate={onNavigate}
          />
          
          {/* Hero Section - H1 */}
          <HeroSection onNavigate={onNavigate} />
          
          {/* M3C Hero with Code Examples */}
          <M3CHero onNavigate={onNavigate} />

          {/* About This Service Section - H2 */}
          <AboutService
            title="What is M3C Quantum Messaging Platform?"
            description="M3C Quantum is a comprehensive multi-channel messaging platform that enables businesses to send transactional and marketing communications across email, SMS, WhatsApp, and push notifications through a single unified API. Unlike traditional email service providers that only handle SMTP delivery, M3C Quantum provides intelligent channel orchestration, real-time analytics, and enterprise-grade compliance tools. Our platform is designed for developers who need reliable, scalable messaging infrastructure with advanced features like A/B testing, template management, suppression list handling, and detailed delivery tracking. Whether you're sending order confirmations, password resets, marketing campaigns, or critical alerts, M3C Quantum ensures your messages reach customers through their preferred channels with industry-leading deliverability rates."
            keyPoints={[
              "Multi-channel messaging orchestration across email, SMS, WhatsApp, and push notifications from a single API, reducing integration complexity",
              "Enterprise-scale infrastructure processes millions of messages per hour with auto-scaling, guaranteed delivery SLAs, and 99.99% uptime",
              "Advanced deliverability optimization includes dedicated IP warming, domain reputation monitoring, ISP feedback loops, and real-time bounce handling",
              "Comprehensive developer tools with RESTful API, SMTP relay, webhooks, SDKs for all major languages, and detailed code documentation",
              "Full compliance support for GDPR, CAN-SPAM, CASL with automated unsubscribe management, consent tracking, and audit trail reporting",
              "Real-time analytics dashboard provides detailed insights on delivery rates, open rates, click tracking, engagement metrics, and ROI measurement"
            ]}
            accentColor="#F54900"
          />
          
          {/* Stats Section */}
          <StatsSection />
          
          {/* Problems Section - H2 */}
          <M3CProblems />
          
          {/* Features Section - H2 with H3 cards */}
          <FeaturesSection />
          
          {/* Integrations Section - H2 */}
          <M3CIntegrations />
          
          {/* Comparison Section - H2 */}
          <ComparisonSection />
          
          {/* Testimonials Section - H2 */}
          <TestimonialsSection />

          {/* FAQ Section - H2 with H3 questions */}
          <FAQ
            title="Frequently Asked Questions"
            subtitle="Get answers to common questions about M3C Quantum Messaging Platform"
            items={faqItems}
            accentColor="#F54900"
            serviceId="m3c"
            onNavigate={onNavigate}
          />
          
          {/* Final CTA Section */}
          <FinalCTASection onNavigate={onNavigate} />
          
          {/* Global Footer */}
          <Footer onNavigate={onNavigate} />
        </div>
      </MobileScrollWrapper>
    </>
  );
}
