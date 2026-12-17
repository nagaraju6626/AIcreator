export interface ViralSummaryMetric {
  id: string;
  title: string;
  value: string | number;
  description: string;
  accent: 'blue' | 'green' | 'purple' | 'orange';
  icon: 'video' | 'trending' | 'lightbulb' | 'users';
}

export interface ViralPatternItem {
  id: string;
  title: string;
  badge: string;
  badgeType: 'high' | 'consistent' | 'promising';
  icon: 'play' | 'list' | 'pencil';
  description: string;
  footerLabel: string;
}

export interface PerformanceSignal {
  signal: string;
  value: number;
  color: string;
}

export interface RecommendedAction {
  number: number;
  title: string;
  description: string;
  accent: 'blue' | 'purple' | 'green';
}

export const VIRAL_SUMMARY_CARDS: ViralSummaryMetric[] = [
  {
    id: 'videos_analyzed',
    title: 'VIDEOS ANALYZED',
    value: 24,
    description: 'Sample data for UI preview',
    accent: 'blue',
    icon: 'video'
  },
  {
    id: 'high_patterns',
    title: 'HIGH-PERFORMING PATTERNS',
    value: 8,
    description: 'Sample data for UI preview',
    accent: 'green',
    icon: 'trending'
  },
  {
    id: 'common_hooks',
    title: 'COMMON HOOK TYPES',
    value: 5,
    description: 'Sample data for UI preview',
    accent: 'purple',
    icon: 'lightbulb'
  },
  {
    id: 'avg_engagement',
    title: 'AVERAGE ENGAGEMENT',
    value: '6.8%',
    description: 'Sample data for UI preview',
    accent: 'orange',
    icon: 'users'
  }
];

export const PATTERNS_FOUND: ViralPatternItem[] = [
  {
    id: 'pattern-1',
    title: 'Strong Opening Hook',
    badge: 'High Impact',
    badgeType: 'high',
    icon: 'play',
    description: 'Videos that quickly establish a clear benefit can encourage viewers to keep watching.',
    footerLabel: 'Hook pattern'
  },
  {
    id: 'pattern-2',
    title: 'Tutorial / Step-by-Step Format',
    badge: 'Consistent',
    badgeType: 'consistent',
    icon: 'list',
    description: 'Structured walkthroughs are a recurring format in the analyzed sample.',
    footerLabel: 'Format pattern'
  },
  {
    id: 'pattern-3',
    title: 'Specific Titles & Clear Outcomes',
    badge: 'Promising',
    badgeType: 'promising',
    icon: 'pencil',
    description: 'Titles that state a concrete result make the video topic easier to understand.',
    footerLabel: 'Title pattern'
  }
];

export const PERFORMANCE_SIGNALS: PerformanceSignal[] = [
  { signal: 'Hook', value: 78, color: '#2463FF' },
  { signal: 'Tutorial', value: 65, color: '#604BFF' },
  { signal: 'Clear Title', value: 72, color: '#06B6D4' },
  { signal: 'Examples', value: 58, color: '#10B981' },
  { signal: 'Length', value: 46, color: '#F59E0B' }
];

export const RECOMMENDED_ACTIONS: RecommendedAction[] = [
  {
    number: 1,
    title: 'Show the result early',
    description: 'Clearly explain what viewers will learn or achieve in the first few seconds.',
    accent: 'blue'
  },
  {
    number: 2,
    title: 'Use a clear step-by-step structure',
    description: 'Break the content into simple and easy-to-follow steps.',
    accent: 'purple'
  },
  {
    number: 3,
    title: 'Make the title specific',
    description: 'Use clear and result-oriented titles that explain the main benefit.',
    accent: 'green'
  }
];

export const YOUTUBE_CHANNELS = [
  { id: 'channel-1', name: 'Demo Creator Channel', subscriberCount: '12.4K', connected: true },
  { id: 'channel-2', name: 'Secondary Tutorial Channel', subscriberCount: '3.1K', connected: true }
];
