import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowRight, CheckCircle2, Clock, MonitorPlay, ExternalLink, 
  RefreshCw, Target, AlertCircle, BookOpen, Sparkles, Send, 
  Bot, ChevronRight, X, HelpCircle, Check, 
  Award, Lightbulb, FileText, Video, TrendingUp
} from 'lucide-react';
import { useJourney } from '../../context/JourneyContext';
import { 
  getCurriculumForNiche, 
  CONTENT_CREATION_SKILLS, 
  type LessonItem, 
  type SkillModule 
} from '../../data/curriculums';
import { 
  fetchYouTubeRecommendations, 
  askAiTeacher, 
  type YouTubeVideo 
} from '../../services/youtube';

interface ChatMessage {
  id: string;
  sender: 'user' | 'teacher';
  text: string;
  followups?: string[];
}

export default function Learn() {
  const { journey, updateJourney } = useJourney();
  const navigate = useNavigate();
  const selectedNiche = journey.selectedNiche || 'Artificial Intelligence';

  // Curriculum for active niche
  const curriculum = useMemo(() => getCurriculumForNiche(selectedNiche), [selectedNiche]);
  
  // Progress tracking based on user's actual stored progress
  // Key format in courseProgress: { [nicheKey]: [lessonId1, lessonId2] }
  const nicheProgressKey = `curriculum_${selectedNiche.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  const completedLessonIds: string[] = useMemo(() => {
    return journey.courseProgress?.[nicheProgressKey] || [];
  }, [journey.courseProgress, nicheProgressKey]);

  const totalLessons = curriculum.length;
  const completedCount = completedLessonIds.length;
  const progressPercent = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  // Determine current active lesson & next lesson
  const currentLessonIndex = useMemo(() => {
    const idx = curriculum.findIndex(l => !completedLessonIds.includes(l.id));
    return idx === -1 ? totalLessons - 1 : idx;
  }, [curriculum, completedLessonIds, totalLessons]);

  const currentLesson: LessonItem = curriculum[currentLessonIndex] || curriculum[0];
  const nextLesson: LessonItem | undefined = curriculum[currentLessonIndex + 1];

  // Total learning time spent (sum of completed lesson minutes)
  const timeSpentMinutes = useMemo(() => {
    return curriculum
      .filter(l => completedLessonIds.includes(l.id))
      .reduce((sum, l) => sum + (l.durationMinutes || 12), 0);
  }, [curriculum, completedLessonIds]);

  // YouTube Video Recommendations State
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideo[]>([]);
  const [isLoadingVideos, setIsLoadingVideos] = useState(false);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  // Filters
  const [learningLevel, setLearningLevel] = useState<string>('All Levels');
  const [videoType, setVideoType] = useState<string>('All Types');
  const [sortBy, setSortBy] = useState<string>('Most Relevant');
  const [showAllVideos, setShowAllVideos] = useState<boolean>(false);

  // AI Teacher State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'teacher',
      text: `Welcome to Creator Academy! I'm your AI Teacher. Ask me anything about ${selectedNiche}, structuring your scripts, or growing your channel.`,
      followups: [
        `Explain machine learning in simple words.`,
        `Give me video ideas for ${selectedNiche} content.`,
        `How do I create a script for a ${selectedNiche} video?`,
        `What are the best tools for beginners?`
      ]
    }
  ]);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isAskingTeacher, setIsAskingTeacher] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Active Lesson Details Modal
  const [activeModalLesson, setActiveModalLesson] = useState<LessonItem | null>(null);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // YouTube recommendations section anchor ref
  const youtubeSectionRef = useRef<HTMLDivElement>(null);

  // Fetch YouTube recommendations whenever niche or filters change
  useEffect(() => {
    let isCancelled = false;

    async function loadVideos() {
      setIsLoadingVideos(true);
      setVideoError(null);

      try {
        let mappedType: string | undefined = undefined;
        if (videoType === 'Learn My Niche') mappedType = 'niche';
        else if (videoType === 'Content Creation') mappedType = 'content_creation';
        else if (videoType === 'YouTube Growth') mappedType = 'youtube_growth';

        const videos = await fetchYouTubeRecommendations({
          niche: selectedNiche,
          learning_level: learningLevel === 'All Levels' ? undefined : learningLevel,
          video_type: mappedType,
          interests: journey.interests || [],
          skills: journey.skills || [],
          audience: journey.audience || [],
          platform: journey.platform || ['YouTube'],
          current_topic: currentLesson ? currentLesson.title : undefined
        });

        if (!isCancelled) {
          setYoutubeVideos(videos);
        }
      } catch (err: any) {
        if (!isCancelled) {
          setVideoError(err.message || 'Unable to load personalized YouTube recommendations.');
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingVideos(false);
        }
      }
    }

    loadVideos();

    return () => {
      isCancelled = true;
    };
  }, [selectedNiche, learningLevel, videoType, currentLesson.title, retryCount]);

  // Sort YouTube videos locally if needed
  const displayedVideos = useMemo(() => {
    let list = [...youtubeVideos];

    if (sortBy === 'Duration') {
      list.sort((a, b) => (b.duration || '').localeCompare(a.duration || ''));
    } else if (sortBy === 'Newest') {
      list.sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
    }

    return showAllVideos ? list : list.slice(0, 4);
  }, [youtubeVideos, sortBy, showAllVideos]);

  // Handle Asking the AI Teacher
  const handleSendQuestion = async (textToSend?: string) => {
    const q = (textToSend || inputQuestion).trim();
    if (!q || isAskingTeacher) return;

    setInputQuestion('');
    const userMsgId = String(Date.now());
    const newChat: ChatMessage[] = [
      ...chatMessages,
      { id: userMsgId, sender: 'user', text: q }
    ];
    setChatMessages(newChat);
    setIsAskingTeacher(true);

    // Auto scroll chat
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 100);

    try {
      const response = await askAiTeacher({
        question: q,
        niche: selectedNiche,
        current_lesson: currentLesson.title,
        learning_level: learningLevel
      });

      setChatMessages(prev => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'teacher',
          text: response.answer,
          followups: response.suggested_followups
        }
      ]);
    } catch (err: any) {
      setChatMessages(prev => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'teacher',
          text: `I had trouble connecting to the mentor service: ${err.message || 'Please check backend server'}.`,
          followups: [
            `Explain ${selectedNiche} for beginners`,
            `Give me 3 script hooks`
          ]
        }
      ]);
    } finally {
      setIsAskingTeacher(false);
      setTimeout(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      }, 100);
    }
  };

  // Mark lesson completed in persistent journey state
  const handleToggleLessonComplete = (lessonId: string) => {
    const isCompleted = completedLessonIds.includes(lessonId);
    let updated: string[];

    if (isCompleted) {
      updated = completedLessonIds.filter(id => id !== lessonId);
    } else {
      updated = [...completedLessonIds, lessonId];
    }

    const newCourseProgress = {
      ...(journey.courseProgress || {}),
      [nicheProgressKey]: updated
    };

    updateJourney({
      courseProgress: newCourseProgress,
      learningCompleted: updated.length >= 1
    });
  };

  // Open Lesson Modal
  const openLessonModal = (lesson: LessonItem) => {
    setActiveModalLesson(lesson);
    setQuizSelectedOption(null);
    setQuizSubmitted(false);
  };

  return (
    <div className="bg-white min-h-full font-sans antialiased text-[#101B3D]">
      <div className="p-4 md:p-8 max-w-[1600px] mx-auto space-y-8">
        
        {/* ========================================================= */}
        {/* SECTION 1: Page Header with Selected Niche Card           */}
        {/* ========================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-[26px] md:text-[28px] font-extrabold text-[#101B3D] tracking-tight leading-tight">
                Creator Academy
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 bg-gradient-to-r from-blue-50 to-indigo-50 text-[#2463FF] border border-blue-200/60 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                <Sparkles className="w-3 h-3 text-[#2463FF]" />
                Personalized Learning
              </span>
            </div>
            <p className="text-[14px] text-[#536987] font-normal max-w-2xl">
              Learn your niche, master content creation, and turn your knowledge into engaging videos.
            </p>
          </div>

          {/* Selected Niche Card */}
          <div className="bg-white border border-[#E4EAF3] rounded-2xl p-4 shadow-2xs hover:shadow-xs transition-all flex items-center justify-between gap-4 min-w-[280px]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2463FF] flex items-center justify-center font-bold flex-shrink-0">
                <Target className="w-5 h-5 text-[#2463FF]" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#536987]">
                  Your Selected Niche
                </p>
                <h3 className="text-[15px] font-extrabold text-[#101B3D] leading-tight">
                  {selectedNiche}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/beginner/niche')}
              className="px-3 py-1.5 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4EAF3] rounded-xl text-[12px] font-bold text-[#2463FF] transition-colors whitespace-nowrap cursor-pointer"
            >
              Change Niche
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: Learning Progress Section (Horizontal 3-Part)   */}
        {/* ========================================================= */}
        <div className="bg-white rounded-2xl border border-[#E4EAF3] shadow-xs p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          
          {/* Section A: Your Learning Progress */}
          <div className="flex items-center gap-4 border-b md:border-b-0 md:border-r border-slate-100 pb-5 md:pb-0 md:pr-6">
            {/* Circular Ring Progress */}
            <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#2463FF] transition-all duration-700 ease-out"
                  strokeDasharray={`${progressPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-extrabold text-[15px] text-[#101B3D]">
                {progressPercent}%
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <span className="text-[11.5px] font-bold text-[#536987] uppercase tracking-wider block">
                Your Learning Progress
              </span>
              <p className="text-[14px] font-bold text-[#101B3D] mt-0.5">
                {completedCount} of {totalLessons} lessons completed
              </p>
              
              {/* Horizontal Bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 mt-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-600 to-indigo-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <p className="text-[11px] text-[#536987] mt-1.5 font-medium truncate">
                {completedCount === totalLessons 
                  ? 'All lessons completed! Ready for practice.' 
                  : completedCount > 0 
                  ? 'Great momentum! Keep learning.' 
                  : 'Start your first lesson to build creator skills.'}
              </p>
            </div>
          </div>

          {/* Section B: Current Lesson */}
          <div className="border-b md:border-b-0 md:border-r border-slate-100 pb-5 md:pb-0 md:px-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#2463FF] uppercase tracking-wider mb-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Current Lesson</span>
              </div>
              <h3 className="text-[15px] font-extrabold text-[#101B3D] leading-tight line-clamp-1">
                {currentLesson.title}
              </h3>
              <p className="text-[12px] text-[#536987] mt-1 line-clamp-1 font-normal">
                {currentLesson.description}
              </p>
            </div>

            <div className="mt-3">
              <button
                type="button"
                onClick={() => openLessonModal(currentLesson)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl text-[12.5px] font-bold transition-all shadow-xs cursor-pointer"
              >
                <span>Continue Learning</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Section C: Next Lesson */}
          <div className="md:pl-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#536987] uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Next Lesson</span>
              </div>
              <h3 className="text-[15px] font-extrabold text-[#101B3D] leading-tight line-clamp-1">
                {nextLesson ? nextLesson.title : 'Curriculum Complete!'}
              </h3>
              <div className="flex items-center gap-1.5 text-[12px] text-[#536987] mt-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Estimated time: {nextLesson ? nextLesson.duration : 'N/A'}</span>
              </div>
            </div>

            <div className="mt-3">
              {nextLesson ? (
                <button
                  type="button"
                  onClick={() => openLessonModal(nextLesson)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4EAF3] text-[#101B3D] rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
                >
                  <span>Preview Next</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" /> All Lessons Mastered
                </span>
              )}
            </div>
          </div>

        </div>

        {/* ========================================================= */}
        {/* SECTION 3: Recommended YouTube Videos + Ask AI Teacher     */}
        {/* ========================================================= */}
        <div ref={youtubeSectionRef} className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          
          {/* LEFT 2 COLUMNS: YouTube Recommendations */}
          <div className="xl:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-extrabold text-[#101B3D] flex items-center gap-2">
                  <MonitorPlay className="w-5 h-5 text-[#FF0000]" />
                  <span>Recommended YouTube Videos for You</span>
                </h2>
                <p className="text-[13px] text-[#536987] mt-0.5">
                  Videos selected to help you learn your niche and content creation.
                </p>
              </div>

              {/* View All & Refresh Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAllVideos(!showAllVideos)}
                  className="px-3 py-1.5 bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl text-[12px] font-bold text-[#2463FF] shadow-2xs transition-colors cursor-pointer"
                >
                  {showAllVideos ? 'Show Top 4' : 'View All'}
                </button>

                <button
                  type="button"
                  onClick={() => setRetryCount(c => c + 1)}
                  disabled={isLoadingVideos}
                  title="Refresh recommendations"
                  className="p-1.5 bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl text-[#536987] hover:text-[#101B3D] shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingVideos ? 'animate-spin text-[#2463FF]' : ''}`} />
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                
                {/* Level Filter */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-semibold text-[#536987]">Level:</span>
                  <select
                    value={learningLevel}
                    onChange={(e) => setLearningLevel(e.target.value)}
                    className="bg-white border border-[#E4EAF3] rounded-lg px-2.5 py-1 text-xs font-bold text-[#101B3D] shadow-2xs outline-none cursor-pointer"
                  >
                    <option value="All Levels">All Levels</option>
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                {/* Video Type Filter */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-semibold text-[#536987]">Type:</span>
                  <select
                    value={videoType}
                    onChange={(e) => setVideoType(e.target.value)}
                    className="bg-white border border-[#E4EAF3] rounded-lg px-2.5 py-1 text-xs font-bold text-[#101B3D] shadow-2xs outline-none cursor-pointer"
                  >
                    <option value="All Types">All Types</option>
                    <option value="Learn My Niche">Learn My Niche</option>
                    <option value="Content Creation">Content Creation</option>
                    <option value="YouTube Growth">YouTube Growth</option>
                  </select>
                </div>
              </div>

              {/* Sort Filter */}
              <div className="flex items-center gap-1.5 text-xs">
                <span className="font-semibold text-[#536987]">Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-[#E4EAF3] rounded-lg px-2.5 py-1 text-xs font-bold text-[#101B3D] shadow-2xs outline-none cursor-pointer"
                >
                  <option value="Most Relevant">Most Relevant</option>
                  <option value="Newest">Newest</option>
                  <option value="Duration">Longest First</option>
                </select>
              </div>
            </div>

            {/* Video Cards Grid */}
            {isLoadingVideos ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-slate-50 border border-slate-100 rounded-2xl h-72 animate-pulse" />
                ))}
              </div>
            ) : videoError ? (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-center">
                <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                <h4 className="text-[15px] font-bold text-rose-900">Unable to Load YouTube Videos</h4>
                <p className="text-[12.5px] text-rose-700 mt-1 max-w-md mx-auto">{videoError}</p>
                <button
                  type="button"
                  onClick={() => setRetryCount(c => c + 1)}
                  className="mt-4 px-4 py-2 bg-white border border-rose-300 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Fetching Videos</span>
                </button>
              </div>
            ) : displayedVideos.length === 0 ? (
              <div className="bg-[#F8FAFC] border border-dashed border-slate-300 rounded-2xl p-8 text-center">
                <MonitorPlay className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <h4 className="text-[15px] font-bold text-[#101B3D]">No Videos Found</h4>
                <p className="text-[12.5px] text-[#536987] mt-1">
                  Try adjusting your learning level or video type filter to find more tutorials.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLearningLevel('All Levels');
                    setVideoType('All Types');
                  }}
                  className="mt-3 px-3.5 py-1.5 bg-white border border-[#E4EAF3] rounded-xl text-xs font-bold text-[#2463FF]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {displayedVideos.map(video => (
                  <div
                    key={video.id}
                    className="bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-2xl overflow-hidden shadow-2xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Thumbnail Container */}
                      <div className="relative aspect-video bg-slate-900 overflow-hidden">
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`;
                          }}
                        />
                        {video.duration && (
                          <span className="absolute bottom-1.5 right-1.5 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            {video.duration}
                          </span>
                        )}
                        <div className="absolute top-1.5 left-1.5 flex flex-wrap gap-1">
                          <span className="bg-blue-600/90 text-white text-[9.5px] font-extrabold px-1.5 py-0.5 rounded shadow-xs">
                            {video.level || 'Beginner'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-3.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#2463FF] block mb-1">
                          {video.category || 'Niche Essentials'}
                        </span>
                        <h3 className="text-[13.5px] font-bold text-[#101B3D] leading-snug line-clamp-2 group-hover:text-[#2463FF] transition-colors">
                          {video.title}
                        </h3>
                        <p className="text-[11.5px] font-semibold text-[#536987] mt-1 truncate">
                          {video.channelTitle}
                        </p>

                        {/* Learning Value Explanation */}
                        <div className="mt-2.5 p-2 bg-blue-50/60 border border-blue-100 rounded-lg">
                          <p className="text-[10.5px] text-blue-900 font-medium leading-snug line-clamp-2">
                            {video.relevanceReason || 'Recommended for learning foundational niche concepts.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="p-3.5 pt-0">
                      <a
                        href={`https://www.youtube.com/watch?v=${video.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                      >
                        <span>Watch on YouTube</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT 1 COLUMN: Ask Your AI Teacher Card */}
          <div className="bg-[#FAF8FF] border border-purple-200/70 rounded-2xl p-5 shadow-xs flex flex-col h-[560px]">
            {/* Header */}
            <div className="pb-3 border-b border-purple-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-[#604BFF] flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[#101B3D]">
                    Ask Your AI Teacher
                  </h3>
                  <span className="text-[11px] font-semibold text-[#604BFF] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Ready with {selectedNiche} context
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[12px] text-[#536987] mt-2 mb-3">
              Get answers to your questions about your niche, content creation, or your current lesson.
            </p>

            {/* Chat History Container */}
            <div 
              ref={chatScrollRef} 
              className="flex-1 overflow-y-auto space-y-3 pr-1 text-[12.5px] leading-relaxed"
            >
              {chatMessages.map(msg => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl p-3 ${
                      msg.sender === 'user'
                        ? 'bg-[#2463FF] text-white rounded-br-xs shadow-xs'
                        : 'bg-white border border-purple-100 text-[#101B3D] rounded-bl-xs shadow-2xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>
                  </div>

                  {/* Followup suggestion pills */}
                  {msg.followups && msg.followups.length > 0 && (
                    <div className="mt-2 space-y-1.5 w-full">
                      <span className="text-[10px] font-bold text-[#536987] uppercase tracking-wider block">
                        Quick Questions:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.followups.map((f, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSendQuestion(f)}
                            className="text-[11px] font-medium text-[#604BFF] bg-white hover:bg-purple-50 border border-purple-200 rounded-lg px-2.5 py-1 text-left transition-colors cursor-pointer"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isAskingTeacher && (
                <div className="flex items-center gap-2 text-xs text-[#604BFF] font-semibold bg-white p-2.5 rounded-xl border border-purple-100 w-fit">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  <span>AI Teacher is thinking...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendQuestion();
              }}
              className="mt-3 pt-3 border-t border-purple-100 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputQuestion}
                onChange={(e) => setInputQuestion(e.target.value)}
                placeholder={`Ask a question about ${selectedNiche}...`}
                className="flex-1 bg-white border border-purple-200 rounded-xl px-3 py-2 text-[12.5px] text-[#101B3D] placeholder-slate-400 outline-none focus:ring-2 focus:ring-purple-200 transition-all"
              />
              <button
                type="submit"
                disabled={!inputQuestion.trim() || isAskingTeacher}
                className="p-2 bg-[#604BFF] hover:bg-purple-700 disabled:opacity-50 text-white rounded-xl transition-colors cursor-pointer shadow-2xs"
                title="Send Question"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* ========================================================= */}
        {/* SECTION 4: Learn Your Niche — Step by Step (8 Lessons)    */}
        {/* ========================================================= */}
        <div>
          <div className="mb-4">
            <h2 className="text-[20px] font-extrabold text-[#101B3D] tracking-tight">
              Learn {selectedNiche} — Step by Step
            </h2>
            <p className="text-[13px] text-[#536987] mt-0.5 font-normal">
              Follow these lessons to learn your niche and create better content.
            </p>
          </div>

          <div className="bg-white border border-[#E4EAF3] rounded-2xl overflow-hidden shadow-xs divide-y divide-slate-100">
            {curriculum.map((lesson) => {
              const isCompleted = completedLessonIds.includes(lesson.id);
              const isCurrent = lesson.id === currentLesson.id;

              return (
                <div
                  key={lesson.id}
                  className={`p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    isCurrent ? 'bg-blue-50/30' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Lesson Number & Check Status */}
                    <div 
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0 mt-0.5 ${
                        isCompleted 
                          ? 'bg-emerald-100 text-emerald-700' 
                          : isCurrent
                          ? 'bg-[#2463FF] text-white shadow-2xs'
                          : 'bg-slate-100 text-[#536987]'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-5 h-5 stroke-[3]" />
                      ) : (
                        lesson.number
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-[15px] font-bold text-[#101B3D] leading-snug">
                          {lesson.title}
                        </h3>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-[#536987] border border-slate-200/60">
                          {lesson.level}
                        </span>
                        {isCompleted && (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Completed
                          </span>
                        )}
                      </div>

                      <p className="text-[12.5px] text-[#536987] leading-relaxed line-clamp-2 max-w-3xl">
                        {lesson.description}
                      </p>

                      <div className="flex items-center gap-3 mt-2 text-[11.5px] text-[#536987]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {lesson.duration}
                        </span>
                        <span>•</span>
                        <span>Step-by-step guidance</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 self-start md:self-auto ml-12 md:ml-0">
                    <button
                      type="button"
                      onClick={() => openLessonModal(lesson)}
                      className={`px-4 py-2 rounded-xl text-[12.5px] font-bold transition-all shadow-2xs cursor-pointer whitespace-nowrap ${
                        isCompleted
                          ? 'bg-white hover:bg-slate-50 border border-[#E4EAF3] text-[#101B3D]'
                          : isCurrent
                          ? 'bg-[#2463FF] hover:bg-blue-600 text-white'
                          : 'bg-white hover:bg-slate-50 border border-[#E4EAF3] text-[#2463FF]'
                      }`}
                    >
                      {isCompleted ? 'Review Lesson' : isCurrent ? 'Continue' : 'Start Learning'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 5: Master Content Creation Skills & Statistics    */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT 2 COLUMNS: Master Content Creation Skills */}
          <div className="lg:col-span-2 bg-white border border-[#E4EAF3] rounded-2xl p-6 shadow-xs">
            <div className="mb-4">
              <h3 className="text-[18px] font-extrabold text-[#101B3D]">
                Master Content Creation Skills
              </h3>
              <p className="text-[13px] text-[#536987] mt-0.5 font-normal">
                Learn essential skills to grow on YouTube.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {CONTENT_CREATION_SKILLS.map((skill: SkillModule) => {
                let IconComponent = Lightbulb;
                let iconColor = 'text-amber-500 bg-amber-50';
                if (skill.iconName === 'FileText') {
                  IconComponent = FileText;
                  iconColor = 'text-blue-600 bg-blue-50';
                } else if (skill.iconName === 'Video') {
                  IconComponent = Video;
                  iconColor = 'text-purple-600 bg-purple-50';
                } else if (skill.iconName === 'TrendingUp') {
                  IconComponent = TrendingUp;
                  iconColor = 'text-emerald-600 bg-emerald-50';
                }

                return (
                  <div
                    key={skill.id}
                    onClick={() => {
                      if (skill.route) navigate(skill.route);
                    }}
                    className="p-4 rounded-xl border border-[#E4EAF3] hover:border-slate-300 bg-[#F8FAFC] hover:bg-white transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconColor}`}>
                          <IconComponent className="w-5 h-5" />
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-white text-[#536987] border border-slate-200">
                          {skill.badge}
                        </span>
                      </div>

                      <h4 className="text-[14px] font-bold text-[#101B3D] group-hover:text-[#2463FF] transition-colors">
                        {skill.title}
                      </h4>
                      <p className="text-[12px] text-[#536987] mt-1 leading-relaxed">
                        {skill.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex items-center justify-between text-[11.5px] font-bold text-[#2463FF]">
                      <span>{skill.lessonCount} Modules</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT 1 COLUMN: Your Learning Statistics */}
          <div className="bg-white border border-[#E4EAF3] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <h3 className="text-[18px] font-extrabold text-[#101B3D]">
                Your Learning Statistics
              </h3>
              <p className="text-[12.5px] text-[#536987] mt-0.5">
                Track your dedication and consistency.
              </p>

              <div className="grid grid-cols-2 gap-3.5 mt-5">
                <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-xl">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 block">
                    Total Lessons
                  </span>
                  <span className="text-[24px] font-extrabold text-[#101B3D] leading-tight block mt-1">
                    {totalLessons}
                  </span>
                  <span className="text-[11px] text-[#536987]">Curriculum steps</span>
                </div>

                <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 block">
                    Completed
                  </span>
                  <span className="text-[24px] font-extrabold text-[#101B3D] leading-tight block mt-1">
                    {completedCount}
                  </span>
                  <span className="text-[11px] text-[#536987]">Lessons finished</span>
                </div>

                <div className="p-3.5 bg-purple-50/50 border border-purple-100 rounded-xl">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 block">
                    Progress
                  </span>
                  <span className="text-[24px] font-extrabold text-[#101B3D] leading-tight block mt-1">
                    {progressPercent}%
                  </span>
                  <span className="text-[11px] text-[#536987]">Completed rate</span>
                </div>

                <div className="p-3.5 bg-amber-50/50 border border-amber-100 rounded-xl">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 block">
                    Time Spent
                  </span>
                  <span className="text-[24px] font-extrabold text-[#101B3D] leading-tight block mt-1">
                    {timeSpentMinutes}m
                  </span>
                  <span className="text-[11px] text-[#536987]">Learning minutes</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 text-[12px] text-[#536987]">
              {completedCount === 0 ? (
                <p className="italic">
                  Welcome to CreatorPath! Complete your first lesson above to record your learning statistics.
                </p>
              ) : (
                <p className="font-medium text-emerald-700 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>You are ahead of 65% of beginners who start without a structured plan!</span>
                </p>
              )}
            </div>
          </div>

        </div>

        {/* ========================================================= */}
        {/* SECTION 6: Bottom YouTube Learning Banner                 */}
        {/* ========================================================= */}
        <div className="bg-[#F1F7FF] border border-[#D0E2FF] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#2463FF] flex items-center justify-center flex-shrink-0">
              <MonitorPlay className="w-6 h-6 text-[#2463FF]" />
            </div>
            <div>
              <h3 className="text-[16px] font-extrabold text-[#101B3D]">
                Connect and Learn from Real YouTube Videos
              </h3>
              <p className="text-[13px] text-[#536987] mt-0.5">
                All recommended videos are selected based on your niche and learning goals.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAllVideos(true);
              if (youtubeSectionRef.current) {
                youtubeSectionRef.current.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="px-5 py-2.5 bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl text-[13px] font-bold shadow-xs whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Explore More Videos
          </button>
        </div>

      </div>

      {/* ========================================================= */}
      {/* MODAL: Comprehensive Lesson Details & Practice Activity   */}
      {/* ========================================================= */}
      {activeModalLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#2463FF] border border-blue-200">
                    Lesson {activeModalLesson.number} of {totalLessons}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-[#536987]">
                    {activeModalLesson.duration}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-50 text-[#604BFF] border border-purple-200">
                    {activeModalLesson.level}
                  </span>
                </div>
                <h3 className="text-[20px] font-extrabold text-[#101B3D] leading-tight">
                  {activeModalLesson.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalLesson(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="py-5 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
              
              {/* Beginner-friendly Explanation */}
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987] mb-1.5">
                  Core Lesson Concept
                </h4>
                <p className="text-[13.5px] text-[#101B3D] leading-relaxed">
                  {activeModalLesson.explanation}
                </p>
              </div>

              {/* Step-by-Step Guidance */}
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987] mb-2">
                  Step-by-Step Implementation
                </h4>
                <ol className="space-y-2">
                  {activeModalLesson.steps.map((st, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[13px] text-[#101B3D]">
                      <span className="w-5 h-5 rounded-md bg-blue-50 text-[#2463FF] font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{st}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Real YouTube Examples */}
              {activeModalLesson.examples && activeModalLesson.examples.length > 0 && (
                <div>
                  <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987] mb-1.5">
                    Practical Creator Examples
                  </h4>
                  <div className="p-3 bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl space-y-1.5">
                    {activeModalLesson.examples.map((ex, i) => (
                      <p key={i} className="text-[12.5px] text-[#536987] flex items-start gap-2">
                        <span className="text-[#2463FF] font-bold">•</span>
                        <span>{ex}</span>
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Practice Activity */}
              <div className="p-4 bg-purple-50/60 border border-purple-200/80 rounded-xl">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="w-4 h-4 text-[#604BFF]" />
                  <h4 className="text-[13px] font-bold text-[#101B3D]">
                    Hands-On Practice Activity
                  </h4>
                </div>
                <p className="text-[12.5px] text-[#536987] leading-relaxed">
                  {activeModalLesson.practicePrompt}
                </p>
              </div>

              {/* Comprehension Quiz */}
              {activeModalLesson.quiz && (
                <div className="p-4 bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <HelpCircle className="w-4 h-4 text-[#2463FF]" />
                    <h4 className="text-[13px] font-bold text-[#101B3D]">
                      Quick Check: {activeModalLesson.quiz.question}
                    </h4>
                  </div>

                  <div className="space-y-2 mt-3">
                    {activeModalLesson.quiz.options.map((opt, idx) => {
                      const isSelected = quizSelectedOption === idx;
                      let optionStyle = 'bg-white border-[#E4EAF3] text-[#101B3D] hover:border-slate-300';

                      if (quizSubmitted) {
                        if (idx === activeModalLesson.quiz.correctIndex) {
                          optionStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold';
                        } else if (isSelected) {
                          optionStyle = 'bg-rose-50 border-rose-300 text-rose-900';
                        }
                      } else if (isSelected) {
                        optionStyle = 'bg-blue-50 border-[#2463FF] text-[#2463FF] font-semibold';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizSelectedOption(idx)}
                          className={`w-full text-left p-3 rounded-xl border text-[12.5px] transition-all flex items-center justify-between cursor-pointer ${optionStyle}`}
                        >
                          <span>{opt}</span>
                          {quizSubmitted && idx === activeModalLesson.quiz.correctIndex && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {!quizSubmitted && quizSelectedOption !== null && (
                    <button
                      type="button"
                      onClick={() => setQuizSubmitted(true)}
                      className="mt-3 px-4 py-1.5 bg-[#2463FF] hover:bg-blue-600 text-white rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Check Answer
                    </button>
                  )}

                  {quizSubmitted && (
                    <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200 text-[12px] text-[#536987]">
                      <strong className="text-[#101B3D]">Explanation: </strong>
                      {activeModalLesson.quiz.explanation}
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleToggleLessonComplete(activeModalLesson.id)}
                className={`px-4 py-2.5 rounded-xl text-[13px] font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                  completedLessonIds.includes(activeModalLesson.id)
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-[#2463FF] hover:bg-blue-600 text-white shadow-xs'
                }`}
              >
                {completedLessonIds.includes(activeModalLesson.id) ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Completed! (Click to Undo)</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Mark as Completed</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveModalLesson(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-[#101B3D] rounded-xl text-[13px] font-bold cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
