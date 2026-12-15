import type {
  PortfolioItem,
  PricingPackage,
  ServiceItem,
  SiteContent,
} from '../src/types/agency';

export const ASSET_IMAGES = {
  heroSkyline: '/src/assets/images/hero_hyderabad_skyline_1797345601334.jpg',
  luxuryVillas: '/src/assets/images/portfolio_luxury_villas_1797345599985.jpg',
  droneAerial: '/src/assets/images/portfolio_drone_aerial_1797345601072.jpg',
  penthouseInterior: '/src/assets/images/portfolio_penthouse_interior_1797345602027.jpg',
  commercialTower: '/src/assets/images/portfolio_commercial_tower_1797345602393.jpg',
  agencyStudio: '/src/assets/images/about_agency_studio_1797345603652.jpg',
} as const;

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'RM Ventures',
  tagline: 'Real Estate Digital Marketing Agency · Hyderabad',
  heroHeadline: 'We Turn Properties Into Opportunities.',
  heroSubtitle:
    'Strategic Real Estate Marketing That Generates Attention, Enquiries and Business Growth.',
  city: 'Hyderabad',
  state: 'Telangana',
  country: 'India',
  officeAddress: 'Financial District & Jubilee Hills Corridor, Hyderabad, Telangana 500032',
  phoneDisplay: '+91 90599 25182',
  phoneHref: 'tel:+919059925182',
  whatsappNumber: '919059925182',
  email: 'rahulrockey0987@gmail.com',
  workingHours: 'Monday – Saturday, 9:30 AM – 7:00 PM IST',
  serviceAreas: [
    'Financial District',
    'Kokapet & Neopolis',
    'Gachibowli',
    'Jubilee Hills',
    'Banjara Hills',
    'HITEC City & Madhapur',
    'Kondapur & Miyapur',
    'Tellapur & Kollur',
    'Kompally & Medchal',
    'Shamshabad & Airport Corridor',
  ],
  aboutIntro:
    'RM Ventures is a dedicated real estate digital marketing agency built specifically for Hyderabad builders, property developers, layout promoters, and commercial real estate teams. Rather than operating as a generalist agency, every campaign architecture, creative shoot, and landing page we produce is structured around how homebuyers and property investors actually research, evaluate, and book site visits.',
  mission:
    'To equip real estate developers and property businesses across Hyderabad with transparent, structured digital marketing systems that elevate project perception and generate qualified buyer enquiries.',
  vision:
    'To become Telangana’s most trusted marketing partner for residential, plotted, and commercial real estate launches—recognized for creative precision, ethical reporting, and measurable enquiry pipelines.',
  philosophy:
    'Great real estate marketing does not rely on inflated promises or generic templates. It combines architectural storytelling, micro-market audience intelligence, high-intent media buying, and fast enquiry-capture systems so sales teams spend their time speaking with serious prospects.',
  // Genuine testimonials only — intentionally empty until verified client reviews are added via Admin Dashboard.
  testimonials: [],
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-01',
    slug: 'real-estate-digital-marketing',
    order: 1,
    title: 'Real Estate Digital Marketing',
    shortDescription:
      'End-to-end digital launch strategy aligning brand positioning, media channels, and site-visit enquiry funnels for Hyderabad projects.',
    fullDescription:
      'We design full-funnel digital marketing roadmaps tailored to pre-launch, launch, and ready-to-move real estate inventory. From micro-market buyer personas to channel mix planning across Search, Meta, YouTube, and remarketing, every rupee of media spend is tracked toward verified enquiries.',
    benefits: [
      'Micro-market positioning tailored to Hyderabad buyer corridors (West, North, and South)',
      'Unified messaging across digital ads, landing pages, brochures, and WhatsApp follow-ups',
      'Transparent monthly reporting separating agency retainers from direct ad spend',
    ],
    deliverables: [
      'Go-to-market digital launch blueprint',
      'Audience & competitor corridor research',
      'Multi-channel campaign governance & monthly review',
    ],
    idealFor: 'Residential developers, gated community builders, and commercial projects',
    featured: true,
  },
  {
    id: 'srv-02',
    slug: 'instagram-and-facebook-marketing',
    order: 2,
    title: 'Instagram and Facebook Marketing',
    shortDescription:
      'Precision Meta Ads campaigns designed to showcase architectural lifestyle and capture high-intent property enquiries.',
    fullDescription:
      'Instagram and Facebook remain the strongest visual discovery platforms for luxury apartments, villas, and HMDA-approved open plots. We structure segmented ad sets using walk-through reels, carousel floor-plan stories, and Instant Forms integrated with CRM-ready qualification questions.',
    benefits: [
      'Targeted reach among IT professionals, NRI investors, and Hyderabad homebuyers',
      'Custom creative variations for awareness, consideration, and retargeting stages',
      'Lead qualification questions that filter budget and preferred unit configuration',
    ],
    deliverables: [
      'Meta Business Manager & Pixel/CAPI setup',
      'Campaign structuring & A/B creative testing',
      'Weekly optimization & cost-per-enquiry tracking',
    ],
    idealFor: 'Apartment launches, villa communities, and plotted developments',
    featured: true,
  },
  {
    id: 'srv-03',
    slug: 'google-ads-management',
    order: 3,
    title: 'Google Ads Management',
    shortDescription:
      'Capture active property buyers searching for apartments, villas, and plots across Hyderabad on Google Search and YouTube.',
    fullDescription:
      'When prospective buyers actively search for "3 BHK flats in Kokapet" or "villas near Financial District", your project should appear with clear, RERA-compliant ad extensions. We manage high-intent Search, Performance Max, Display remarketing, and YouTube pre-roll campaigns.',
    benefits: [
      'High-intent buyer capture at the exact moment of active property research',
      'Negative keyword hygiene to eliminate wasted clicks from rental or job queries',
      'Dedicated conversion tracking for calls, landing page enquiries, and WhatsApp clicks',
    ],
    deliverables: [
      'Corridor-specific keyword & match-type architecture',
      'Ad copywriting with call, location, and sitelink assets',
      'Search term audits & bid efficiency reporting',
    ],
    idealFor: 'Developers seeking high-intent search enquiries and site visits',
    featured: true,
  },
  {
    id: 'srv-04',
    slug: 'property-lead-generation',
    order: 4,
    title: 'Property Lead Generation',
    shortDescription:
      'Structured enquiry generation funnels combining paid media, conversion landing pages, and instant WhatsApp routing.',
    fullDescription:
      'Lead volume alone slows down sales teams when enquiry quality is ignored. Our property lead generation systems pair clear project communication with multi-step enquiry capture, mobile number validation, and structured lead handoff so your sales desk contacts prospects within minutes.',
    benefits: [
      'Better alignment between marketing campaigns and on-site sales team feedback',
      'Reduced drop-off through mobile-first forms and direct WhatsApp enquiry flows',
      'Clear lead status visibility from initial enquiry to site visit qualification',
    ],
    deliverables: [
      'Channel-to-landing-page conversion architecture',
      'Form validation & instant lead notification workflows',
      'CRM sheet / dashboard integration & lead quality reviews',
    ],
    idealFor: 'Builders with active sales teams scaling monthly site visits',
    featured: true,
  },
  {
    id: 'srv-05',
    slug: 'property-photography-and-videography',
    order: 5,
    title: 'Property Photography and Videography',
    shortDescription:
      'Architectural still photography and cinematic walkthrough films that present model flats, clubhouses, and finishes at their finest.',
    fullDescription:
      'Buyers judge construction quality within seconds of viewing project visuals. We direct architectural photography during golden and twilight hours alongside stabilized interior walkthrough videos, sample flat showcases, and founder/architect story films tailored for digital ads and presentations.',
    benefits: [
      'Magazine-grade architectural lighting, vertical line correction, and color grading',
      'Vertical Reels/Shorts edits delivered alongside horizontal widescreen master films',
      'Cohesive visual library ready for websites, brochures, hoardings, and paid ads',
    ],
    deliverables: [
      'High-resolution interior & exterior architectural photo suite',
      'Cinematic project walkthrough film (4K master)',
      'Short-form social cuts for Instagram Reels & YouTube Shorts',
    ],
    idealFor: 'Model apartments, luxury villas, clubhouses, and commercial lobbies',
    featured: true,
  },
  {
    id: 'srv-06',
    slug: 'drone-property-videography',
    order: 6,
    title: 'Drone Property Videography',
    shortDescription:
      'Aerial cinematography highlighting project scale, ORR connectivity, surrounding infrastructure, and construction milestones.',
    fullDescription:
      'Aerial visuals immediately communicate location advantage—showing proximity to IT corridors, Outer Ring Road exits, green belts, and neighborhood landmarks. We produce smooth, licensed aerial films with optional motion-tracked landmark callouts for townships, open plots, and high-rises.',
    benefits: [
      'Showcases true land parcel scale, road widths, and surrounding Hyderabad landmarks',
      'Builds investor trust through periodic aerial construction progress updates',
      'Motion-tracked connectivity overlays highlighting drive times to key hubs',
    ],
    deliverables: [
      '4K stabilized aerial video sequences & high-res still panoramas',
      'Location connectivity & landmark highlight cut',
      'Construction milestone aerial documentation',
    ],
    idealFor: 'Townships, HMDA/DTCP open plots, high-rise towers, and villa layouts',
    featured: true,
  },
  {
    id: 'srv-07',
    slug: 'social-media-management',
    order: 7,
    title: 'Social Media Management',
    shortDescription:
      'Consistent, brand-elevating social presence across Instagram, Facebook, LinkedIn, and YouTube for developers and builders.',
    fullDescription:
      'Prospective buyers almost always inspect a developer’s social media profiles before committing to a site visit. We plan monthly editorial calendars covering construction updates, architectural highlights, neighborhood guides, and buyer education that reinforce institutional credibility.',
    benefits: [
      'Consistent visual identity that matches premium project positioning',
      'Monthly content calendar approved in advance with zero last-minute scrambling',
      'Balanced mix of Reels, architectural carousels, and developer authority posts',
    ],
    deliverables: [
      'Monthly editorial & visual content calendar',
      'Branded posts, Reels scripts, captions, and hashtag strategy',
      'Profile optimization & monthly engagement summary',
    ],
    idealFor: 'Real estate companies building long-term brand recall in Telangana',
    featured: false,
  },
  {
    id: 'srv-08',
    slug: 'real-estate-website-development',
    order: 8,
    title: 'Real Estate Website Development',
    shortDescription:
      'Fast, mobile-first corporate websites for builders and real estate companies built for credibility, SEO, and enquiry capture.',
    fullDescription:
      'We engineer custom developer websites that load rapidly on mobile networks, present ongoing and completed projects cleanly, display RERA details transparently, and route buyer enquiries directly to your sales team and WhatsApp.',
    benefits: [
      'Bespoke corporate architecture—never bloated, slow generic templates',
      'Technical SEO foundation structured for Hyderabad local search visibility',
      'Easy content management for launching new projects and updating construction phases',
    ],
    deliverables: [
      'Responsive UI/UX design & custom frontend/backend build',
      'Interactive project showcase & brochure request forms',
      'SEO setup, Analytics integration & launch handover',
    ],
    idealFor: 'Real estate developers, construction firms, and channel partner agencies',
    featured: false,
  },
  {
    id: 'srv-09',
    slug: 'landing-page-development',
    order: 9,
    title: 'Landing Page Development',
    shortDescription:
      'Dedicated single-project microsites engineered specifically to convert paid Google and Meta ad clicks into site-visit enquiries.',
    fullDescription:
      'Sending paid ad traffic to a cluttered corporate homepage lowers enquiry conversion. We build focused, fast-loading project landing pages featuring clear configuration summaries, location connectivity maps, floor-plan previews, RERA disclosures, and frictionless enquiry forms.',
    benefits: [
      'Message-matched headlines aligned to each Google Search and Meta ad group',
      'Sub-second mobile load speed optimized for paid traffic efficiency',
      'Conversion-tested enquiry forms with spam protection and WhatsApp fallback',
    ],
    deliverables: [
      'Dedicated project microsite design & development',
      'Floor-plan gallery & brochure download enquiry gate',
      'Pixel, Google Tag Manager & conversion event wiring',
    ],
    idealFor: 'New project launches, pre-launch EOI drives, and paid ad campaigns',
    featured: false,
  },
  {
    id: 'srv-10',
    slug: 'creative-design-and-advertising',
    order: 10,
    title: 'Creative Design and Advertising',
    shortDescription:
      'High-impact digital ad creatives, project brochures, hoarding visuals, and launch brand collateral for real estate campaigns.',
    fullDescription:
      'From scroll-stopping Meta ad variations and YouTube thumbnails to corporate pitch decks, digital e-brochures, and outdoor hoarding adaptations, our design studio ensures every touchpoint speaks with unified luxury and clarity.',
    benefits: [
      'Architectural typography and clean layouts that stand apart from cluttered property ads',
      'Rapid ad creative refresh cycles to prevent audience ad fatigue',
      'Print-ready and digital-ready collateral under one consistent visual system',
    ],
    deliverables: [
      'Performance ad creative suites (static & motion graphics)',
      'Digital project e-brochures & floor-plan layouts',
      'Launch campaign visual identity & outdoor adaptations',
    ],
    idealFor: 'Developers preparing new launches or refreshing ongoing sales collateral',
    featured: false,
  },
];

export const DEFAULT_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg-starter',
    tier: 'STARTER',
    subtitle: 'Foundational digital presence for boutique builders and emerging projects.',
    targetAudience: 'Boutique projects & property businesses establishing consistent branding',
    ctaLabel: 'Request a Quote',
    highlighted: false,
    order: 1,
    features: [
      'Social media management across core channels',
      'Basic promotional creatives tailored to your project identity',
      'Monthly content calendar with scheduled publishing',
      'Basic monthly performance report and visibility overview',
    ],
    adSpendNote:
      'Agency retainer only. Any optional paid advertising spend is billed directly to Meta or Google from your own ad account.',
  },
  {
    id: 'pkg-growth',
    tier: 'GROWTH',
    subtitle: 'Structured performance marketing and lead generation for active sales phases.',
    targetAudience: 'Developers actively generating monthly enquiries and site visits',
    ctaLabel: 'Request a Quote',
    highlighted: true,
    order: 2,
    features: [
      'Social media management with brand-aligned editorial calendar',
      'Advertising campaign management across Meta and Google Ads',
      'Lead generation campaigns structured around buyer qualification',
      'Promotional creatives refreshed regularly to prevent ad fatigue',
      'Monthly performance report with enquiry and channel insights',
    ],
    adSpendNote:
      'Agency management fee is separate from advertising spend. Media budgets are paid directly to ad platforms with full transparency.',
  },
  {
    id: 'pkg-premium',
    tier: 'PREMIUM',
    subtitle: 'Full-scale launch architecture combining strategy, video, landing pages, and multi-platform ads.',
    targetAudience: 'Flagship residential towers, gated villas, townships, and commercial launches',
    ctaLabel: 'Request a Quote',
    highlighted: false,
    order: 3,
    features: [
      'Complete real estate marketing strategy and launch roadmap',
      'Multi-platform advertising management (Google Search, Meta, YouTube)',
      'Property video marketing coordination and short-form ad edits',
      'Dedicated conversion-focused landing page development',
      'Lead management support and CRM routing structure',
      'Detailed campaign performance reporting and strategy reviews',
    ],
    adSpendNote:
      'Custom proposal based on project scale and deliverables. Advertising spend is always kept strictly separate from agency fees.',
  },
];

export const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'pf-01',
    title: 'High-Rise Luxury Tower Launch Architecture',
    category: 'Property Campaigns',
    isSample: true,
    microMarket: 'Financial District, Hyderabad',
    propertySegment: '3 & 4 BHK Luxury High-Rise',
    summary:
      'Demonstration launch campaign blueprint combining twilight architectural visuals, corridor-targeted Google Search ads, and a dedicated project microsite.',
    strategyOverview:
      'Structured as a three-phase launch funnel: Phase 1 builds neighborhood authority via aerial connectivity reels; Phase 2 deploys high-intent Google Search and Meta lead forms filtered by unit size; Phase 3 retargets brochure viewers with scheduled private experience-center visits.',
    deliverables: [
      'Multi-channel launch media plan (Meta + Google Search)',
      'Twilight architectural hero visuals & ad creative suite',
      'Dedicated mobile-first project landing page architecture',
    ],
    imageUrl: ASSET_IMAGES.heroSkyline,
    featured: true,
    order: 1,
  },
  {
    id: 'pf-02',
    title: 'Gated Villa Community Visual & Social Funnel',
    category: 'Sample Advertisements',
    isSample: true,
    microMarket: 'Kokapet & Neopolis, Hyderabad',
    propertySegment: 'Contemporary Gated Villas',
    summary:
      'Sample ad creative system and Instagram campaign framework showcasing architectural privacy, courtyard landscaping, and NRI buyer messaging.',
    strategyOverview:
      'Designed to appeal to CXO and NRI buyers evaluating West Hyderabad villa enclaves. Emphasizes editorial stillness, clear plot-to-built-up ratios, and direct WhatsApp concierge booking rather than discount-heavy templates.',
    deliverables: [
      'Editorial carousel & story advertisement mockups',
      'Segmented Hyderabad & NRI investor audience matrix',
      'WhatsApp enquiry welcome sequence template',
    ],
    imageUrl: ASSET_IMAGES.luxuryVillas,
    featured: true,
    order: 2,
  },
  {
    id: 'pf-03',
    title: 'Master-Planned Township Aerial Film Concept',
    category: 'Promotional Videos',
    isSample: true,
    microMarket: 'Tellapur & Kollur Corridor, Hyderabad',
    propertySegment: 'Integrated Residential Township',
    summary:
      'Sample aerial drone cinematography storyboard illustrating master-plan scale, clubhouse amenities, and Outer Ring Road drive-time callouts.',
    strategyOverview:
      'Large land parcels require immediate spatial clarity. This demonstration production framework pairs golden-hour 4K drone sweeps with clean motion-tracked road connectivity pins so out-of-area buyers understand location value within 45 seconds.',
    deliverables: [
      '90-second widescreen master aerial film structure',
      '30-second vertical Reels & YouTube Shorts ad cutdowns',
      'Motion-tracked ORR & IT-hub proximity overlays',
    ],
    imageUrl: ASSET_IMAGES.droneAerial,
    featured: true,
    order: 3,
  },
  {
    id: 'pf-04',
    title: 'Sky Penthouse Microsite & Brochure Experience',
    category: 'Website Projects',
    isSample: true,
    microMarket: 'Jubilee Hills, Hyderabad',
    propertySegment: 'Ultra-Luxury Boutique Residences',
    summary:
      'Demonstration single-project landing page and interior visual showcase built to convert high-net-worth paid search visitors into private viewing requests.',
    strategyOverview:
      'Engineered for fast mobile rendering and understated luxury. Replaces cluttered popups with clean floor-plate previews, RERA registration transparency, architectural specification highlights, and a frictionless private consultation request form.',
    deliverables: [
      'Conversion-focused project microsite layout',
      'Interior photography art direction concept',
      'Validated enquiry capture & instant CRM routing',
    ],
    imageUrl: ASSET_IMAGES.penthouseInterior,
    featured: true,
    order: 4,
  },
  {
    id: 'pf-05',
    title: 'Grade-A Commercial & Retail Leasing Campaign',
    category: 'Campaign Case Studies',
    isSample: true,
    microMarket: 'Gachibowli, Hyderabad',
    propertySegment: 'Commercial Office & Retail Spaces',
    summary:
      'Sample B2B lead generation strategy targeting corporate leasing advisors, institutional investors, and flagship retail brands in West Hyderabad.',
    strategyOverview:
      'Demonstrates how commercial real estate marketing differs from residential sales—shifting focus to LinkedIn decision-maker targeting, Google Search commercial queries, downloadable floor-plate spec sheets, and transparent investment documentation.',
    deliverables: [
      'LinkedIn + Google Search B2B campaign structure',
      'Downloadable floor-plate & leasing fact sheet design',
      'Lead qualification rubric for commercial sales desks',
    ],
    imageUrl: ASSET_IMAGES.commercialTower,
    featured: false,
    order: 5,
  },
  {
    id: 'pf-06',
    title: 'Developer Corporate Identity & Social Grid System',
    category: 'Social Creatives',
    isSample: true,
    microMarket: 'Kondapur & HITEC City, Hyderabad',
    propertySegment: 'Multi-Project Real Estate Developer',
    summary:
      'Sample monthly social media visual grid and brand communication framework demonstrating consistent construction progress, architecture, and buyer-education posts.',
    strategyOverview:
      'Created as a benchmark template for real estate brands looking to move away from inconsistent festival graphics toward a cohesive, authoritative editorial presence across Instagram, LinkedIn, and Facebook.',
    deliverables: [
      '30-day sample real estate content calendar structure',
      'Cohesive typography & architectural grid templates',
      'Construction milestone & buyer-guide storytelling formats',
    ],
    imageUrl: ASSET_IMAGES.agencyStudio,
    featured: false,
    order: 6,
  },
];
