/**
 * MOCK NEWS DATA — all articles, authors and outlets below are fictional and
 * bundled locally so DayFlow works offline without API keys.
 * Replace `MockNewsProvider` (services/news) with a real provider to use live news.
 */
import type { NewsCategory } from '@/types';

export interface MockArticleSeed {
  id: string;
  title: string;
  summary: string;
  body: string[];
  source: string;
  author: string;
  category: NewsCategory;
  /** Age of the article relative to app load, so the demo feed always looks fresh. */
  hoursAgo: number;
  readMinutes: number;
}

export const MOCK_ARTICLE_SEEDS: MockArticleSeed[] = [
  {
    id: 'n-tech-1',
    title: 'Open-source runtime cuts cold-start times for serverless apps in half',
    summary: 'A community project rewrites the module loader, making small functions boot in under 40 ms.',
    body: [
      'Maintainers of the project say the speed-up comes from snapshotting the module graph at build time and restoring it lazily on first request.',
      'Early adopters report lower bills for bursty workloads, although the approach requires deterministic initialisation code.',
      'The team plans a stable release early next year after a broader beta.',
    ],
    source: 'The Circuit Review',
    author: 'Mara Lindqvist',
    category: 'technology',
    hoursAgo: 2,
    readMinutes: 4,
  },
  {
    id: 'n-tech-2',
    title: 'Why on-device AI assistants are getting smaller and smarter',
    summary: 'New compression techniques let capable language models run on mid-range phones without a network connection.',
    body: [
      'Researchers combine quantisation with task-specific distillation, shrinking models to a fraction of their original size.',
      'Running locally improves privacy and latency, but battery usage remains a trade-off hardware makers are still tuning.',
    ],
    source: 'Byteline',
    author: 'Ravi Menon',
    category: 'technology',
    hoursAgo: 7,
    readMinutes: 6,
  },
  {
    id: 'n-tech-3',
    title: 'Browser vendors agree on a shared standard for passkey sync',
    summary: 'The draft specification aims to make moving passkeys between ecosystems as easy as exporting a file.',
    body: [
      'Interoperability has been the biggest complaint from early passkey users who switch devices.',
      'The working group expects implementations to ship behind flags within months.',
    ],
    source: 'Byteline',
    author: 'Hana Okafor',
    category: 'technology',
    hoursAgo: 20,
    readMinutes: 3,
  },
  {
    id: 'n-tech-4',
    title: 'TypeScript tooling adds faster type-checking via native compiler port',
    summary: 'Large monorepos see type-check times drop dramatically in early benchmarks.',
    body: [
      'The port keeps behaviour compatible with existing projects while using parallelism across files.',
      'Editor integrations are expected to benefit first, with CI pipelines following.',
    ],
    source: 'The Circuit Review',
    author: 'Mara Lindqvist',
    category: 'technology',
    hoursAgo: 30,
    readMinutes: 5,
  },
  {
    id: 'n-biz-1',
    title: 'Small businesses lean on four-day weeks to compete for talent',
    summary: 'A survey of 1,200 firms finds productivity held steady while retention improved.',
    body: [
      'Owners say the key was cutting recurring meetings and setting clear weekly outcomes.',
      'Critics note customer-facing roles are harder to adapt and require staggered schedules.',
    ],
    source: 'Northwind Ledger',
    author: 'Elena Duarte',
    category: 'business',
    hoursAgo: 4,
    readMinutes: 5,
  },
  {
    id: 'n-biz-2',
    title: 'Subscription fatigue pushes apps toward one-time purchases',
    summary: 'Developers experiment with lifetime licences and pay-what-you-want models.',
    body: [
      'Consumers increasingly audit recurring charges, prompting software makers to rethink pricing.',
      'Hybrid models — a one-time core purchase with optional cloud add-ons — are gaining traction.',
    ],
    source: 'Northwind Ledger',
    author: 'Tomás Rivera',
    category: 'business',
    hoursAgo: 15,
    readMinutes: 4,
  },
  {
    id: 'n-biz-3',
    title: 'Remote-first companies redesign onboarding around async video',
    summary: 'Recorded walkthroughs and written playbooks replace week-long orientation sessions.',
    body: [
      'New hires say they appreciate being able to revisit material at their own pace.',
      'Managers still schedule live check-ins to build relationships during the first month.',
    ],
    source: 'Market Pulse Weekly',
    author: 'Grace Kim',
    category: 'business',
    hoursAgo: 40,
    readMinutes: 6,
  },
  {
    id: 'n-sci-1',
    title: 'Astronomers spot water-rich atmosphere on a nearby sub-Neptune',
    summary: 'Spectroscopy reveals strong water vapour signatures on a planet 90 light-years away.',
    body: [
      'The finding adds to a growing catalogue of worlds between Earth and Neptune in size.',
      'Follow-up observations will look for clouds and possible chemical imbalances.',
    ],
    source: 'Orbit & Atom',
    author: 'Dr. Lena Fischer',
    category: 'science',
    hoursAgo: 5,
    readMinutes: 5,
  },
  {
    id: 'n-sci-2',
    title: 'Self-healing concrete uses bacteria to seal its own cracks',
    summary: 'Field trials on a pedestrian bridge show micro-cracks closing within weeks.',
    body: [
      'Dormant bacterial spores activate when water seeps in, producing limestone that fills gaps.',
      'Engineers hope the material could extend infrastructure lifespans by decades.',
    ],
    source: 'Orbit & Atom',
    author: 'Samir Haddad',
    category: 'science',
    hoursAgo: 26,
    readMinutes: 4,
  },
  {
    id: 'n-sci-3',
    title: 'Sleep study links consistent bedtimes to better memory',
    summary: 'Regular sleep timing mattered more than total hours in a year-long study of 3,000 adults.',
    body: [
      'Participants with irregular schedules performed worse on recall tasks even when they slept longer.',
      'Researchers recommend anchoring wake-up times first, then adjusting bedtime gradually.',
    ],
    source: 'Field Notes Science',
    author: 'Dr. Aiko Tanaka',
    category: 'science',
    hoursAgo: 52,
    readMinutes: 5,
  },
  {
    id: 'n-health-1',
    title: 'Ten-minute walks after meals help stabilise blood sugar',
    summary: 'Short, light activity after eating had measurable benefits in a clinical trial.',
    body: [
      'The effect was strongest after dinner, when many people are least active.',
      'Doctors say the habit is an easy win that requires no equipment.',
    ],
    source: 'Wellspring Journal',
    author: 'Nadia Petrova',
    category: 'health',
    hoursAgo: 3,
    readMinutes: 3,
  },
  {
    id: 'n-health-2',
    title: 'How much water do you really need? Experts weigh in',
    summary: 'The "eight glasses" rule is a starting point, but needs vary with activity and climate.',
    body: [
      'Food contributes a meaningful share of daily water intake, especially fruit and vegetables.',
      'Thirst and urine colour remain practical guides for most healthy adults.',
    ],
    source: 'Wellspring Journal',
    author: 'Owen Bryce',
    category: 'health',
    hoursAgo: 18,
    readMinutes: 4,
  },
  {
    id: 'n-health-3',
    title: 'Strength training twice a week linked to longer lifespan',
    summary: 'A meta-analysis finds even modest resistance training lowers all-cause mortality.',
    body: [
      'Benefits appeared at 30–60 minutes per week, with diminishing returns beyond that.',
      'Bodyweight exercises counted, making the habit accessible without a gym.',
    ],
    source: 'Vital Signs Daily',
    author: 'Dr. Femi Adeyemi',
    category: 'health',
    hoursAgo: 44,
    readMinutes: 5,
  },
  {
    id: 'n-sports-1',
    title: 'Underdog club clinches title on the final day of the season',
    summary: 'A stoppage-time winner completes a remarkable turnaround for the promoted side.',
    body: [
      'The club was bottom of the table in October before a 19-match unbeaten run.',
      'Supporters celebrated late into the night in the town square.',
    ],
    source: 'Touchline Times',
    author: 'Jamie Walsh',
    category: 'sports',
    hoursAgo: 9,
    readMinutes: 3,
  },
  {
    id: 'n-sports-2',
    title: 'Marathon participation hits record high as amateurs embrace running',
    summary: 'Organisers report a surge of first-time runners following structured training apps.',
    body: [
      'Coaches credit beginner-friendly plans that emphasise consistency over speed.',
      'Race medical teams have expanded to handle larger fields.',
    ],
    source: 'Touchline Times',
    author: 'Priya Natarajan',
    category: 'sports',
    hoursAgo: 34,
    readMinutes: 4,
  },
  {
    id: 'n-sports-3',
    title: 'Analytics are changing how tennis players prepare for matches',
    summary: 'Shot-placement heatmaps help players exploit opponents’ weaker sides.',
    body: [
      'Data teams now travel with top players, preparing reports before every round.',
      'Some veterans remain sceptical, preferring instinct honed over years on tour.',
    ],
    source: 'Baseline Sports',
    author: 'Lucas Moreau',
    category: 'sports',
    hoursAgo: 60,
    readMinutes: 5,
  },
  {
    id: 'n-world-1',
    title: 'Coastal cities pilot floating neighbourhoods to adapt to rising seas',
    summary: 'Modular homes on pontoons are being tested as a long-term flood resilience strategy.',
    body: [
      'Residents of the pilot district report stable living conditions even during storms.',
      'Planners say scaling the idea will require new zoning rules and insurance models.',
    ],
    source: 'Global Dispatch',
    author: 'Ingrid Solberg',
    category: 'world',
    hoursAgo: 6,
    readMinutes: 6,
  },
  {
    id: 'n-world-2',
    title: 'Rail networks expand night-train routes across the continent',
    summary: 'Travellers swap short-haul flights for sleeper services on several new lines.',
    body: [
      'Operators are refurbishing older carriages while ordering new rolling stock.',
      'Demand is strongest on routes under 1,000 km where trains match door-to-door times.',
    ],
    source: 'Global Dispatch',
    author: 'Marco Bellini',
    category: 'world',
    hoursAgo: 28,
    readMinutes: 4,
  },
  {
    id: 'n-world-3',
    title: 'Community solar projects bring power to remote mountain villages',
    summary: 'Microgrids built by local cooperatives replace diesel generators.',
    body: [
      'Households save on fuel costs and gain reliable electricity for schools and clinics.',
      'Training local technicians has been key to keeping systems running.',
    ],
    source: 'Horizon Report',
    author: 'Amara Diallo',
    category: 'world',
    hoursAgo: 70,
    readMinutes: 5,
  },
  {
    id: 'n-culture-1',
    title: 'Independent bookshops thrive by becoming community spaces',
    summary: 'Readings, workshops and late-night cafés draw new generations of readers.',
    body: [
      'Owners say events now account for a significant share of revenue.',
      'Book clubs organised by staff have waiting lists in several cities.',
    ],
    source: 'The Arts Quarterly',
    author: 'Sofia Lindgren',
    category: 'culture',
    hoursAgo: 11,
    readMinutes: 4,
  },
  {
    id: 'n-culture-2',
    title: 'The return of the album: why listeners are pressing play on full records',
    summary: 'Streaming data shows a rise in start-to-finish album listening among under-30s.',
    body: [
      'Artists are responding with more cohesive, story-driven releases.',
      'Vinyl sales continue to grow alongside the trend.',
    ],
    source: 'The Arts Quarterly',
    author: 'Daniel Osei',
    category: 'culture',
    hoursAgo: 38,
    readMinutes: 5,
  },
  {
    id: 'n-culture-3',
    title: 'Museums open their archives with interactive digital exhibitions',
    summary: 'High-resolution scans let visitors explore artefacts rarely displayed in person.',
    body: [
      'Curators add audio stories and annotations to bring collections to life.',
      'Visitor numbers to physical galleries rose after the online launches.',
    ],
    source: 'Canvas & Chord',
    author: 'Yuki Mori',
    category: 'culture',
    hoursAgo: 80,
    readMinutes: 3,
  },
];
