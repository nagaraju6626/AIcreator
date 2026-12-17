export interface ContentOpportunityItem {
  id: string;
  title: string;
  category: string;
  description: string;
  audienceInterest: 'High' | 'Medium-High' | 'Medium' | 'Low';
  opportunityScore: number; // 0 - 100
  competition: 'Low' | 'Medium' | 'High';
  reason: string;
  outline: string[];
  openingHook: string;
  callToAction: string;
  estimatedViews?: string;
  tags?: string[];
}

export interface OpportunityOverviewMetric {
  id: string;
  title: string;
  value: string | number;
  description: string;
  iconName: 'Lightbulb' | 'TrendingUp' | 'MessageCircle' | 'Compass';
  accent: 'blue' | 'purple' | 'green' | 'orange';
}

export const OPPORTUNITY_OVERVIEW_CARDS: OpportunityOverviewMetric[] = [
  {
    id: 'ideas',
    title: 'Content Ideas',
    value: 24,
    description: 'Potential video ideas discovered',
    iconName: 'Lightbulb',
    accent: 'blue'
  },
  {
    id: 'high_potential',
    title: 'High-Potential Ideas',
    value: 8,
    description: 'Strong opportunities to explore',
    iconName: 'TrendingUp',
    accent: 'purple'
  },
  {
    id: 'requests',
    title: 'Audience Requests',
    value: 156,
    description: 'Requests identified in comments',
    iconName: 'MessageCircle',
    accent: 'green'
  },
  {
    id: 'topics',
    title: 'Topics Explored',
    value: 12,
    description: 'Topics analyzed',
    iconName: 'Compass',
    accent: 'orange'
  }
];

export const INITIAL_CONTENT_OPPORTUNITIES: ContentOpportunityItem[] = [
  {
    id: 'opp-1',
    title: 'Build 5 Python Projects for Beginners',
    category: 'Python',
    description: 'A practical tutorial showing beginners how to build five small Python projects.',
    audienceInterest: 'High',
    opportunityScore: 92,
    competition: 'Medium',
    reason: 'Practical projects may help viewers apply the concepts they learn.',
    outline: [
      'Introduction to the projects & development setup',
      'Project 1: Command-line Calculator with error handling',
      'Project 2: Interactive Number Guessing Game',
      'Project 3: Terminal-based To-Do List application',
      'Project 4: Secure Random Password Generator',
      'Project 5: Simple Monthly Expense Tracker',
      'Final recap, code review, and next project suggestions'
    ],
    openingHook: "Want to improve your Python skills? Let's build five beginner-friendly projects step by step.",
    callToAction: 'Comment which project you want to build next, and download the free source code below!',
    estimatedViews: '15K - 35K',
    tags: ['Python', 'Beginners', 'Projects', 'Coding Tutorial']
  },
  {
    id: 'opp-2',
    title: 'Python Interview Questions and Answers',
    category: 'Career Preparation',
    description: 'Explain commonly asked Python interview questions with examples.',
    audienceInterest: 'High',
    opportunityScore: 89,
    competition: 'High',
    reason: 'Interview preparation is a potential content direction for programming creators.',
    outline: [
      'Top 5 fundamental Python concepts recruiters test',
      'Deep dive: Mutable vs Immutable data types in memory',
      'List comprehensions, generators, and iterators',
      'Decorators, closures, and variable scope rules (*args, **kwargs)',
      'Live problem walkthrough: String reversal, anagrams, and two-sum',
      'Common behavioral & architecture questions for junior developers',
      'Summary cheat sheet & downloadable interview question bank'
    ],
    openingHook: 'Preparing for a Python developer interview? Here are the top questions recruiters ask in 2026.',
    callToAction: 'Subscribe and drop your toughest interview question in the comments below!',
    estimatedViews: '20K - 50K',
    tags: ['Python', 'Interview', 'Career', 'Jobs', 'Coding Interview']
  },
  {
    id: 'opp-3',
    title: 'End-to-End Data Analysis Project Using Python',
    category: 'Data Analysis',
    description: 'Demonstrate a complete data analysis workflow using Python and pandas.',
    audienceInterest: 'High',
    opportunityScore: 87,
    competition: 'Medium',
    reason: 'Combines practical programming and data analysis skills.',
    outline: [
      'Project overview & real-world dataset introduction',
      'Data loading, initial inspection, and cleaning missing values with pandas',
      'Exploratory data analysis (EDA): Summary statistics and aggregations',
      'Data visualization: Creating compelling charts with matplotlib and seaborn',
      'Extracting actionable business insights and key metrics',
      'Exporting structured reports and presentation-ready summaries',
      'Conclusion & recommended next steps in data science'
    ],
    openingHook: "Stop learning pandas syntax without context—let's analyze a real-world dataset together from scratch.",
    callToAction: 'Get the free Jupyter notebook link and dataset in the video description!',
    estimatedViews: '12K - 30K',
    tags: ['Data Analysis', 'Python', 'Pandas', 'Data Science', 'Visualization']
  },
  {
    id: 'opp-4',
    title: 'Automate Daily Tasks Using Python',
    category: 'Python Automation',
    description: 'Show how Python can automate repetitive everyday tasks.',
    audienceInterest: 'Medium-High',
    opportunityScore: 84,
    competition: 'Medium',
    reason: 'Automation tutorials offer practical examples for learners.',
    outline: [
      'Why Python is the gold standard for daily task automation',
      'Task 1: Auto-sorting and cleaning up the Downloads directory',
      'Task 2: Automating daily customized email digests and notifications',
      'Task 3: Building a web scraper to track online product price drops',
      'Task 4: Batch renaming and converting image assets',
      'Scheduling scripts to run silently with Windows Task Scheduler / Cron',
      'Wrap up and security best practices for automated scripts'
    ],
    openingHook: 'Why spend hours doing repetitive work when 20 lines of Python can do it in seconds?',
    callToAction: 'Let me know in the comments what boring everyday task you want me to automate next!',
    estimatedViews: '10K - 28K',
    tags: ['Python', 'Automation', 'Productivity', 'Scripts', 'Web Scraping']
  },
  {
    id: 'opp-5',
    title: 'Build a Real-Time Project Using FastAPI',
    category: 'Web Development',
    description: 'Create a REST API project using FastAPI and Python.',
    audienceInterest: 'Medium-High',
    opportunityScore: 81,
    competition: 'Medium',
    reason: 'A practical backend project can help developers understand API development.',
    outline: [
      'Introduction to FastAPI, Starlette, and asynchronous programming',
      'Project setup, virtual environment, and dependency management',
      'Designing robust data models and schemas with Pydantic v2',
      'Connecting database operations with SQLAlchemy ORM and SQLite',
      'Implementing secure JWT token authentication and password hashing',
      'Testing endpoints interactively with auto-generated Swagger UI docs',
      'Deployment walkthrough: Docker containerization and cloud hosting'
    ],
    openingHook: 'FastAPI is the fastest-growing Python backend framework—here is how to build a production-ready API in 30 minutes.',
    callToAction: 'Check out the GitHub repository linked below and leave a star if this helped!',
    estimatedViews: '8K - 22K',
    tags: ['FastAPI', 'Python', 'Web Development', 'Backend', 'REST API']
  },
  {
    id: 'opp-6',
    title: 'SQL Interview Questions for Freshers',
    category: 'SQL and Career',
    description: 'Explain important SQL interview questions with query examples.',
    audienceInterest: 'High',
    opportunityScore: 79,
    competition: 'High',
    reason: 'SQL interview preparation is a useful topic for students and job seekers.',
    outline: [
      'Essential SQL query lifecycle and execution order',
      'Visual breakdown: INNER, LEFT, RIGHT, and FULL OUTER JOINs',
      'Mastering GROUP BY, aggregate functions, and HAVING filtering',
      'Writing subqueries vs CTEs (Common Table Expressions)',
      'Classic interview challenge: Finding the Nth highest salary using DENSE_RANK()',
      'Handling NULL values and performance optimization basics',
      'Mock interview query review and practice quiz'
    ],
    openingHook: 'Every technical interview tests SQL—master these 10 queries and you will stand out effortlessly.',
    callToAction: 'Download the comprehensive SQL interview cheat sheet linked in the description!',
    estimatedViews: '15K - 40K',
    tags: ['SQL', 'Database', 'Interview', 'Career', 'Data Analyst']
  }
];

export const CATEGORIES_LIST = [
  'All Categories',
  'Python',
  'Career Preparation',
  'Data Analysis',
  'Python Automation',
  'Web Development',
  'SQL and Career'
];

export const SORT_OPTIONS = [
  { id: 'score_desc', label: 'Highest Opportunity Score' },
  { id: 'competition_asc', label: 'Lowest Competition' },
  { id: 'relevant', label: 'Most Relevant' }
];

export const COMPETITION_OPTIONS = [
  { id: 'all', label: 'All Competition Levels' },
  { id: 'Low', label: 'Low Competition' },
  { id: 'Medium', label: 'Medium Competition' },
  { id: 'High', label: 'High Competition' }
];

export const SCORE_FILTER_OPTIONS = [
  { id: 'all', label: 'All Scores' },
  { id: '90', label: '90+ Score' },
  { id: '85', label: '85+ Score' },
  { id: '80', label: '80+ Score' }
];
