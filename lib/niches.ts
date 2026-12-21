export interface NicheConfig {
  slug: string;
  displayName: string;
  title: string;
  description: string;
  h1Keyword: string;
  keywords: string[];
  challenge: string;
  approach: string;
  guideSlug: string;
  guideLabel: string;
}

export const NICHE_CONFIG: Record<string, NicheConfig> = {
  'business-coaching': {
    slug: 'business-coaching',
    displayName: 'Business Coaches',
    title: 'Website Redesign for Business Coaches | Compel',
    description: 'Give business owners a clear reason to book. Compel rebuilds your coaching website and enquiry process around the decisions your clients face.',
    h1Keyword: 'Business Coaches',
    keywords: [
      'business coaching funnel',
      'business coach marketing',
      'business coach lead generation',
    ],
    challenge: 'You help owners step back from running every job themselves. A founder who’s still signing off every proposal might never call that a delegation problem. They know their team can’t send a quote without them.',
    approach: 'We start with the decision the owner keeps getting pulled into. We show where one-to-one coaching fits, then give them a reason to put that decision on your calendar.',
    guideSlug: 'business-coaching-client-acquisition',
    guideLabel: 'Business coach client acquisition guide',
  },
  'career-coaching': {
    slug: 'career-coaching',
    displayName: 'Career Coaches',
    title: 'Website Redesign for Career Coaches | Compel',
    description: 'Make it easier for a professional weighing a change to choose the right coaching conversation. Compel reviews your website and booking flow.',
    h1Keyword: 'Career Coaches',
    keywords: [
      'career coaching funnel',
      'career coach client acquisition',
      'career coach marketing',
    ],
    challenge: 'Someone deciding whether to change fields needs a different conversation from someone preparing for a final interview. Both can end up looking at the same list of programmes.',
    approach: 'We organise the page around the decision each person faces. The invitation tells them what to bring, such as a job description for interview coaching or two roles they’re weighing up.',
    guideSlug: 'career-coaching-lead-generation',
    guideLabel: 'Career coach lead generation guide',
  },
  'performance-coaching': {
    slug: 'performance-coaching',
    displayName: 'Performance Coaches',
    title: 'Website Redesign for Performance Coaches | Compel',
    description: 'Compel redesigns performance coaching pages so individuals and team leads can see the fit and book the right conversation.',
    h1Keyword: 'Performance Coaches',
    keywords: [
      'performance coaching funnel',
      'performance coach lead generation',
      'performance coach marketing',
    ],
    challenge: 'An athlete may be looking for help with the minutes before a competition. A team lead may be trying to keep an entire squad focused after a loss. The same call description rarely answers both concerns.',
    approach: 'We show the setting you coach in and the behaviour you work on. We use the booking page to set expectations for the first discussion and ask only what you need to prepare.',
    guideSlug: 'performance-coaching-marketing',
    guideLabel: 'Performance coaching marketing guide',
  },
  'life-coaching': {
    slug: 'life-coaching',
    displayName: 'Life Coaches',
    title: 'Website Redesign for Life Coaches | Compel',
    description: 'Help a visitor decide whether to start a private conversation about a change in their life. See how Compel builds a booking page for life coaches.',
    h1Keyword: 'Life Coaches',
    keywords: [
      'life coaching funnel',
      'life coach marketing strategy',
      'life coach client acquisition',
    ],
    challenge: 'A visitor thinking about a major change may be willing to talk to you before they’re ready to describe it in an online form.',
    approach: 'We put your approach and an example of a first conversation next to the invitation. The calendar makes clear what they can leave for the call.',
    guideSlug: 'life-coach-marketing-plan',
    guideLabel: 'Life coach marketing plan',
  },
  'executive-coaching': {
    slug: 'executive-coaching',
    displayName: 'Executive Coaches',
    title: 'Website Redesign for Executive Coaches | Compel',
    description: 'Compel redesigns executive coaching websites so referred leaders and HR sponsors can find the right conversation to book. Explore the case study.',
    h1Keyword: 'Executive Coaches',
    keywords: [
      'executive coaching funnel',
      'executive coach lead generation',
      'executive coach marketing agency',
    ],
    challenge: 'A new director follows a referral to your site. Across the company, an HR partner opens the same link to check whether you could support a promotion. They need different things from that first call.',
    approach: 'We rewrite the page around the situations you work on. A leader can recognise their own problem. A sponsor can see how you agree on goals and what you’ll share with the organisation.',
    guideSlug: 'executive-coaching-lead-generation',
    guideLabel: 'Executive coach lead generation guide',
  },
};

/** Legacy slug → new slug mapping for redirects */
export const LEGACY_SLUG_MAP: Record<string, string> = {
  biz: 'business-coaching',
  career: 'career-coaching',
  performance: 'performance-coaching',
  life: 'life-coaching',
  executive: 'executive-coaching',
};

export const getAllNiches = (): string[] => {
  return Object.keys(NICHE_CONFIG);
};

export const getNicheConfig = (slug: string): NicheConfig | undefined => {
  return NICHE_CONFIG[slug];
};
