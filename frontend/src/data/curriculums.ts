export interface LessonItem {
  id: string;
  number: number;
  title: string;
  description: string;
  duration: string;
  durationMinutes: number;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  explanation: string;
  steps: string[];
  examples: string[];
  practicePrompt: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface SkillModule {
  id: string;
  title: string;
  description: string;
  lessonCount: number;
  iconName: 'Lightbulb' | 'FileText' | 'Video' | 'TrendingUp';
  badge: string;
  route?: string;
}

export const CONTENT_CREATION_SKILLS: SkillModule[] = [
  {
    id: 'content_ideas',
    title: 'Finding Content Ideas',
    description: 'Discover topics your audience cares about and wants to watch.',
    lessonCount: 4,
    iconName: 'Lightbulb',
    badge: 'Ideation',
    route: '/beginner/content-ideas'
  },
  {
    id: 'script_writing',
    title: 'Script Writing',
    description: 'Write powerful scripts with strong hooks and clear retention points.',
    lessonCount: 5,
    iconName: 'FileText',
    badge: 'Storytelling',
    route: '/beginner/practice'
  },
  {
    id: 'video_creation',
    title: 'Video Creation',
    description: 'Learn recording, crisp audio, lighting, and pacing fundamentals.',
    lessonCount: 6,
    iconName: 'Video',
    badge: 'Production',
    route: '/beginner/test'
  },
  {
    id: 'youtube_growth',
    title: 'YouTube Growth',
    description: 'Learn titles, thumbnails, algorithm signals, and audience engagement.',
    lessonCount: 5,
    iconName: 'TrendingUp',
    badge: 'Strategy',
    route: '/beginner/improve'
  }
];

const AI_CURRICULUM: LessonItem[] = [
  {
    id: 'ai-1',
    number: 1,
    title: 'Introduction to Artificial Intelligence',
    description: 'Understand core AI concepts, generative models, and why AI content is in high demand.',
    duration: '12 min',
    durationMinutes: 12,
    level: 'Beginner',
    explanation: 'Artificial Intelligence focuses on building systems capable of performing tasks that typically require human cognition—such as learning patterns, recognizing images, and generating language. As a creator, explaining AI simply makes you an invaluable translator for non-technical viewers.',
    steps: [
      'Learn the difference between Traditional Programming and Machine Learning',
      'Understand Generative AI vs Predictive AI',
      'Identify 3 key everyday AI applications your audience encounters',
      'Formulate your creator perspective on AI ethics and utility'
    ],
    examples: [
      'Visual analogy: Comparing programming to following a recipe vs ML to learning through taste tests.',
      'Simple demonstration showing how LLMs predict the next likely word.'
    ],
    practicePrompt: 'Draft a 30-second script explaining "What is Machine Learning?" using a cooking or sports analogy.',
    quiz: {
      question: 'Why do educational AI videos perform best when using simple analogies?',
      options: [
        'Because AI algorithms cannot be explained with math',
        'Because everyday analogies make complex abstractions immediately relatable for beginners',
        'Because YouTube forbids technical terms in videos',
        'Because viewers only care about code'
      ],
      correctIndex: 1,
      explanation: 'Analogies connect unfamiliar technical concepts with familiar daily experiences, dramatically increasing viewer retention.'
    }
  },
  {
    id: 'ai-2',
    number: 2,
    title: 'AI Tools for Content Creators',
    description: 'Explore the best generative AI tools for writing, research, voiceover, and visual creation.',
    duration: '15 min',
    durationMinutes: 15,
    level: 'Beginner',
    explanation: 'Generative AI tools are force-multipliers for solo creators. From brainstorming video outlines to refining speech cadence, mastering these tools allows you to produce studio-grade output in a fraction of the time.',
    steps: [
      'Discover prompt engineering patterns for YouTube video outlines',
      'Test AI audio enhancement tools for studio-quality vocal presence',
      'Generate high-contrast visual concepts for thumbnails',
      'Build a repeatable personal production pipeline'
    ],
    examples: [
      'Using structured markdown prompts to draft 5 distinct video angles in 2 minutes.',
      'Cleaning a noisy microphone recording with one-click neural audio filters.'
    ],
    practicePrompt: 'Generate 3 contrasting video titles for an AI tutorial using an AI prompt and pick the strongest one.',
    quiz: {
      question: 'What is the most effective way to prompt AI for YouTube video hooks?',
      options: [
        'Ask for a generic summary of the topic',
        'Specify the target viewer persona, emotional stakes, and maximum character length',
        'Write as little as possible to let AI guess',
        'Copy and paste someone else\'s script'
      ],
      correctIndex: 1,
      explanation: 'Providing context on viewer persona and desired stakes enables AI models to produce punchy, retention-focused hooks.'
    }
  },
  {
    id: 'ai-3',
    number: 3,
    title: 'Choosing the Right AI Topic',
    description: 'Find topics that solve real viewer frustrations rather than regurgitating hype.',
    duration: '10 min',
    durationMinutes: 10,
    level: 'Beginner',
    explanation: 'The biggest mistake beginner AI creators make is covering generic announcements instead of answering specific "how-to" pain points. Successful videos focus on tangible outcomes viewers can replicate.',
    steps: [
      'Research frequent questions asked in Reddit and YouTube comments',
      'Evaluate topic search volume vs competition saturation',
      'Identify actionable project ideas that can be completed in under 15 minutes',
      'Validate your topic premise with a quick audience poll or Community post'
    ],
    examples: [
      'Instead of "ChatGPT is insane", use "How to automate your PDF summaries in 5 minutes with ChatGPT".',
      'Focusing on specific workflows (students, designers, accountants).'
    ],
    practicePrompt: 'Write down 3 specific problems your viewers face that AI tools can solve today.',
    quiz: {
      question: 'Which video title demonstrates stronger audience value?',
      options: [
        'AI is getting scary in 2026',
        'Build a free AI customer support bot in 10 minutes (No Code)',
        'My thoughts on new neural networks',
        'Testing random AI websites'
      ],
      correctIndex: 1,
      explanation: 'Result-oriented titles with clear time commitments and skill pre-requisites attract motivated, high-retention viewers.'
    }
  },
  {
    id: 'ai-4',
    number: 4,
    title: 'Writing an Engaging Script',
    description: 'Structure your script with the 3-second hook, the stakes, and zero-fluff delivery.',
    duration: '14 min',
    durationMinutes: 14,
    level: 'Beginner',
    explanation: 'A great video hook grabs curiosity, promises a tangible result, and transitions immediately into the first step without bloated introductory pleasantries.',
    steps: [
      'Craft a punchy 3-second visual and verbal hook',
      'Outline the lesson into 3-5 progressive checkpoints',
      'Add visual cue notes for B-roll and screen zoom-ins',
      'Read your script out loud to eliminate awkward phrasing'
    ],
    examples: [
      'Hook: "Stop copying and pasting prompts manually—here is the script that does it in 1 click."',
      'Transition: "First, open this free template linked in the description..."'
    ],
    practicePrompt: 'Write the first 45 seconds of your script, including your hook and opening transition.',
    quiz: {
      question: 'What is the optimal duration for a beginner tutorial introduction?',
      options: [
        'At least 2 minutes explaining your personal backstory',
        'Under 20 seconds, reaching the first step quickly',
        'It does not matter as long as there is intro music',
        '10 minutes of channel announcements'
      ],
      correctIndex: 1,
      explanation: 'Getting to step one in under 20 seconds maximizes audience retention and sets high tutorial credibility.'
    }
  },
  {
    id: 'ai-5',
    number: 5,
    title: 'Creating Your First AI Video',
    description: 'Set up recording, capture high-res tool interfaces, and deliver natural commentary.',
    duration: '18 min',
    durationMinutes: 18,
    level: 'Intermediate',
    explanation: 'High-quality screen capture and crisp narration build viewer trust. Learn how to configure OBS Studio, zoom in on critical settings, and speak with confidence.',
    steps: [
      'Configure OBS Studio at 1080p 60fps with clear mic filters',
      'Set browser zoom to 125% so UI text is clearly readable on mobile',
      'Record in short chunks to easily restart tricky explanations',
      'Keep your cursor purposeful and smooth'
    ],
    examples: [
      'Using cursor highlighting so viewers never lose track of where to click.',
      'Splitting recording into 4 independent takes to minimize reshoots.'
    ],
    practicePrompt: 'Record a 60-second screen capture demonstrating one AI tool feature while explaining each step clearly.',
    quiz: {
      question: 'Why should tutorial creators increase browser zoom during recording?',
      options: [
        'To hide the browser bookmarks bar',
        'Over 70% of YouTube viewers watch on mobile devices with smaller screens',
        'It makes the video file size smaller',
        'OBS requires zoomed-in windows'
      ],
      correctIndex: 1,
      explanation: 'Higher zoom ensures text, code, and small UI buttons are sharp and legible on mobile screens.'
    }
  },
  {
    id: 'ai-6',
    number: 6,
    title: 'Video Editing Basics',
    description: 'Cut out dead air, add zoom transitions, and highlight key UI actions.',
    duration: '16 min',
    durationMinutes: 16,
    level: 'Beginner',
    explanation: 'Pacing is the secret to tutorial watch time. Removing filler words, zooms on key buttons, and clean chapter markers transform raw recordings into captivating tutorials.',
    steps: [
      'Perform a rapid first pass to trim pauses and "ums"',
      'Add smooth pan-and-scan zooms to emphasize important code or buttons',
      'Incorporate sound effects (whoosh, pop) at key transitions',
      'Export with balanced audio levels (-14 LUFS standard)'
    ],
    examples: [
      'Quick 1.2x scale punch-in when clicking a primary button.',
      'Subtle background music kept at -24dB so vocals remain dominant.'
    ],
    practicePrompt: 'Import a 2-minute recording into your editor and cut all dead space so every sentence flows naturally.',
    quiz: {
      question: 'What is the recommended volume level for tutorial background music relative to speech?',
      options: [
        'Louder than the voiceover to keep energy high',
        'Subtle and quiet (around -24dB to -28dB) so narration is never obscured',
        'Exactly the same volume as the voiceover',
        'Music should never be used under any circumstances'
      ],
      correctIndex: 1,
      explanation: 'Background music must remain background ambiance without competing with the instructional voiceover.'
    }
  },
  {
    id: 'ai-7',
    number: 7,
    title: 'Publishing and Optimization',
    description: 'Master titles, high-contrast thumbnails, video chapters, and descriptive tags.',
    duration: '12 min',
    durationMinutes: 12,
    level: 'Intermediate',
    explanation: 'Optimization connects your video with the right audience. An eye-catching thumbnail and clear timestamps help YouTube recommend your content to prospective learners.',
    steps: [
      'Design a 3-element thumbnail: Face/Subject + Key Icon + 3-4 word phrase',
      'Write title variations focusing on the concrete outcome',
      'Add YouTube chapter timestamps in the description for SEO',
      'Pin a helpful comment with resources and community links'
    ],
    examples: [
      'Thumbnail: Split screen showing "Before (Messy)" vs "After (AI automated in 1 click)".',
      'Timestamps: 0:00 Intro, 0:45 Tool Setup, 3:20 Step 1, 7:15 Final Demo.'
    ],
    practicePrompt: 'Write the complete YouTube description for your tutorial, including 5 chapter timestamps.',
    quiz: {
      question: 'How do video chapter timestamps benefit YouTube search and suggested placement?',
      options: [
        'They allow Google Search to index specific moments of your video as direct search answers',
        'They decrease video watch time',
        'They replace the need for video titles',
        'They are only visible to channel admins'
      ],
      correctIndex: 0,
      explanation: 'Timestamps are indexed directly by Google Search and YouTube, allowing viewers to jump straight to answers.'
    }
  },
  {
    id: 'ai-8',
    number: 8,
    title: 'Improving Your Content',
    description: 'Analyze audience retention graphs, read comments, and iterate for your next video.',
    duration: '15 min',
    durationMinutes: 15,
    level: 'Advanced',
    explanation: 'Your YouTube Analytics retention graph reveals exactly where viewers get bored or confused. Use these insights to make each consecutive video tighter and more engaging.',
    steps: [
      'Review your 30-second retention rate (aim for >65%)',
      'Identify retention dips to pinpoint confusing explanations or dragging segments',
      'Categorize audience questions in the comments as ideas for follow-up videos',
      'Formulate one specific editorial improvement for your next production'
    ],
    examples: [
      'Notice a drop at 2:15 when introducing theoretical background -> Cut theoretical intro in video #2.',
      'Multiple comments asking "how to deploy this" -> Next video idea!'
    ],
    practicePrompt: 'Identify 2 lessons from your first video upload that you will apply to improve your next tutorial.',
    quiz: {
      question: 'What is the most actionable signal from a YouTube Audience Retention curve?',
      options: [
        'Total subscriber count',
        'The exact timestamp where a sudden drop-off occurs, indicating viewer disinterest or confusion',
        'The video aspect ratio',
        'The upload day of the week'
      ],
      correctIndex: 1,
      explanation: 'Retention dips show the exact moment viewers clicked away, pointing directly to pacing issues or confusing explanations.'
    }
  }
];

const PROGRAMMING_CURRICULUM: LessonItem[] = [
  {
    id: 'prog-1',
    number: 1,
    title: 'Introduction to Programming for Creators',
    description: 'Why coding tutorials are timeless and how to position yourself as an approachable mentor.',
    duration: '12 min',
    durationMinutes: 12,
    level: 'Beginner',
    explanation: 'Software development tutorials have exceptional shelf-life. Viewers want instructors who explain *why* code works, not just people typing silently.',
    steps: [
      'Choose your core programming language focus (Python, JavaScript, etc.)',
      'Understand the beginner learning curve and common frustration points',
      'Set up a distraction-free screen recording environment',
      'Learn how to speak your code aloud naturally'
    ],
    examples: [
      'Explaining variables as labeled storage boxes.',
      'Running code frequently to show immediate cause-and-effect.'
    ],
    practicePrompt: 'Record yourself explaining a simple "Hello World" program in 30 seconds.',
    quiz: {
      question: 'What separates great coding instructors from average ones?',
      options: [
        'Typing as fast as possible without explaining errors',
        'Explaining the conceptual "why" behind syntax and normalizing debugging',
        'Using the smallest font possible on screen',
        'Never showing mistakes'
      ],
      correctIndex: 1,
      explanation: 'Beginners value seeing realistic problem-solving and understanding the reasoning behind syntax choices.'
    }
  },
  {
    id: 'prog-2',
    number: 2,
    title: 'Setting Up Your Coding Environment',
    description: 'Configure VS Code with high-contrast themes, large typography, and clean terminal output.',
    duration: '15 min',
    durationMinutes: 15,
    level: 'Beginner',
    explanation: 'Your code editor is your main stage. Setting up font size 18px+, clean themes, and easy-to-read terminal windows ensures viewers on mobile can read every character.',
    steps: [
      'Set VS Code font size to 18px-20px for crystal-clear readability',
      'Choose a high-contrast dark theme (e.g., One Dark Pro or Dracula)',
      'Clean up clutter: hide unnecessary sidebar icons and status bars',
      'Configure terminal with clean, modern fonts'
    ],
    examples: ['Side-by-side comparison of 12px vs 18px editor typography on mobile screens.'],
    practicePrompt: 'Adjust your editor settings for recording and take a screenshot to review on your smartphone.',
    quiz: {
      question: 'What is the recommended editor font size when recording programming tutorials?',
      options: ['10px', '12px', '18px - 20px', '32px'],
      correctIndex: 2,
      explanation: '18px-20px guarantees legibility across smartphones, tablets, and desktop displays.'
    }
  },
  {
    id: 'prog-3',
    number: 3,
    title: 'Choosing the Right Coding Project',
    description: 'Select small, functional projects beginners can build in a single sitting.',
    duration: '10 min',
    durationMinutes: 10,
    level: 'Beginner',
    explanation: 'Beginners want instant gratification. A project like an automated price checker or a weather app feels 100x more exciting than abstract console math.',
    steps: [
      'Pick a real-world problem with tangible visual output',
      'Scope the project to under 100 lines of clean code',
      'Break code into 3 milestone checkpoints',
      'Prepare starter files for viewers on GitHub'
    ],
    examples: ['To-Do list app, Expense tracker, Weather CLI tool, Web scraper.'],
    practicePrompt: 'Write down 3 mini-project ideas with tangible output that beginners can finish in 15 minutes.',
    quiz: {
      question: 'Why are project-based tutorials more engaging than syntax-only tutorials?',
      options: [
        'Syntax cannot be explained on YouTube',
        'Projects give viewers tangible satisfaction and immediate portfolio pieces',
        'They take less time to record',
        'Only advanced developers watch projects'
      ],
      correctIndex: 1,
      explanation: 'Building real things connects syntax to real-world utility and creates pride of accomplishment.'
    }
  },
  {
    id: 'prog-4',
    number: 4,
    title: 'Explaining Code on Video',
    description: 'Master the art of coding aloud without dead air or confusing tangents.',
    duration: '14 min',
    durationMinutes: 14,
    level: 'Beginner',
    explanation: 'Narrate what you are about to type, type it smoothly, and then explain the output. This rhythm keeps viewers synchronized with your thought process.',
    steps: [
      'Use the "State -> Type -> Verify" cycle for every function',
      'Intentionally trigger a common error and fix it live',
      'Zoom into terminal output when running tests',
      'Keep code formatted cleanly using auto-formatters (Prettier/Black)'
    ],
    examples: ['Demonstrating an IndexError live and reading the traceback with the viewer.'],
    practicePrompt: 'Explain an if/else conditional statement out loud as if teaching a friend.',
    quiz: {
      question: 'What should you do when code produces an unexpected error during recording?',
      options: [
        'Delete the recording and pretend nothing happened',
        'Explain the error traceback and demonstrate how to diagnose and fix it live',
        'Ignore the error and keep typing',
        'Stop teaching programming'
      ],
      correctIndex: 1,
      explanation: 'Debugging live is one of the most educational and reassuring moments for beginners.'
    }
  },
  {
    id: 'prog-5',
    number: 5,
    title: 'Creating Your First Coding Tutorial',
    description: 'Plan the script, prepare starter repositories, and record your inaugural lesson.',
    duration: '18 min',
    durationMinutes: 18,
    level: 'Intermediate',
    explanation: 'Preparation is the difference between a sluggish 40-minute struggle and a crisp 12-minute masterclass. Have finished code on a second monitor as your compass.',
    steps: [
      'Keep finished reference code open on an auxiliary screen',
      'Create starter and solution branches on GitHub',
      'Record in concise segments (1 feature per segment)',
      'Double check audio gain levels before starting'
    ],
    examples: ['Clean GitHub repository structure with README and step-by-step branch links.'],
    practicePrompt: 'Create a GitHub repo with a README and starter code for your planned tutorial.',
    quiz: {
      question: 'Why should tutorial creators keep reference code open on a second monitor?',
      options: [
        'To copy code without understanding it',
        'To prevent stalling, maintain crisp pacing, and avoid syntax brain-fades on camera',
        'Because YouTube checks second monitor activity',
        'To look at social media'
      ],
      correctIndex: 1,
      explanation: 'Reference code preserves flow and saves hours of re-recording due to minor typos.'
    }
  },
  {
    id: 'prog-6',
    number: 6,
    title: 'Screen Recording & Audio Quality',
    description: 'Eliminate keyboard clicking noise, balance microphone levels, and sharpen your screen capture.',
    duration: '16 min',
    durationMinutes: 16,
    level: 'Beginner',
    explanation: 'Mechanical keyboards can overpower your voice. Learn noise gates, pop filters, and clean audio routing so your instructions are crystal clear.',
    steps: [
      'Apply an OBS noise gate filter to cut out mechanical switch sounds',
      'Set microphone gain so peaks stay comfortably in the yellow zone (-6dB to -12dB)',
      'Ensure 60fps capture so cursor motion is buttery smooth',
      'Test audio playback on both earphones and phone speakers'
    ],
    examples: ['Configuring a Noise Suppression filter using RNNoise in OBS Studio.'],
    practicePrompt: 'Test a 30-second recording while typing rapidly and check if your voice remains dominant.',
    quiz: {
      question: 'Which OBS filter effectively silences mechanical keyboard clicks when you are not speaking?',
      options: ['Noise Gate', 'Invert Color', 'Chroma Key', 'Sharpness Filter'],
      correctIndex: 0,
      explanation: 'A Noise Gate automatically mutes the microphone input whenever your voice falls below a set threshold.'
    }
  },
  {
    id: 'prog-7',
    number: 7,
    title: 'Code Formatting & GitHub Resources',
    description: 'Provide pristine GitHub repositories, cheat sheets, and pinned comments to build loyalty.',
    duration: '12 min',
    durationMinutes: 12,
    level: 'Intermediate',
    explanation: 'The video is only half the product. Viewers who find clean starter templates, well-documented code, and working demos become lifelong subscribers.',
    steps: [
      'Write a comprehensive README with setup instructions',
      'Pin a comment with direct links to starter and completed code',
      'Include timestamps for every coding milestone in the description',
      'Invite viewers to star the repo and submit PRs'
    ],
    examples: ['A README with prerequisites, installation steps, and animated GIF demo.'],
    practicePrompt: 'Write a standard README template you can reuse for every future coding tutorial.',
    quiz: {
      question: 'Why is providing a GitHub link in the description crucial for tutorial retention?',
      options: [
        'Because viewers who get stuck can reference working code rather than leaving in frustration',
        'Because GitHub pays YouTube creators',
        'It increases video file compression',
        'It replaces the need for video explanations'
      ],
      correctIndex: 0,
      explanation: 'Having working reference code prevents viewers from getting permanently blocked and giving up on your tutorial.'
    }
  },
  {
    id: 'prog-8',
    number: 8,
    title: 'Growing a Developer Audience',
    description: 'How to turn single-video viewers into community members and lifelong subscribers.',
    duration: '15 min',
    durationMinutes: 15,
    level: 'Advanced',
    explanation: 'Programming channels grow through trust. Creating multi-part series, responding to debugging questions, and hosting Community polls turn casual viewers into passionate fans.',
    steps: [
      'Group related tutorials into structured YouTube Playlists',
      'Answer comments actively during the first 2 hours after publishing',
      'Create YouTube Community polls asking what library to teach next',
      'End videos with a natural bridge to the next tutorial'
    ],
    examples: ['Creating a 5-video "FastAPI from Scratch" playlist with end-screen cards.'],
    practicePrompt: 'Design a 3-video mini series curriculum for your channel with connected end-screen links.',
    quiz: {
      question: 'What is the most effective way to keep programming tutorial viewers watching multiple videos?',
      options: [
        'Structuring videos as progressive playlist series and linking the next lesson on end screens',
        'Uploading random unrelated topics every day',
        'Turning off comments',
        'Never creating playlists'
      ],
      correctIndex: 0,
      explanation: 'Series and connected playlists encourage binge-learning, which YouTube heavily rewards with suggested views.'
    }
  }
];

export function getCurriculumForNiche(niche: string | null): LessonItem[] {
  if (!niche) return AI_CURRICULUM;
  const n = niche.toLowerCase();
  if (n.includes('program') || n.includes('cod') || n.includes('tech') || n.includes('web') || n.includes('software') || n.includes('developer')) {
    return PROGRAMMING_CURRICULUM;
  }
  // Default to AI curriculum, or adapt titles dynamically if custom
  return AI_CURRICULUM;
}
