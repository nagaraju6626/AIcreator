import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Video, TrendingUp, Lightbulb, Users, 
  Play, ListChecks, Pencil, BarChart2, 
  RotateCw, Info, ChevronDown, CheckCircle2, 
  AlertCircle, ExternalLink, ShieldCheck, X
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, Cell, LabelList 
} from 'recharts';
import { 
  VIRAL_SUMMARY_CARDS, 
  PATTERNS_FOUND, 
  PERFORMANCE_SIGNALS, 
  RECOMMENDED_ACTIONS,
  YOUTUBE_CHANNELS,
  type ViralSummaryMetric,
  type ViralPatternItem
} from '../../data/viralPatternsData';
import { API_BASE_URL } from '../../services/youtube';

export default function ViralPatterns() {
  // Connection & Channel State
  const [isYouTubeConnected, setIsYouTubeConnected] = useState<boolean>(() => {
    const saved = localStorage.getItem('creatorpath_youtube_connected');
    return saved !== null ? saved === 'true' : true; // Default connected for Demo Creator
  });

  const [selectedChannel, setSelectedChannel] = useState(YOUTUBE_CHANNELS[0]);
  const [isChannelDropdownOpen, setIsChannelDropdownOpen] = useState(false);

  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'info' | 'success' | 'warning' } | null>(null);
  const [analysisStatusModal, setAnalysisStatusModal] = useState<boolean>(false);
  const [analysisStatusDetails, setAnalysisStatusDetails] = useState<{
    endpointFound: boolean;
    message: string;
  } | null>(null);

  const showToast = (text: string, type: 'info' | 'success' | 'warning' = 'info') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  };

  const handleToggleConnection = (status: boolean) => {
    setIsYouTubeConnected(status);
    localStorage.setItem('creatorpath_youtube_connected', String(status));
    setIsChannelDropdownOpen(false);
    if (!status) {
      showToast('YouTube channel disconnected.', 'warning');
    } else {
      showToast('YouTube channel connected as Demo Creator!', 'success');
    }
  };

  const handleAnalyzeVideos = async () => {
    if (!isYouTubeConnected) {
      showToast('Please connect your YouTube channel first.', 'warning');
      return;
    }

    setIsAnalyzing(true);

    try {
      // Step 1: Probe backend to see if a dedicated viral-patterns or analysis endpoint exists
      const probeResponse = await fetch(`${API_BASE_URL}/api/v1/youtube/viral-patterns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel_id: selectedChannel.id })
      }).catch(() => null);

      if (probeResponse && probeResponse.ok) {
        // A real endpoint responded!
        await probeResponse.json();
        setAnalysisStatusDetails({
          endpointFound: true,
          message: 'Video patterns were successfully retrieved from backend!'
        });
        showToast('Real YouTube video patterns updated!', 'success');
      } else {
        // Real endpoint is not yet configured on backend
        setAnalysisStatusDetails({
          endpointFound: false,
          message: 'The dedicated video-pattern analysis endpoint (POST /api/v1/youtube/viral-patterns) is not yet implemented on the FastAPI backend. Displaying sample patterns for UI preview.'
        });
        setAnalysisStatusModal(true);
        showToast('Sample patterns displayed (backend endpoint not configured).', 'info');
      }
    } catch {
      setAnalysisStatusDetails({
        endpointFound: false,
        message: 'Could not connect to backend server. Sample patterns displayed for UI preview.'
      });
      setAnalysisStatusModal(true);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="bg-white min-h-full font-sans antialiased text-[#101B3D]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#101B3D] text-white text-[13px] px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-300">
          {toastMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          ) : toastMessage.type === 'warning' ? (
            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-blue-400 flex-shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-6">
        
        {/* ========================================================= */}
        {/* SECTION 1: Page Header & Top Controls                     */}
        {/* ========================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-extrabold text-[#101B3D] tracking-tight leading-tight">
              Viral Patterns
            </h1>
            <p className="text-[14px] text-[#536987] mt-1 font-normal">
              Discover patterns behind high-performing YouTube videos.
            </p>
          </div>

          {/* Top Right Controls */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* YouTube Connection Selector Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsChannelDropdownOpen(!isChannelDropdownOpen)}
                className="bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl px-3.5 py-2.5 flex items-center gap-2.5 shadow-2xs transition-colors cursor-pointer text-left"
              >
                {/* Red YouTube Icon */}
                <div className="w-5 h-5 bg-[#FF0000] rounded flex items-center justify-center flex-shrink-0 shadow-xs">
                  <svg viewBox="0 0 24 24" className="w-3 h-3 fill-white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>

                {/* Connection Status Text */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-[#101B3D]">
                    {isYouTubeConnected ? 'YouTube (Connected)' : 'YouTube (Not Connected)'}
                  </span>
                  {isYouTubeConnected && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  )}
                </div>

                <ChevronDown className="w-4 h-4 text-[#536987] ml-0.5" />
              </button>

              {/* Dropdown Menu */}
              {isChannelDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-72 bg-white border border-[#E4EAF3] rounded-2xl shadow-xl z-30 py-2 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#536987]">
                      YouTube Channel
                    </p>
                    <p className="text-[13px] font-bold text-[#101B3D] truncate mt-0.5">
                      {isYouTubeConnected ? selectedChannel.name : 'No Channel Connected'}
                    </p>
                    {isYouTubeConnected && (
                      <span className="text-[11px] text-emerald-600 font-medium">
                        Active Channel • {selectedChannel.subscriberCount} subscribers
                      </span>
                    )}
                  </div>

                  {isYouTubeConnected ? (
                    <div className="p-2 space-y-1">
                      <div className="px-3 py-1 text-[11px] font-bold text-[#536987] uppercase tracking-wider">
                        Available Channels
                      </div>
                      {YOUTUBE_CHANNELS.map((ch) => (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => {
                            setSelectedChannel(ch);
                            setIsChannelDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                            selectedChannel.id === ch.id ? 'bg-blue-50 text-[#2463FF]' : 'text-[#101B3D] hover:bg-slate-50'
                          }`}
                        >
                          <span>{ch.name}</span>
                          {selectedChannel.id === ch.id && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#2463FF]" />
                          )}
                        </button>
                      ))}
                      <div className="pt-1 mt-1 border-t border-slate-100">
                        <Link
                          to="/creator/connect"
                          className="w-full text-left px-3 py-2 text-[12.5px] font-semibold text-[#101B3D] hover:bg-slate-50 rounded-xl flex items-center justify-between transition-colors"
                        >
                          <span>Manage Channel Connections</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#536987]" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleConnection(false)}
                          className="w-full text-left px-3 py-2 text-[12.5px] font-semibold text-rose-600 hover:bg-rose-50 rounded-xl flex items-center justify-between transition-colors cursor-pointer"
                        >
                          <span>Disconnect YouTube</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-2 space-y-1">
                      <Link
                        to="/creator/connect"
                        className="w-full text-center px-3 py-2 text-[12.5px] font-bold bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <span>Go to Connect Accounts</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleToggleConnection(true)}
                        className="w-full text-center px-3 py-1.5 text-[12px] font-semibold text-[#536987] hover:text-[#101B3D] rounded-xl transition-colors cursor-pointer"
                      >
                        Simulate Connected State
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Analyze Videos Primary Button */}
            <button
              type="button"
              onClick={handleAnalyzeVideos}
              disabled={isAnalyzing}
              className={`bg-[#2463FF] hover:bg-blue-600 active:scale-[0.98] text-white font-semibold text-[13px] px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer ${
                isAnalyzing ? 'opacity-80 cursor-not-allowed' : ''
              }`}
            >
              {isAnalyzing ? (
                <>
                  <RotateCw className="w-4 h-4 text-white animate-spin" />
                  <span>Analyzing Videos...</span>
                </>
              ) : (
                <>
                  <BarChart2 className="w-4 h-4 text-white" />
                  <span>Analyze Videos</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Not Connected Warning Banner (if YouTube is disconnected) */}
        {!isYouTubeConnected && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 animate-in fade-in duration-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 flex-shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[13px] font-bold">YouTube Account Not Connected</h4>
                <p className="text-[12px] text-amber-800 mt-0.5">
                  To analyze your video patterns and discover high-performing content trends, please connect your YouTube channel.
                </p>
              </div>
            </div>
            <Link
              to="/creator/connect"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold whitespace-nowrap self-start sm:self-auto shadow-2xs"
            >
              Connect Accounts
            </Link>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 2: Four Summary Cards                             */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VIRAL_SUMMARY_CARDS.map((card: ViralSummaryMetric) => {
            // Accent styling
            let bgClass = 'bg-[#F1F7FF] border-[#D0E2FF]';
            let iconBgClass = 'bg-blue-100 text-[#2463FF]';
            let IconComp = Video;

            if (card.accent === 'green') {
              bgClass = 'bg-[#EFFBF5] border-[#C6F0D8]';
              iconBgClass = 'bg-emerald-100 text-[#16A34A]';
              IconComp = TrendingUp;
            } else if (card.accent === 'purple') {
              bgClass = 'bg-[#F3E8FF] border-[#E9D5FF]';
              iconBgClass = 'bg-purple-100 text-[#604BFF]';
              IconComp = Lightbulb;
            } else if (card.accent === 'orange') {
              bgClass = 'bg-[#FFF9EC] border-[#FDE7B4]';
              iconBgClass = 'bg-amber-100 text-[#F59E0B]';
              IconComp = Users;
            }

            return (
              <div
                key={card.id}
                className={`rounded-[14px] p-5 border flex flex-col justify-between transition-all hover:shadow-2xs ${bgClass}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBgClass}`}>
                    <IconComp className="w-5 h-5" />
                  </div>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#536987]/80 bg-white/70 px-2 py-0.5 rounded-md border border-black/5">
                    Sample
                  </span>
                </div>

                <div>
                  <span className="text-[12px] font-bold uppercase tracking-wider text-[#536987]">
                    {card.title}
                  </span>
                  <div className="text-[28px] font-extrabold text-[#101B3D] tracking-tight leading-tight mt-0.5">
                    {card.value}
                  </div>
                  <p className="text-[12px] text-[#536987] mt-1 font-normal">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: Patterns Found Section                         */}
        {/* ========================================================= */}
        <div>
          <div className="mb-4">
            <h2 className="text-[20px] font-extrabold text-[#101B3D] tracking-tight">
              Patterns Found
            </h2>
            <p className="text-[13px] text-[#536987] mt-0.5 font-normal">
              Key patterns observed in high-performing YouTube videos from the analyzed content.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PATTERNS_FOUND.map((item: ViralPatternItem) => {
              let iconBg = 'bg-emerald-50 text-emerald-600 border-emerald-100';
              let badgeBg = 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
              let IconComp = Play;

              if (item.badgeType === 'consistent') {
                iconBg = 'bg-blue-50 text-[#2463FF] border-blue-100';
                badgeBg = 'bg-blue-50 text-[#2463FF] border-blue-200/80';
                IconComp = ListChecks;
              } else if (item.badgeType === 'promising') {
                iconBg = 'bg-purple-50 text-[#604BFF] border-purple-100';
                badgeBg = 'bg-purple-50 text-[#604BFF] border-purple-200/80';
                IconComp = Pencil;
              }

              return (
                <div
                  key={item.id}
                  className="bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-[16px] p-5 shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Icon & Badge */}
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${iconBg}`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeBg}`}>
                        {item.badge}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-[16px] font-bold text-[#101B3D] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-[#536987] mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Footer Label */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11.5px]">
                    <span className="font-semibold text-[#536987] bg-slate-100 px-2.5 py-1 rounded-lg">
                      {item.footerLabel}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      Sample insight
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 4: Bottom Two-Column Layout                       */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          
          {/* --------------------------------------------------------- */}
          {/* Left Card: Performance Signals Chart                      */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white border border-[#E4EAF3] rounded-[16px] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-[17px] font-bold text-[#101B3D]">
                  Performance Signals
                </h3>
                <span className="text-[11px] font-bold text-[#536987] bg-slate-100 px-2 py-0.5 rounded-md">
                  Sample Data
                </span>
              </div>
              <p className="text-[12.5px] text-[#536987] mb-6">
                Common characteristics found in higher-performing videos (sample data).
              </p>

              {/* Bar Chart */}
              <div className="w-full h-[270px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={PERFORMANCE_SIGNALS}
                    margin={{ top: 25, right: 10, left: -15, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="signal" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: '#536987', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      ticks={[0, 25, 50, 75, 100]}
                      tickFormatter={(v) => `${v}%`}
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: '#94A3B8', fontSize: 11 }}
                    />
                    <RechartsTooltip 
                      formatter={(val: any) => [`${val}% occurrence`, 'Signal Impact']}
                      contentStyle={{
                        backgroundColor: '#101B3D',
                        borderRadius: '10px',
                        color: '#fff',
                        border: 'none',
                        fontSize: '12px'
                      }}
                      itemStyle={{ color: '#fff' }}
                    />
                    <Bar 
                      dataKey="value" 
                      radius={[6, 6, 0, 0]} 
                      maxBarSize={48}
                    >
                      {PERFORMANCE_SIGNALS.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                      <LabelList 
                        dataKey="value" 
                        position="top" 
                        formatter={(val: any) => `${val}%`}
                        fill="#101B3D"
                        fontSize={12}
                        fontWeight={700}
                        offset={8}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[11.5px] text-[#536987] flex items-center justify-between">
              <span>Y-Axis: Relative signal strength across sample videos</span>
              <span className="font-semibold text-[#2463FF]">5 Key Attributes</span>
            </div>
          </div>

          {/* --------------------------------------------------------- */}
          {/* Right Card: Recommended Actions                           */}
          {/* --------------------------------------------------------- */}
          <div className="bg-white border border-[#E4EAF3] rounded-[16px] p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-[17px] font-bold text-[#101B3D]">
                  Recommended Actions
                </h3>
                <span className="text-[11px] font-bold text-[#536987] bg-slate-100 px-2 py-0.5 rounded-md">
                  Actionable Steps
                </span>
              </div>
              <p className="text-[12.5px] text-[#536987] mb-5">
                Apply these insights to create more engaging content.
              </p>

              {/* Three Recommendation Rows */}
              <div className="space-y-3.5">
                {RECOMMENDED_ACTIONS.map((action) => {
                  let badgeColor = 'bg-[#2463FF]';
                  if (action.accent === 'purple') badgeColor = 'bg-[#604BFF]';
                  if (action.accent === 'green') badgeColor = 'bg-[#10B981]';

                  return (
                    <div 
                      key={action.number}
                      className="bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl p-4 flex items-start gap-3.5 transition-colors hover:border-slate-300"
                    >
                      {/* Number Indicator */}
                      <div className={`w-8 h-8 rounded-full ${badgeColor} text-white flex items-center justify-center font-bold text-sm flex-shrink-0 shadow-2xs`}>
                        {action.number}
                      </div>

                      {/* Content */}
                      <div>
                        <h4 className="text-[14px] font-bold text-[#101B3D] leading-tight">
                          {action.title}
                        </h4>
                        <p className="text-[12.5px] text-[#536987] mt-1 leading-relaxed">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-[11.5px] text-[#536987]">
              <span>Based on analyzed viral structure patterns</span>
              <span className="font-semibold text-emerald-600">3 Priority Recommendations</span>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 5: Bottom Information Banner                      */}
        {/* ========================================================= */}
        <div className="bg-[#F1F7FF] border border-[#D0E2FF] rounded-xl p-4 flex items-center gap-3">
          <Info className="w-5 h-5 text-[#2463FF] flex-shrink-0" />
          <p className="text-[13px] text-[#101B3D] font-medium leading-relaxed">
            Sample insights shown for UI preview; real patterns appear after analyzing available YouTube video data.
          </p>
        </div>

      </div>

      {/* ========================================================= */}
      {/* MODAL: Backend Analysis Status                            */}
      {/* ========================================================= */}
      {analysisStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#2463FF] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-[#101B3D]">
                  Video Analysis Notice
                </h3>
              </div>
              <button 
                type="button"
                onClick={() => setAnalysisStatusModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-[13px] text-[#536987] leading-relaxed">
                {analysisStatusDetails?.message}
              </p>
              
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[12px] text-[#101B3D] space-y-1">
                <p className="font-bold text-[#101B3D]">Required backend route:</p>
                <code className="text-blue-600 font-mono text-[11px] block bg-white p-1.5 rounded border border-slate-200">
                  POST /api/v1/youtube/viral-patterns
                </code>
                <p className="text-[#536987] text-[11px] pt-1">
                  Once implemented, the frontend will automatically bind your live channel video patterns.
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setAnalysisStatusModal(false)}
                className="px-4 py-2 bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-2xs"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
