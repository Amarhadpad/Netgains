import { blogSlugs } from './blogRoutes';

export const SITE_ORIGIN = 'https://www.netgainstechnologies.com';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.png`;

export interface RouteMetadata {
  path: string;
  title: string;
  description: string;
  indexable: boolean;
  ogType?: 'website' | 'article';
  shareImage: string;
  publishedAt?: string;
  author?: string;
  tags?: string[];
}

const route = (
  path: string,
  title: string,
  description: string,
  ogType: RouteMetadata['ogType'] = 'website',
  publishedAt?: string,
): RouteMetadata => ({
  path,
  title,
  description,
  indexable: true,
  ogType,
  shareImage: DEFAULT_OG_IMAGE,
  publishedAt,
});

export const staticRouteMetadata: Record<string, RouteMetadata> = {
  '/': route(
    '/',
    'Enterprise Email, Cloud & Security Solutions | NetGains',
    'NetGains delivers enterprise email, Microsoft 365, Google Workspace, cloud infrastructure and security solutions with India-hosted support.',
  ),
  '/about/': route(
    '/about/',
    'About NetGains - Enterprise Messaging & Compliance Solutions',
    'NetGains Technologies delivers mission-critical messaging, compliance hosting, and scalable infrastructure solutions for financial institutions worldwide.',
  ),
  '/careers/': route(
    '/careers/',
    'Careers at NetGains Technologies - Join Our Team',
    'Join NetGains Technologies and build your career in email infrastructure, deliverability, and enterprise SaaS solutions.',
  ),
  '/contact/': route(
    '/contact/',
    'Contact NetGains Technologies',
    'Contact NetGains for enterprise email, cloud, security, infrastructure, and compliance solutions.',
  ),
  '/solutions/': route(
    '/solutions/',
    'Solutions - NetGains Cloud Solutions for Every Business',
    'Discover tailored cloud solutions for your industry. NetGains delivers enterprise-grade solutions that drive business success.',
  ),
  '/privacypolicy/': route(
    '/privacypolicy/',
    'Privacy Policy | NetGains Technologies',
    'Learn how NetGains Technologies protects privacy, secures information, and handles personal data.',
  ),
  '/termsofservice/': route(
    '/termsofservice/',
    'Terms of Service | NetGains Technologies',
    'Review the terms governing use of NetGains Technologies websites, products, and services.',
  ),
  '/cookiepolicy/': route(
    '/cookiepolicy/',
    'Cookie Policy | NetGains Technologies',
    'Learn how NetGains Technologies uses cookies and similar technologies.',
  ),
  '/resellerpartner/': route(
    '/resellerpartner/',
    'Reseller & Partner Program - NetGains Enterprise SaaS Solutions',
    "Join NetGains' Reseller & Partner Program and deliver enterprise-grade messaging, compliance hosting, and secure infrastructure solutions.",
  ),
  '/pricingdemo/': route(
    '/pricingdemo/',
    'Pricing and Product Demo | NetGains Technologies',
    'Request NetGains product pricing and a personalized demonstration for your organization.',
  ),
  '/getstarted/': route(
    '/getstarted/',
    'Get Started with NetGains Technologies',
    'Tell NetGains about your requirements and get started with the right enterprise technology solution.',
  ),
  '/service/microsoft365/': route(
    '/service/microsoft365/',
    'Microsoft 365 Services for Business | NetGains',
    'Enterprise Microsoft 365 services with business email, Teams collaboration, advanced security, and seamless migration support from NetGains.',
  ),
  '/service/google-workspace/': route(
    '/service/google-workspace/',
    'Google Workspace India | Plans, Pricing & Local Support | NetGains',
    'Authorized Google Cloud Partner in India with Indian data residency, local support, INR billing, and zero-downtime migration.',
  ),
  '/service/officeconnect/': route(
    '/service/officeconnect/',
    'OfficeConnect - Enterprise Email & Collaboration Platform | NetGains',
    'OfficeConnect delivers enterprise-grade email, team chat, video conferencing, and collaboration tools in one unified platform.',
  ),
  '/service/smarthybrid/': route(
    '/service/smarthybrid/',
    'SmartHybrid - Cost-Effective Hybrid Email | NetGains',
    'SmartHybrid integrates with Microsoft 365 and Google Workspace to reduce email licensing costs through smarter mailbox allocation.',
  ),
  '/service/spamfence/': route(
    '/service/spamfence/',
    'SpamFence AI Email Security | Phishing & BEC Protection | NetGains',
    'Protect your organization from advanced phishing, BEC, and ransomware with SpamFence AI-driven behavioral email security.',
  ),
  '/service/wafence/': route(
    '/service/wafence/',
    'WAFence WAF | AI-Powered Web Application & API Security',
    'Secure web applications and APIs from OWASP Top 10 threats, DDoS, and bots with WAFence.',
  ),
  '/service/data-loss-prevention/': route(
    '/service/data-loss-prevention/',
    'AI-Powered Data Loss Prevention - Protect Sensitive Data | NetGains',
    'Prevent sensitive data leaks through email, cloud storage, and endpoints with AI-powered content inspection and compliance controls.',
  ),
  '/service/esigner-net/': route(
    '/service/esigner-net/',
    'eSigner.NET | High-Volume Digital Signature & Secure Mailing Platform',
    'Automate high-volume digital contracts with certificate-based signing, secure encryption, and independent SMTP delivery.',
  ),
  '/service/m3c-quantum/': route(
    '/service/m3c-quantum/',
    'M3C.quantum | Reliable Transactional Email API & Multi-Channel Messaging',
    'Enterprise transactional email delivery and multi-channel messaging with India-based infrastructure and a unified REST API.',
  ),
  '/service/m3c-promo/': route(
    '/service/m3c-promo/',
    'M3C Promo - Promotional Email API for Developers | NetGains',
    'A developer-friendly promotional email platform with REST APIs, webhooks, automation, testing, and real-time analytics.',
  ),
  '/service/trove/': route(
    '/service/trove/',
    'Trove Email Archiving - Secure Compliance & Legal Discovery | NetGains',
    'Enterprise email archiving with automatic capture, instant search, encrypted tamper-proof storage, and legal discovery.',
  ),
  '/service/trove-m365/': route(
    '/service/trove-m365/',
    'Trove.M365 - Enterprise Microsoft 365 Archiving with AI Intelligence',
    'Transform Microsoft 365 email management with AI-powered archiving, automated compliance, and intelligent search.',
  ),
  '/service/flexcloud-platform/': route(
    '/service/flexcloud-platform/',
    'FlexCloud Platform - Fully Managed Private Cloud Infrastructure',
    'Enterprise-grade private cloud infrastructure with high availability, advanced security, disaster recovery, and managed services.',
  ),
  '/service/dnssync/': route(
    '/service/dnssync/',
    'DNSSync - Enterprise DNS Orchestration & Multi-Provider Management',
    'Eliminate DNS downtime with multi-provider synchronization across AWS Route53, Cloudflare, Google DNS, and Azure.',
  ),
  '/resource/documentation/': route(
    '/resource/documentation/',
    'Product Documentation | NetGains Technologies',
    'Find product documentation, implementation guidance, and technical resources for NetGains solutions.',
  ),
  '/resource/support-center/': route(
    '/resource/support-center/',
    'Support Center | NetGains Technologies',
    'Find support resources and assistance for NetGains products and services.',
  ),
  '/resource/email-architecture/': route(
    '/resource/email-architecture/',
    'Email Delivery Infrastructure & Traffic-Segmented Architecture | NetGains',
    'Explore NetGains enterprise email infrastructure for business, transactional, and promotional email delivery.',
    'article',
  ),
  '/resource/email-architecture-docs/': route(
    '/resource/email-architecture-docs/',
    'Email Infrastructure Documentation - Technical Architecture Guide | NetGains',
    'Technical documentation for NetGains enterprise email delivery architecture, security, reliability, and integration.',
    'article',
  ),
  '/resource/quick-finder/': route(
    '/resource/quick-finder/',
    'Quick Finder - Find Your Perfect Solution | NetGains',
    'Use the NetGains Quick Finder to identify the product that best matches your business requirements.',
  ),
  '/blog/': route(
    '/blog/',
    'Email Marketing & Infrastructure Blog - Expert Insights | NetGains',
    'Expert insights on email deliverability, email marketing, email infrastructure, spam prevention, and enterprise email solutions.',
  ),
};

export const blogTitles: Record<string, string> = {
  'access-archived-email-microsoft-365-outage': 'How to Access Archived Email During a Microsoft 365 Outage',
  'how-to-open-eml-file': 'How to Open an EML File With or Without Outlook',
  'm3c-quantum-transactional-email': 'Transactional Email: Reliable Delivery for Modern Businesses',
  'trove-m365-email-archiving': 'Microsoft 365 Email Archiving: Why Modern Businesses Need More Than Storage',
  'upgrade-to-officeconnect': 'Outgrown Your Mail Server? Why OfficeConnect Is the Upgrade Your Team Needs',
  'ssl-certificate-errors-dotnet': 'How to Fix SSL Certificate Problem Errors in .NET Applications',
  'email-infrastructure-guide': 'Building Enterprise Email Infrastructure: A Complete Guide',
  'why-email-infrastructure-is-not-just-another-server': 'Why Email Infrastructure Is Not Just Another Server',
  'choosing-email-delivery-stack': 'Choosing the Right Email Delivery Stack',
  'double-opt-in': 'Improving Sender Reputation with Single and Double Opt-in',
  'free-esp': 'Why Free Email Providers Should Not Send Your Campaigns',
  'avoid-gmail-spam': 'How to Avoid Gmail Spam Classification from Suspicious URLs',
  'email-accounts-expire': 'Why and When Do Email Accounts Expire?',
  'gmail-spam-reasons': 'Why Email Lands in Gmail Spam',
  'warming-email-list': 'Before You Email Your List - Read This First',
  'big-data-strategies': 'Big Data Strategies for Email Marketing',
  'shun-purchasing-list': 'Why You Should Avoid Purchasing Email Lists',
  'gmail-tabs-impact': 'Impact of Gmail Tabs on Email Marketing',
  'bulk-mail-best-practices': 'Best Practices for Bulk Mail Senders and Postmasters',
  'unsubscribe-mistakes': 'Email Marketing Mistakes That Lead to Unsubscribes',
  'why-spam-folder': 'Why Is My Email Going to the Spam Folder?',
  'deliverability-best-practices': 'Effective Email Deliverability Best Practices',
  'extend-outlook-storage-microsoft-365': 'How to Extend Outlook Storage in Microsoft 365',
  'find-oldest-gmail-emails': 'How to Find Oldest Emails in Gmail',
  'email-deliverability-best-practices': 'Email Deliverability Best Practices: The Complete Guide',
  'avoid-spam-filters': 'How to Avoid Spam Filters: Essential Tactics',
  'build-email-list': 'How to Build a High-Quality Email List',
  'microsoft-365-vs-google-workspace': 'Microsoft 365 vs Google Workspace: Complete Comparison',
};

const blogDates: Record<string, string> = {
  'access-archived-email-microsoft-365-outage': '2026-11-28',
  'how-to-open-eml-file': '2026-11-28',
  'm3c-quantum-transactional-email': '2026-09-02',
  'trove-m365-email-archiving': '2026-09-02',
  'upgrade-to-officeconnect': '2026-09-02',
  'ssl-certificate-errors-dotnet': '2025-12-23',
  'email-infrastructure-guide': '2024-12-28',
  'why-email-infrastructure-is-not-just-another-server': '2024-12-27',
  'choosing-email-delivery-stack': '2026-01-16',
  'double-opt-in': '2024-12-20',
  'free-esp': '2024-12-18',
  'avoid-gmail-spam': '2024-12-16',
  'email-accounts-expire': '2024-12-15',
  'gmail-spam-reasons': '2024-12-14',
  'warming-email-list': '2024-12-13',
  'big-data-strategies': '2024-12-12',
  'shun-purchasing-list': '2024-12-11',
  'gmail-tabs-impact': '2024-12-10',
  'bulk-mail-best-practices': '2024-12-09',
  'unsubscribe-mistakes': '2024-12-08',
  'why-spam-folder': '2024-12-07',
  'deliverability-best-practices': '2024-12-06',
  'extend-outlook-storage-microsoft-365': '2024-12-14',
  'find-oldest-gmail-emails': '2025-12-07',
  'email-deliverability-best-practices': '2024-12-11',
  'avoid-spam-filters': '2024-12-10',
  'build-email-list': '2024-12-09',
  'microsoft-365-vs-google-workspace': '2026-01-08',
};

const blogDescriptions: Record<string, string> = {
  'access-archived-email-microsoft-365-outage': 'See how Trove.M365 lets teams open archived email during a Microsoft 365 outage, how it differs from cold storage, and how to test archive access.',
  'how-to-open-eml-file': 'Open an EML file in Outlook, Outlook on the web or free Thunderbird. Learn how to read exported email offline and troubleshoot missing content.',
  'email-infrastructure-guide': 'Learn how to design secure, scalable enterprise email infrastructure, including authentication, deliverability, capacity planning, compliance, and operating costs.',
  'choosing-email-delivery-stack': 'Compare in-house email infrastructure, global providers, and NetGains across control, compliance, deliverability, operational risk, and long-term cost.',
  'ssl-certificate-errors-dotnet': 'Diagnose and correctly resolve SSL and TLS certificate validation errors in .NET without disabling security checks.',
  'double-opt-in': 'Learn how single and double opt-in affect sender reputation, list quality, engagement, and email deliverability.',
  'avoid-spam-filters': 'Use email authentication, list hygiene, content practices, and sender reputation controls to keep legitimate marketing email out of spam.',
};

const blogShareImages: Record<string, string> = {
  'access-archived-email-microsoft-365-outage': `${SITE_ORIGIN}/blog/diagrams/microsoft-365-outage-email-access.webp`,
  'how-to-open-eml-file': `${SITE_ORIGIN}/blog/diagrams/eml-file-open-options.webp`,
};

const blogTags: Record<string, string[]> = {
  'access-archived-email-microsoft-365-outage': [
    'Microsoft 365',
    'Exchange Online',
    'email archiving',
    'email continuity',
    'Trove.M365',
  ],
  'how-to-open-eml-file': [
    'EML files',
    'Outlook',
    'Thunderbird',
    'email archiving',
    'Trove.M365',
  ],
};

const routeAliases: Record<string, string> = {
  home: '/',
  landing: '/',
  about: '/about/',
  'Aboutus.html': '/about/',
  careers: '/careers/',
  'Careers.html': '/careers/',
  contact: '/contact/',
  solutions: '/solutions/',
  'Products.html': '/solutions/',
  privacypolicy: '/privacypolicy/',
  termsofservice: '/termsofservice/',
  cookiepolicy: '/cookiepolicy/',
  resellerpartner: '/resellerpartner/',
  pricingdemo: '/pricingdemo/',
  getstarted: '/getstarted/',
  blog: '/blog/',
  'resource/blog': '/blog/',
  documentation: '/resource/documentation/',
  'resource/documentation': '/resource/documentation/',
  supportcenter: '/resource/support-center/',
  'resource/support-center': '/resource/support-center/',
  emailarchitecture: '/resource/email-architecture/',
  'resource/email-architecture': '/resource/email-architecture/',
  emailarchitecturedocs: '/resource/email-architecture-docs/',
  'resource/email-architecture-docs': '/resource/email-architecture-docs/',
  quickfinder: '/resource/quick-finder/',
  'resource/quick-finder': '/resource/quick-finder/',
  microsoft365: '/service/microsoft365/',
  'service/microsoft365': '/service/microsoft365/',
  googleworkspace: '/service/google-workspace/',
  'service/google-workspace': '/service/google-workspace/',
  officeconnect: '/service/officeconnect/',
  'service/officeconnect': '/service/officeconnect/',
  'email-on-mobile-devices.html': '/service/officeconnect/',
  'email-administration.html': '/service/officeconnect/',
  smarthybrid: '/service/smarthybrid/',
  'service/smarthybrid': '/service/smarthybrid/',
  spamfence: '/service/spamfence/',
  'service/spamfence': '/service/spamfence/',
  wafence: '/service/wafence/',
  'service/wafence': '/service/wafence/',
  dlp: '/service/data-loss-prevention/',
  'service/data-loss-prevention': '/service/data-loss-prevention/',
  esigner: '/service/esigner-net/',
  'service/esigner-net': '/service/esigner-net/',
  m3c: '/service/m3c-quantum/',
  'service/m3c-quantum': '/service/m3c-quantum/',
  promo: '/service/m3c-promo/',
  'service/m3c-promo': '/service/m3c-promo/',
  trove: '/service/trove/',
  'service/trove': '/service/trove/',
  trovem365: '/service/trove-m365/',
  'service/trove-m365': '/service/trove-m365/',
  flexcloud: '/service/flexcloud-platform/',
  'service/flexcloud-platform': '/service/flexcloud-platform/',
  dnssync: '/service/dnssync/',
  'service/dnssync': '/service/dnssync/',
};

export const approvedCanonicalPaths = [
  ...Object.keys(staticRouteMetadata),
  ...blogSlugs.map((slug) => `/blog/${slug}/`),
];

export function getRouteMetadata(routeValue: string): RouteMetadata {
  const parsedPath = routeValue.startsWith('http')
    ? new URL(routeValue).pathname
    : routeValue.split('?')[0];
  const clean = parsedPath.replace(/^\/+|\/+$/g, '');

  const articleMatch = clean.match(/^blog\/([^/]+)$/);
  if (articleMatch && blogSlugs.includes(articleMatch[1] as (typeof blogSlugs)[number])) {
    const slug = articleMatch[1];
    const title = blogTitles[slug] || 'NetGains Blog';
    const usesApprovedSeoTitle =
      slug === 'access-archived-email-microsoft-365-outage' ||
      slug === 'how-to-open-eml-file';
    const articleMetadata = route(
      `/blog/${slug}/`,
      usesApprovedSeoTitle ? title : `${title} | NetGains Blog`,
      blogDescriptions[slug] || `${title}. Expert guidance from NetGains on enterprise email, infrastructure, security, and deliverability.`,
      'article',
      blogDates[slug],
    );
    return {
      ...articleMetadata,
      author: 'NetGains Team',
      shareImage: blogShareImages[slug] || articleMetadata.shareImage,
      tags: blogTags[slug],
    };
  }

  const canonicalPath = routeAliases[clean] || (clean ? `/${clean}/` : '/');
  const metadata = staticRouteMetadata[canonicalPath];
  if (metadata) return metadata;

  return {
    path: '',
    title: 'Page Not Found | NetGains Technologies',
    description: 'The requested page could not be found.',
    indexable: false,
    ogType: 'website',
    shareImage: DEFAULT_OG_IMAGE,
  };
}

export function getStructuredData(metadata: RouteMetadata): object[] {
  const canonical = metadata.path ? absoluteUrl(metadata.path) : SITE_ORIGIN;
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: 'NetGains Technologies',
    url: `${SITE_ORIGIN}/`,
    logo: { '@type': 'ImageObject', url: DEFAULT_OG_IMAGE },
  };

  const website = metadata.path === '/'
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: 'NetGains Technologies',
        description: metadata.description,
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        inLanguage: 'en',
      }
    : null;

  const segments = metadata.path.split('/').filter(Boolean);
  const breadcrumb = segments.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          ...segments.map((segment, index) => ({
            '@type': 'ListItem',
            position: index + 2,
            name: index === segments.length - 1
              ? metadata.title.replace(/ \| .*$/, '')
              : segment.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
            item: absoluteUrl(`/${segments.slice(0, index + 1).join('/')}/`),
          })),
        ],
      }
    : null;

  const article = metadata.ogType === 'article' && metadata.publishedAt
    ? {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: metadata.title.replace(/ \| NetGains Blog$/, ''),
        description: metadata.description,
        url: canonical,
        image: metadata.shareImage,
        datePublished: metadata.publishedAt,
        dateModified: metadata.publishedAt,
        author: { '@type': 'Organization', name: metadata.author || 'NetGains Team' },
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
      }
    : null;

  const officeConnect = metadata.path === '/service/officeconnect/'
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'OfficeConnect',
        applicationCategory: 'BusinessApplication',
        provider: { '@id': `${SITE_ORIGIN}/#organization` },
        description: 'OfficeConnect is an enterprise-grade email and collaboration platform that combines business email, team chat, video conferencing, and productivity tools in one unified solution. Perfect for businesses seeking seamless communication and collaboration.',
        featureList: [
          'Business Email Hosting',
          'Team Chat & Messaging',
          'HD Video Conferencing',
          'Shared Calendars',
          'Document Collaboration',
          'Cloud Storage',
          'Mobile Apps',
          '24/7 Support',
        ],
        operatingSystem: 'Windows, macOS, Linux, iOS, Android',
      }
    : null;

  const m3cQuantum = metadata.path === '/service/m3c-quantum/'
    ? {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'M3C.quantum',
        applicationCategory: 'MessagingApplication',
        operatingSystem: 'Web-based',
        description: 'Enterprise transactional email delivery with 99.99% uptime. DPDPA-compliant, India-based infrastructure for Email, SMS, and WhatsApp messaging via a single REST API.',
        featureList: [
          'Multi-channel messaging (Email, SMS, WhatsApp)',
          'REST API with 99.99% uptime SLA',
          'DPDPA and Indian data residency compliance',
          'Real-time delivery analytics and tracking',
          'Intelligent channel failover',
          'Advanced deliverability optimization',
        ],
      }
    : null;

  const m3cFaq = metadata.path === '/service/m3c-quantum/'
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does M3C Quantum differ from traditional email delivery platforms?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'M3C Quantum goes beyond basic SMTP relay by providing multi-channel messaging orchestration across email, SMS, WhatsApp, and push notifications from a single unified API. Unlike traditional platforms that focus solely on email, M3C offers intelligent channel selection, real-time failover, advanced analytics, and enterprise-grade compliance features. Our platform includes built-in deliverability optimization, suppression list management, and detailed tracking that traditional SMTP services lack.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can M3C integrate with our existing application infrastructure?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes, M3C Quantum integrates seamlessly with any application through our comprehensive REST API, SMTP relay, and SDK support for major programming languages including Python, Node.js, PHP, Java, and .NET. We provide detailed documentation, code examples, and migration tools to help you transition from existing providers like SendGrid, Mailgun, or Amazon SES with minimal code changes. Our team offers full technical support during integration.',
            },
          },
          {
            '@type': 'Question',
            name: 'What email volume can M3C handle and how does pricing scale?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'M3C Quantum is built for enterprise scale, handling from thousands to millions of messages per hour with auto-scaling infrastructure. Our pricing is transparent and volume-based, starting with a generous free tier and scaling linearly without surprise charges. Unlike competitors who charge for contact storage or features, we only bill for messages sent. High-volume customers receive dedicated support and custom pricing tailored to their needs.',
            },
          },
          {
            '@type': 'Question',
            name: 'How does M3C ensure email deliverability and inbox placement?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'M3C Quantum employs a multi-layered deliverability strategy including dedicated IP warming, domain reputation monitoring, ISP feedback loop processing, and automated bounce/complaint handling. Our platform maintains relationships with major ISPs, monitors sender scores in real-time, and provides actionable recommendations to improve inbox placement. We achieve industry-leading delivery rates above 99% through continuous optimization and proactive monitoring.',
            },
          },
          {
            '@type': 'Question',
            name: 'What compliance and security features does M3C provide?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'M3C Quantum is fully compliant with GDPR, CAN-SPAM, CASL, and data residency requirements. We provide automatic unsubscribe management, double opt-in workflows, audit trails, data encryption in transit and at rest, and SOC 2 Type II certification. Our platform includes built-in tools for managing consent, processing deletion requests, and generating compliance reports for regulatory audits.',
            },
          },
          {
            '@type': 'Question',
            name: 'How does M3C handle delivery failures and channel failover?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'M3C Quantum features intelligent failover that automatically retries failed messages and can switch between communication channels (email to SMS, for example) based on predefined rules. Our platform categorizes bounce types, automatically suppresses invalid addresses, and provides detailed webhook notifications for every delivery event. You maintain complete visibility and control over retry logic, timeout settings, and escalation workflows.',
            },
          },
        ],
      }
    : null;

  return [
    organization,
    website,
    breadcrumb,
    article,
    officeConnect,
    m3cQuantum,
    m3cFaq,
  ].filter(Boolean) as object[];
}

export function absoluteUrl(path: string): string {
  return path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`;
}

export function renderSitemap(): string {
  const urls = approvedCanonicalPaths
    .map((path) => `  <url>\n    <loc>${absoluteUrl(path)}</loc>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
