import { useState } from 'react';
import { 
  RotateCw, Calendar, ChevronDown, ChevronRight, 
  TrendingUp, Smile, Meh, Frown, MessageSquare, 
  Sparkles, Info, ThumbsUp, Video, CheckCircle2, 
  Lightbulb, Flame, HelpCircle, X
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip 
} from 'recharts';
import { 
  SUMMARY_METRICS, 
  SENTIMENT_DATA, 
  TRENDING_TOPICS, 
  AUDIENCE_QUESTIONS, 
  AUDIENCE_WANTS, 
  RECOMMENDED_ACTIONS,
  SAMPLE_VIDEOS,
  DATE_RANGES,
  type TrendingTopic,
  type AudienceQuestion,
  type AudienceWant,
  type RecommendedAction
} from '../../data/audienceData';

export default function AudienceVoice() {
  const [selectedVideo, setSelectedVideo] = useState(SAMPLE_VIDEOS[0]);
  const [selectedDateRange, setSelectedDateRange] = useState(DATE_RANGES[2]); // Last 90 days
  const [isVideoDropdownOpen, setIsVideoDropdownOpen] = useState(false);
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showRefreshToast, setShowRefreshToast] = useState(false);
  
  // Interactive modals for "View All"
  const [activeModal, setActiveModal] = useState<'topics' | 'questions' | null>(null);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setShowRefreshToast(true);
      setTimeout(() => setShowRefreshToast(false), 3000);
    }, 800);
  };

  return (
    <div className="bg-white min-h-full font-sans antialiased text-[#101B3D]">
      {/* Toast Notification */}
      {showRefreshToast && (
        <div className="fixed top-20 right-8 z-50 bg-[#101B3D] text-white text-[13px] px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Audience voice intelligence analysis refreshed!</span>
        </div>
      )}

      <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6">
        
        {/* ========================================================= */}
        {/* ROW 1: Page Heading & Controls                           */}
        {/* ========================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Top Left Title & Subtitle */}
          <div>
            <h1 className="text-[26px] font-extrabold text-[#101B3D] tracking-tight leading-tight">
              Audience Voice Intelligence
            </h1>
            <p className="text-[14px] text-[#536987] mt-1 font-normal">
              Understand what your YouTube audience thinks, asks, and wants.
            </p>
          </div>

          {/* Top Right Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Control A: YouTube Video Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsVideoDropdownOpen(!isVideoDropdownOpen);
                  setIsDateDropdownOpen(false);
                }}
                className="bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl px-3 py-2 flex items-center gap-2.5 shadow-xs transition-colors cursor-pointer text-left"
              >
                {/* Red YouTube Icon */}
                <div className="w-5 h-5 bg-[#FF0000] rounded flex items-center justify-center flex-shrink-0 shadow-xs">
                  <svg viewBox="0 0 24 24" className="w-3 h-3 fill-white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>

                {/* Video Thumbnail Placeholder */}
                <div className="w-8 h-6 bg-gradient-to-br from-indigo-900 to-slate-900 rounded overflow-hidden flex-shrink-0 flex items-center justify-center border border-slate-200">
                  <span className="text-[9px] font-bold text-amber-400 tracking-wider">PY</span>
                </div>

                {/* Video Info */}
                <div className="flex flex-col">
                  <span className="text-[13px] font-semibold text-[#101B3D] truncate max-w-[180px] sm:max-w-[210px] leading-tight">
                    {selectedVideo.title}
                  </span>
                  <span className="text-[11px] font-medium text-[#536987] leading-tight">
                    {selectedVideo.type}
                  </span>
                </div>

                <ChevronDown className="w-4 h-4 text-[#536987] ml-1 flex-shrink-0" />
              </button>

              {/* Video Dropdown Menu */}
              {isVideoDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-80 bg-white border border-[#E4EAF3] rounded-xl shadow-xl z-30 py-1 overflow-hidden">
                  <div className="px-3 py-2 text-[11px] font-bold text-[#536987] uppercase tracking-wider bg-slate-50 border-b border-slate-100">
                    Select YouTube Video
                  </div>
                  {SAMPLE_VIDEOS.map((video) => (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => {
                        setSelectedVideo(video);
                        setIsVideoDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 text-[13px] hover:bg-slate-50 flex items-center justify-between transition-colors ${
                        selectedVideo.id === video.id ? 'bg-blue-50/70 font-semibold text-[#2463FF]' : 'text-[#101B3D]'
                      }`}
                    >
                      <span className="truncate pr-2">{video.title}</span>
                      {selectedVideo.id === video.id && (
                        <CheckCircle2 className="w-4 h-4 text-[#2463FF] flex-shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Control B: Date Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsDateDropdownOpen(!isDateDropdownOpen);
                  setIsVideoDropdownOpen(false);
                }}
                className="bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl px-3.5 py-2.5 flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#536987]" />
                <span className="text-[13px] font-medium text-[#101B3D]">
                  {selectedDateRange}
                </span>
                <ChevronDown className="w-4 h-4 text-[#536987]" />
              </button>

              {/* Date Dropdown Menu */}
              {isDateDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white border border-[#E4EAF3] rounded-xl shadow-xl z-30 py-1 overflow-hidden">
                  {DATE_RANGES.map((range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => {
                        setSelectedDateRange(range);
                        setIsDateDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-[13px] hover:bg-slate-50 transition-colors ${
                        selectedDateRange === range ? 'bg-blue-50 font-semibold text-[#2463FF]' : 'text-[#101B3D]'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Control C: Refresh Button */}
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="bg-[#2463FF] hover:bg-blue-600 active:scale-[0.98] text-white font-medium text-[13px] px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <RotateCw className={`w-4 h-4 text-white ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Analysis</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ROW 2: Four Summary Metric Cards                          */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {SUMMARY_METRICS.map((metric) => {
            if (metric.type === 'total') {
              return (
                <div
                  key={metric.id}
                  className="bg-[#F1F7FF] border border-[#D0E2FF] rounded-[14px] p-5 flex flex-col justify-between transition-all hover:shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center text-[#2463FF]">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    {metric.change && (
                      <span className="inline-flex items-center gap-0.5 bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        <TrendingUp className="w-3 h-3" />
                        {metric.change}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[13px] font-medium text-[#536987]">
                      {metric.label}
                    </span>
                    <div className="text-[28px] font-extrabold text-[#101B3D] tracking-tight leading-tight mt-0.5">
                      {metric.value}
                    </div>
                    <p className="text-[12px] text-[#536987] mt-1 font-normal">
                      {metric.caption}
                    </p>
                  </div>
                </div>
              );
            }

            if (metric.type === 'positive') {
              return (
                <div
                  key={metric.id}
                  className="bg-[#EFFBF5] border border-[#C6F0D8] rounded-[14px] p-5 flex flex-col justify-between transition-all hover:shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                      <Smile className="w-4 h-4" />
                    </div>
                    {metric.percentage && (
                      <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {metric.percentage}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[13px] font-medium text-[#536987]">
                      {metric.label}
                    </span>
                    <div className="text-[28px] font-extrabold text-[#101B3D] tracking-tight leading-tight mt-0.5">
                      {metric.value}
                    </div>
                    <p className="text-[12px] text-[#536987] mt-1 font-normal">
                      {metric.caption}
                    </p>
                  </div>
                </div>
              );
            }

            if (metric.type === 'neutral') {
              return (
                <div
                  key={metric.id}
                  className="bg-[#FFF9EC] border border-[#FDE7B4] rounded-[14px] p-5 flex flex-col justify-between transition-all hover:shadow-xs"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                      <Meh className="w-4 h-4" />
                    </div>
                    {metric.percentage && (
                      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {metric.percentage}
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-[13px] font-medium text-[#536987]">
                      {metric.label}
                    </span>
                    <div className="text-[28px] font-extrabold text-[#101B3D] tracking-tight leading-tight mt-0.5">
                      {metric.value}
                    </div>
                    <p className="text-[12px] text-[#536987] mt-1 font-normal">
                      {metric.caption}
                    </p>
                  </div>
                </div>
              );
            }

            // Negative Comments
            return (
              <div
                key={metric.id}
                className="bg-[#FFF2F3] border border-[#FDCED2] rounded-[14px] p-5 flex flex-col justify-between transition-all hover:shadow-xs"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600">
                    <Frown className="w-4 h-4" />
                  </div>
                  {metric.percentage && (
                    <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {metric.percentage}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-[13px] font-medium text-[#536987]">
                    {metric.label}
                  </span>
                  <div className="text-[28px] font-extrabold text-[#101B3D] tracking-tight leading-tight mt-0.5">
                    {metric.value}
                  </div>
                  <p className="text-[12px] text-[#536987] mt-1 font-normal">
                    {metric.caption}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* ROW 3: Three Analytics Cards                              */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          
          {/* --------------------------------------------------------- */}
          {/* Card 1: Audience Sentiment Analysis                       */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white rounded-[14px] border border-[#E4EAF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-[16px] font-bold text-[#101B3D]">
                    Audience Sentiment Analysis
                  </h3>
                  <button 
                    type="button" 
                    title="Overall sentiment computed from comment text analysis"
                    className="text-[#536987] hover:text-[#101B3D] transition-colors"
                  >
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[12px] text-[#536987] mt-0.5">
                Overall sentiment of your YouTube comments
              </p>

              {/* Donut Chart & Legend */}
              <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
                {/* Donut with centered text */}
                <div className="relative w-40 h-40 flex items-center justify-center flex-shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <RechartsTooltip 
                        formatter={(val: any, name: any) => [`${val} comments`, name]}
                        contentStyle={{ 
                          backgroundColor: '#101B3D', 
                          borderRadius: '8px', 
                          color: '#fff', 
                          border: 'none',
                          fontSize: '12px'
                        }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Pie
                        data={SENTIMENT_DATA}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                        stroke="none"
                      >
                        {SENTIMENT_DATA.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  
                  {/* Total in center */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[20px] font-extrabold text-[#101B3D] leading-none">
                      1,248
                    </span>
                    <span className="text-[11px] font-medium text-[#536987] mt-1">
                      Comments
                    </span>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex flex-col justify-center space-y-2.5 w-full sm:w-auto">
                  {SENTIMENT_DATA.map((item) => (
                    <div key={item.name} className="flex items-center justify-between sm:justify-start gap-2.5 text-[13px]">
                      <span 
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[#536987] font-medium">
                        {item.name}
                      </span>
                      <span className="text-[#101B3D] font-bold ml-auto sm:ml-2">
                        {item.value} ({item.percentage})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Insight Banner */}
            <div className="mt-4 bg-[#F1F7FF] border border-[#D0E2FF] rounded-xl p-3.5 flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center text-[#2463FF] flex-shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-[#101B3D] leading-tight">
                  Overall Sentiment is Positive
                </h4>
                <p className="text-[12px] text-[#536987] mt-0.5 leading-relaxed">
                  Your audience is generally positive about your content. Keep creating more content like this!
                </p>
              </div>
            </div>
          </div>

          {/* --------------------------------------------------------- */}
          {/* Card 2: Trending Audience Topics                          */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white rounded-[14px] border border-[#E4EAF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              {/* Header */}
              <h3 className="text-[16px] font-bold text-[#101B3D]">
                Trending Audience Topics
              </h3>
              <p className="text-[12px] text-[#536987] mt-0.5">
                Most discussed topics in your comments
              </p>

              {/* Topics List */}
              <div className="mt-4 space-y-3.5">
                {TRENDING_TOPICS.map((topic: TrendingTopic) => (
                  <div key={topic.rank} className="flex items-center gap-3">
                    {/* Rank Badge */}
                    <div 
                      className="w-5 h-5 rounded-md flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: topic.color }}
                    >
                      {topic.rank}
                    </div>

                    {/* Topic details & progress bar */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[13px] font-semibold text-[#101B3D] truncate">
                          {topic.name}
                        </span>
                        <span className="text-[13px] font-bold text-[#101B3D] ml-2 flex-shrink-0">
                          {topic.count}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-1.5 rounded-full transition-all duration-500"
                          style={{
                            width: `${(topic.count / 321) * 100}%`,
                            backgroundColor: topic.color
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Button */}
            <button
              type="button"
              onClick={() => setActiveModal('topics')}
              className="w-full mt-4 py-2 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4EAF3] rounded-xl text-[12px] font-semibold text-[#536987] hover:text-[#101B3D] transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View All Topics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* --------------------------------------------------------- */}
          {/* Card 3: Audience Questions                                */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white rounded-[14px] border border-[#E4EAF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              {/* Header */}
              <h3 className="text-[16px] font-bold text-[#101B3D]">
                Audience Questions
              </h3>
              <p className="text-[12px] text-[#536987] mt-0.5">
                Common questions asked by your viewers
              </p>

              {/* Questions List */}
              <div className="mt-3 divide-y divide-slate-100">
                {AUDIENCE_QUESTIONS.map((q: AudienceQuestion) => (
                  <div key={q.id} className="py-2.5 first:pt-1 last:pb-1 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      {/* Icon inside light gray rounded square */}
                      <div className="w-6 h-6 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <MessageSquare className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-medium text-[#101B3D] leading-snug line-clamp-2">
                          {q.question}
                        </p>
                        <span className="text-[11px] text-[#536987] block mt-0.5">
                          {q.date}
                        </span>
                      </div>
                    </div>

                    {/* Thumbs up & count */}
                    <div className="flex items-center gap-1 text-slate-400 flex-shrink-0 pt-0.5">
                      <ThumbsUp className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-[11px] font-semibold text-[#536987]">
                        {q.likes}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Button */}
            <button
              type="button"
              onClick={() => setActiveModal('questions')}
              className="w-full mt-4 py-2 bg-[#F8FAFC] hover:bg-slate-100 border border-[#E4EAF3] rounded-xl text-[12px] font-semibold text-[#536987] hover:text-[#101B3D] transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <span>View All Questions</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* ROW 4: Two Bottom Cards                                   */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          
          {/* --------------------------------------------------------- */}
          {/* Card A: What Your Audience Wants                          */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white rounded-[14px] border border-[#E4EAF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              {/* Header */}
              <h3 className="text-[16px] font-bold text-[#101B3D]">
                What Your Audience Wants
              </h3>
              <p className="text-[12px] text-[#536987] mt-0.5">
                Common requests and suggested content ideas
              </p>

              {/* Rows */}
              <div className="mt-3 divide-y divide-slate-100">
                {AUDIENCE_WANTS.map((item: AudienceWant) => (
                  <div 
                    key={item.id} 
                    className="py-3 first:pt-1.5 last:pb-1 flex items-center justify-between gap-3 group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Purple Video Icon */}
                      <div className="w-8 h-8 rounded-lg bg-[#F3E8FF] text-[#604BFF] flex items-center justify-center flex-shrink-0">
                        <Video className="w-4 h-4" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="text-[13px] font-bold text-[#101B3D] truncate group-hover:text-[#2463FF] transition-colors">
                            {item.title}
                          </h4>
                          {/* Request badge */}
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#F3E8FF] text-[#604BFF] border border-purple-100 flex-shrink-0">
                            <MessageSquare className="w-3 h-3" />
                            {item.requests}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#536987] mt-0.5 leading-relaxed truncate sm:whitespace-normal">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#604BFF] transition-colors flex-shrink-0 ml-2" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* --------------------------------------------------------- */}
          {/* Card B: Insights & Recommended Actions                    */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white rounded-[14px] border border-[#E4EAF3] p-5 flex flex-col justify-between shadow-xs">
            <div>
              {/* Header */}
              <h3 className="text-[16px] font-bold text-[#101B3D]">
                Insights & Recommended Actions
              </h3>
              <p className="text-[12px] text-[#536987] mt-0.5">
                Actionable insights based on audience feedback
              </p>

              {/* Rows */}
              <div className="mt-3 divide-y divide-slate-100">
                {RECOMMENDED_ACTIONS.map((item: RecommendedAction) => {
                  let iconBg = 'bg-[#EFFBF5] text-emerald-600 border border-[#C6F0D8]';
                  let panelBg = 'bg-[#EFFBF5] text-emerald-800 border-emerald-200/80';
                  let IconComponent = CheckCircle2;

                  if (item.accent === 'blue') {
                    iconBg = 'bg-[#F1F7FF] text-[#2463FF] border border-[#D0E2FF]';
                    panelBg = 'bg-[#F1F7FF] text-blue-800 border-blue-200/80';
                    IconComponent = Lightbulb;
                  } else if (item.accent === 'red') {
                    iconBg = 'bg-[#FFF2F3] text-rose-600 border border-[#FDCED2]';
                    panelBg = 'bg-[#FFF2F3] text-rose-800 border-rose-200/80';
                    IconComponent = Flame;
                  } else if (item.accent === 'yellow') {
                    iconBg = 'bg-[#FFF9EC] text-amber-600 border border-[#FDE7B4]';
                    panelBg = 'bg-[#FFF9EC] text-amber-800 border-amber-200/80';
                    IconComponent = HelpCircle;
                  }

                  return (
                    <div 
                      key={item.id} 
                      className="py-3 first:pt-1.5 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Colored Icon Container */}
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                          <IconComponent className="w-4 h-4" />
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-[13px] font-bold text-[#101B3D] leading-tight">
                            {item.heading}
                          </h4>
                          <p className="text-[12px] text-[#536987] mt-0.5 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Recommendation Panel on Right */}
                      <div className={`sm:ml-4 flex-shrink-0 px-3 py-1.5 rounded-lg border text-[11.5px] font-semibold text-center sm:text-right ${panelBg}`}>
                        {item.action}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* MODALS: View All Topics / View All Questions              */}
      {/* ========================================================= */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-[#101B3D]">
                {activeModal === 'topics' ? 'All Trending Topics' : 'All Audience Questions'}
              </h3>
              <button 
                type="button" 
                onClick={() => setActiveModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 max-h-[60vh] overflow-y-auto space-y-3">
              {activeModal === 'topics' ? (
                TRENDING_TOPICS.map((topic) => (
                  <div key={topic.rank} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold text-white"
                        style={{ backgroundColor: topic.color }}
                      >
                        {topic.rank}
                      </div>
                      <span className="font-semibold text-[13px] text-[#101B3D]">{topic.name}</span>
                    </div>
                    <span className="font-bold text-[13px] text-[#101B3D]">{topic.count} comments</span>
                  </div>
                ))
              ) : (
                AUDIENCE_QUESTIONS.map((q) => (
                  <div key={q.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-medium text-[#101B3D]">{q.question}</p>
                      <span className="text-[11px] text-[#536987] mt-1 block">{q.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-400">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span className="text-xs font-semibold text-[#536987]">{q.likes}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button 
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold"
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
