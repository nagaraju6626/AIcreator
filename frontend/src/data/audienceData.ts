export interface SummaryMetric {
  id: string;
  label: string;
  value: string;
  change?: string;
  percentage?: string;
  caption: string;
  type: 'total' | 'positive' | 'neutral' | 'negative';
}

export interface SentimentDataPoint {
  name: string;
  value: number;
  percentage: string;
  color: string;
}

export interface TrendingTopic {
  rank: number;
  name: string;
  count: number;
  color: string;
  badgeBg: string;
}

export interface AudienceQuestion {
  id: number;
  question: string;
  date: string;
  likes: number;
}

export interface AudienceWant {
  id: number;
  title: string;
  requests: number;
  description: string;
}

export interface RecommendedAction {
  id: number;
  heading: string;
  description: string;
  action: string;
  accent: 'green' | 'blue' | 'red' | 'yellow';
}

export const SUMMARY_METRICS: SummaryMetric[] = [
  {
    id: 'total',
    label: 'Total Comments Analyzed',
    value: '1,248',
    change: '+12%',
    caption: 'From selected video',
    type: 'total'
  },
  {
    id: 'positive',
    label: 'Positive Comments',
    value: '687',
    percentage: '55.0%',
    caption: 'Supportive and positive feedback',
    type: 'positive'
  },
  {
    id: 'neutral',
    label: 'Neutral Comments',
    value: '361',
    percentage: '28.9%',
    caption: 'General discussions',
    type: 'neutral'
  },
  {
    id: 'negative',
    label: 'Negative Comments',
    value: '200',
    percentage: '16.0%',
    caption: 'Issues and concerns',
    type: 'negative'
  }
];

export const SENTIMENT_DATA: SentimentDataPoint[] = [
  { name: 'Positive', value: 687, percentage: '55.0%', color: '#22C55E' },
  { name: 'Neutral', value: 361, percentage: '28.9%', color: '#F59E0B' },
  { name: 'Negative', value: 200, percentage: '16.0%', color: '#EF4444' }
];

export const TRENDING_TOPICS: TrendingTopic[] = [
  { rank: 1, name: 'Python Basics', count: 321, color: '#2463FF', badgeBg: '#EFF6FF' },
  { rank: 2, name: 'Projects & Practice', count: 214, color: '#604BFF', badgeBg: '#F3E8FF' },
  { rank: 3, name: 'Interview Preparation', count: 176, color: '#06B6D4', badgeBg: '#ECFEFF' },
  { rank: 4, name: 'Data Analysis', count: 149, color: '#F59E0B', badgeBg: '#FFFBEB' },
  { rank: 5, name: 'Web Development', count: 132, color: '#10B981', badgeBg: '#ECFDF5' }
];

export const AUDIENCE_QUESTIONS: AudienceQuestion[] = [
  {
    id: 1,
    question: 'Which Python version are you using in this tutorial?',
    date: 'Oct 28, 2026',
    likes: 24
  },
  {
    id: 2,
    question: 'Can you make a video on Django project step by step?',
    date: 'Oct 26, 2026',
    likes: 18
  },
  {
    id: 3,
    question: 'How to install all required libraries?',
    date: 'Oct 25, 2026',
    likes: 15
  },
  {
    id: 4,
    question: 'Can you explain this code in detail?',
    date: 'Oct 24, 2026',
    likes: 12
  },
  {
    id: 5,
    question: 'Will this work on Windows 11?',
    date: 'Oct 22, 2026',
    likes: 11
  }
];

export const AUDIENCE_WANTS: AudienceWant[] = [
  {
    id: 1,
    title: 'Django Project Tutorial',
    requests: 128,
    description: 'Many viewers are requesting a complete Django project tutorial.'
  },
  {
    id: 2,
    title: 'Python for Data Analysis',
    requests: 96,
    description: 'Viewers want more content on data analysis using Python.'
  },
  {
    id: 3,
    title: 'Real-time Project with Flask',
    requests: 84,
    description: 'Requests for real-world Flask project examples.'
  },
  {
    id: 4,
    title: 'Python Interview Questions',
    requests: 76,
    description: 'Many viewers are asking for interview preparation videos.'
  }
];

export const RECOMMENDED_ACTIONS: RecommendedAction[] = [
  {
    id: 1,
    heading: 'High interest in practical projects',
    description: 'Many viewers want hands-on project tutorials.',
    action: 'Create more project-based content.',
    accent: 'green'
  },
  {
    id: 2,
    heading: 'Strong positive feedback on explanations',
    description: 'Viewers appreciate your clear explanations.',
    action: 'Continue your current teaching style.',
    accent: 'blue'
  },
  {
    id: 3,
    heading: 'Requests for advanced topics',
    description: 'Some viewers want advanced Python and web development topics.',
    action: 'Plan advanced topics series.',
    accent: 'red'
  },
  {
    id: 4,
    heading: 'Common questions about setup',
    description: 'Many viewers ask about installation and setup.',
    action: 'Create a detailed setup guide.',
    accent: 'yellow'
  }
];

export const SAMPLE_VIDEOS = [
  { id: '1', title: 'Python Full Course for Beginners | ...', type: 'Video' },
  { id: '2', title: 'Building a Full Stack App with FastAPI', type: 'Video' },
  { id: '3', title: 'Top 10 Data Science Algorithms 2026', type: 'Video' }
];

export const DATE_RANGES = [
  'Last 7 days',
  'Last 30 days',
  'Last 90 days',
  'Last 12 months',
  'All time'
];
