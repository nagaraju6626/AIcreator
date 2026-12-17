import { useState, useMemo, useEffect } from 'react';
import { 
  Lightbulb, TrendingUp, MessageCircle, Compass, 
  Search, Sparkles, ChevronDown, 
  Bookmark, BookmarkCheck, ArrowRight, X, Copy, 
  CheckCheck, Flame, BarChart3, Info, 
  PlaySquare, HelpCircle, Layers
} from 'lucide-react';
import { 
  OPPORTUNITY_OVERVIEW_CARDS, 
  INITIAL_CONTENT_OPPORTUNITIES, 
  CATEGORIES_LIST, 
  SORT_OPTIONS, 
  COMPETITION_OPTIONS, 
  SCORE_FILTER_OPTIONS,
  type ContentOpportunityItem,
  type OpportunityOverviewMetric
} from '../../data/opportunitiesData';

export default function ContentOpportunities() {
  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [selectedCompetition, setSelectedCompetition] = useState('all');
  const [selectedScoreFilter, setSelectedScoreFilter] = useState('all');
  const [sortBy, setSortBy] = useState('score_desc');

  // Interactive UI States
  const [isScanning, setIsScanning] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeDetailsModal, setActiveDetailsModal] = useState<ContentOpportunityItem | null>(null);
  const [copiedField, setCopiedField] = useState<'hook' | 'cta' | null>(null);

  // Saved Ideas State (persisted to localStorage)
  const [savedIdeaIds, setSavedIdeaIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('creatorpath_saved_opportunities');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save to localStorage whenever savedIdeaIds changes
  useEffect(() => {
    try {
      localStorage.setItem('creatorpath_saved_opportunities', JSON.stringify(savedIdeaIds));
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [savedIdeaIds]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const handleToggleSave = (idea: ContentOpportunityItem) => {
    if (savedIdeaIds.includes(idea.id)) {
      setSavedIdeaIds(prev => prev.filter(id => id !== idea.id));
      showToast(`Removed "${idea.title}" from saved ideas.`);
    } else {
      setSavedIdeaIds(prev => [...prev, idea.id]);
      showToast(`Saved "${idea.title}" to your ideas!`);
    }
  };

  const handleCopyText = (text: string, field: 'hook' | 'cta') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    showToast(`Copied ${field === 'hook' ? 'opening hook' : 'call to action'} to clipboard!`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFindOpportunities = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      showToast('Scanned YouTube topics & refreshed opportunity scores!');
    }, 1200);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedCompetition('all');
    setSelectedScoreFilter('all');
    setSortBy('score_desc');
  };

  // Filter and Sort Logic
  const filteredOpportunities = useMemo(() => {
    return INITIAL_CONTENT_OPPORTUNITIES.filter(item => {
      // Search matching title or description
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesDesc = item.description.toLowerCase().includes(query);
        const matchesCategory = item.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesCategory) return false;
      }

      // Category matching
      if (selectedCategory !== 'All Categories' && item.category !== selectedCategory) {
        return false;
      }

      // Competition matching
      if (selectedCompetition !== 'all' && item.competition !== selectedCompetition) {
        return false;
      }

      // Score filter
      if (selectedScoreFilter === '90' && item.opportunityScore < 90) return false;
      if (selectedScoreFilter === '85' && item.opportunityScore < 85) return false;
      if (selectedScoreFilter === '80' && item.opportunityScore < 80) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'score_desc') {
        return b.opportunityScore - a.opportunityScore;
      }
      if (sortBy === 'competition_asc') {
        const order = { Low: 1, Medium: 2, High: 3 };
        return order[a.competition] - order[b.competition];
      }
      if (sortBy === 'relevant') {
        // High audience interest first
        const interestOrder = { High: 3, 'Medium-High': 2, Medium: 1, Low: 0 };
        return interestOrder[b.audienceInterest] - interestOrder[a.audienceInterest];
      }
      return 0;
    });
  }, [searchQuery, selectedCategory, selectedCompetition, selectedScoreFilter, sortBy]);

  const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'All Categories' || selectedCompetition !== 'all' || selectedScoreFilter !== 'all';

  return (
    <div className="bg-white min-h-full font-sans antialiased text-[#101B3D]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-8 z-50 bg-[#101B3D] text-white text-[13px] px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2.5 border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-300">
          <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="p-6 md:p-8 max-w-[1600px] mx-auto space-y-7">
        
        {/* ========================================================= */}
        {/* SECTION 1: Page Header & Quick Controls                   */}
        {/* ========================================================= */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[26px] font-extrabold text-[#101B3D] tracking-tight leading-tight">
                Content Opportunities
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 bg-blue-50 text-[#2463FF] border border-blue-200/60 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                <PlaySquare className="w-3 h-3 text-[#FF0000]" />
                YouTube Creator
              </span>
            </div>
            <p className="text-[14px] text-[#536987] mt-1 font-normal">
              Discover your next winning YouTube video idea.
            </p>
          </div>

          {/* Top Right Quick Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Red YouTube Icon */}
            <div 
              className="w-10 h-10 bg-[#FF0000] hover:bg-red-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-xs transition-colors"
              title="YouTube Integration Active"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
            </div>

            {/* Quick Topic Dropdown */}
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl pl-3.5 pr-8 py-2.5 text-[13px] font-semibold text-[#101B3D] shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                {CATEGORIES_LIST.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'All Categories' ? 'All Topics' : cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#536987] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl pl-3.5 pr-8 py-2.5 text-[13px] font-semibold text-[#101B3D] shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-[#536987] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Find Opportunities Blue Button */}
            <button
              type="button"
              onClick={handleFindOpportunities}
              disabled={isScanning}
              className="bg-[#2463FF] hover:bg-blue-600 active:scale-[0.98] text-white font-semibold text-[13px] px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Sparkles className={`w-4 h-4 text-white ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning YouTube...' : 'Find Opportunities'}</span>
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 2: Opportunity Overview Cards                     */}
        {/* ========================================================= */}
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {OPPORTUNITY_OVERVIEW_CARDS.map((card: OpportunityOverviewMetric) => {
              // Accent style mapping
              let bgClass = 'bg-[#F1F7FF] border-[#D0E2FF]';
              let iconBgClass = 'bg-blue-100 text-[#2463FF]';
              let IconComponent = Lightbulb;

              if (card.accent === 'purple') {
                bgClass = 'bg-[#F3E8FF] border-[#E9D5FF]';
                iconBgClass = 'bg-purple-100 text-[#604BFF]';
                IconComponent = TrendingUp;
              } else if (card.accent === 'green') {
                bgClass = 'bg-[#EFFBF5] border-[#C6F0D8]';
                iconBgClass = 'bg-emerald-100 text-[#16A34A]';
                IconComponent = MessageCircle;
              } else if (card.accent === 'orange') {
                bgClass = 'bg-[#FFF9EC] border-[#FDE7B4]';
                iconBgClass = 'bg-amber-100 text-[#F59E0B]';
                IconComponent = Compass;
              }

              return (
                <div
                  key={card.id}
                  className={`rounded-[14px] p-5 border flex flex-col justify-between transition-all hover:shadow-xs ${bgClass}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBgClass}`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#536987]/80 bg-white/70 px-2 py-0.5 rounded-md border border-black/5">
                      Sample Metric
                    </span>
                  </div>

                  <div>
                    <span className="text-[13px] font-semibold text-[#536987]">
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

          <p className="text-[11px] text-[#536987] italic mt-2 text-right">
            * Values above represent illustrative sample indicators for platform exploration.
          </p>
        </div>

        {/* ========================================================= */}
        {/* SECTION 3: Search & Filter Toolbar                        */}
        {/* ========================================================= */}
        <div className="bg-[#F8FAFC] border border-[#E4EAF3] rounded-2xl p-4 space-y-3">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search video ideas by keyword, topic, or description..."
                className="w-full bg-white border border-[#E4EAF3] rounded-xl pl-10 pr-9 py-2.5 text-[13px] font-medium text-[#101B3D] placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#2463FF] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Group */}
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Category Filter */}
              <div className="relative">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="appearance-none bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl pl-3 pr-7 py-2 text-[12.5px] font-semibold text-[#101B3D] shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {CATEGORIES_LIST.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#536987] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Score Filter */}
              <div className="relative">
                <select
                  value={selectedScoreFilter}
                  onChange={(e) => setSelectedScoreFilter(e.target.value)}
                  className="appearance-none bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl pl-3 pr-7 py-2 text-[12.5px] font-semibold text-[#101B3D] shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {SCORE_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#536987] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Competition Filter */}
              <div className="relative">
                <select
                  value={selectedCompetition}
                  onChange={(e) => setSelectedCompetition(e.target.value)}
                  className="appearance-none bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-xl pl-3 pr-7 py-2 text-[12.5px] font-semibold text-[#101B3D] shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {COMPETITION_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-[#536987] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              {/* Reset Filters button if any filter is applied */}
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-3 py-2 text-[12px] font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl border border-rose-200 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Active Filter Pills Bar */}
          <div className="flex flex-wrap items-center justify-between text-[12px] text-[#536987] pt-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#101B3D]">
                Showing {filteredOpportunities.length} of {INITIAL_CONTENT_OPPORTUNITIES.length} video ideas
              </span>
              {savedIdeaIds.length > 0 && (
                <span className="inline-flex items-center gap-1 bg-purple-50 text-[#604BFF] border border-purple-200 px-2 py-0.5 rounded-full font-bold text-[11px]">
                  <BookmarkCheck className="w-3 h-3" />
                  {savedIdeaIds.length} Saved
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[11.5px]">
              <span>Sorted by:</span>
              <span className="font-bold text-[#101B3D]">
                {SORT_OPTIONS.find(o => o.id === sortBy)?.label}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SECTION 4: Top Content Opportunities Cards                */}
        {/* ========================================================= */}
        <div>
          <div className="mb-4">
            <h2 className="text-[20px] font-extrabold text-[#101B3D] tracking-tight">
              Recommended Content Opportunities
            </h2>
            <p className="text-[13px] text-[#536987] mt-0.5 font-normal">
              Video ideas based on audience interests, available YouTube data, and potential content demand.
            </p>
          </div>

          {/* Grid of Opportunity Cards or Empty State */}
          {filteredOpportunities.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredOpportunities.map((item: ContentOpportunityItem) => {
                const isSaved = savedIdeaIds.includes(item.id);
                
                // Score color styling
                let scoreBg = 'bg-blue-50 text-[#2463FF] border-blue-200';
                let progressColor = '#2463FF';
                if (item.opportunityScore >= 90) {
                  scoreBg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  progressColor = '#10B981';
                } else if (item.opportunityScore >= 85) {
                  scoreBg = 'bg-purple-50 text-[#604BFF] border-purple-200';
                  progressColor = '#604BFF';
                }

                // Competition badge styling
                let compBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                if (item.competition === 'High') {
                  compBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                } else if (item.competition === 'Low') {
                  compBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                }

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#E4EAF3] hover:border-slate-300 rounded-[16px] p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Row: Category Badge + Score Badge */}
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold bg-slate-100 text-[#101B3D] border border-slate-200/60">
                          <Layers className="w-3 h-3 text-[#2463FF]" />
                          {item.category}
                        </span>

                        <div className={`px-2.5 py-1 rounded-xl border text-[12px] font-extrabold flex items-center gap-1 ${scoreBg}`}>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{item.opportunityScore}/100</span>
                        </div>
                      </div>

                      {/* Video Title */}
                      <h3 
                        onClick={() => setActiveDetailsModal(item)}
                        className="text-[17px] font-bold text-[#101B3D] leading-snug hover:text-[#2463FF] cursor-pointer transition-colors"
                      >
                        {item.title}
                      </h3>

                      {/* Short Explanation */}
                      <p className="text-[13px] text-[#536987] mt-1.5 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Opportunity Score Progress Bar */}
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between text-[12px] mb-1.5">
                          <span className="font-semibold text-[#536987]">
                            Opportunity Score
                          </span>
                          <span className="font-extrabold text-[#101B3D]">
                            {item.opportunityScore}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="h-2 rounded-full transition-all duration-500"
                            style={{
                              width: `${item.opportunityScore}%`,
                              backgroundColor: progressColor
                            }}
                          />
                        </div>
                      </div>

                      {/* Key Indicators Row: Audience Interest & Competition */}
                      <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#2463FF] border border-blue-200/60 font-semibold">
                          <Flame className="w-3.5 h-3.5 text-orange-500" />
                          Audience Interest: <strong className="font-extrabold">{item.audienceInterest}</strong>
                        </span>

                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold ${compBadge}`}>
                          <BarChart3 className="w-3.5 h-3.5" />
                          Competition: <strong className="font-extrabold">{item.competition}</strong>
                        </span>
                      </div>

                      {/* Reason for Recommendation Box */}
                      <div className="mt-3.5 bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl p-3 flex items-start gap-2.5">
                        <Info className="w-4 h-4 text-[#2463FF] flex-shrink-0 mt-0.5" />
                        <p className="text-[12px] text-[#536987] leading-relaxed">
                          <strong className="text-[#101B3D] font-bold">Why recommended: </strong>
                          {item.reason}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveDetailsModal(item)}
                        className="flex-1 py-2 px-3 bg-white hover:bg-slate-50 border border-[#E4EAF3] hover:border-slate-300 rounded-xl text-[12.5px] font-semibold text-[#101B3D] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleSave(item)}
                        className={`flex-1 py-2 px-3 rounded-xl text-[12.5px] font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs ${
                          isSaved
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-[#2463FF] text-white hover:bg-blue-600'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="w-3.5 h-3.5" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-3.5 h-3.5" />
                            <span>Save Idea</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* SECTION: Empty State */
            <div className="bg-[#F8FAFC] border border-dashed border-slate-300 rounded-2xl p-10 text-center flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 text-[#2463FF] flex items-center justify-center mb-3.5">
                <Lightbulb className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-[#101B3D]">
                No Content Opportunities Found
              </h3>
              <p className="text-[13px] text-[#536987] max-w-md mt-1 mb-5">
                No video ideas match your current search and filter criteria. You can explore more topics, reset your filters, or request new opportunities.
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 bg-white border border-[#E4EAF3] hover:bg-slate-50 rounded-xl text-[13px] font-semibold text-[#101B3D] shadow-xs cursor-pointer"
                >
                  Reset All Filters
                </button>
                <button
                  type="button"
                  onClick={handleFindOpportunities}
                  className="px-4 py-2 bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl text-[13px] font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Find Opportunities</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* SECTION 5: How Opportunity Scores Work                    */}
        {/* ========================================================= */}
        <div className="bg-white border border-[#E4EAF3] rounded-2xl p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#2463FF] flex items-center justify-center">
                  <Info className="w-4 h-4" />
                </div>
                <h3 className="text-[17px] font-bold text-[#101B3D]">
                  How Opportunity Scores Work
                </h3>
              </div>
              <p className="text-[13px] text-[#536987] mt-1 max-w-3xl leading-relaxed">
                The opportunity score is designed to combine multiple key signals from audience interest and available YouTube topic information to help you prioritize your production time:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E4EAF3]">
              <div className="flex items-center gap-2 mb-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                <h4 className="text-[13px] font-bold text-[#101B3D]">Audience Interest</h4>
              </div>
              <p className="text-[12px] text-[#536987] leading-relaxed">
                Viewer demand patterns, click-through trends, and interest across beginner coding niches.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E4EAF3]">
              <div className="flex items-center gap-2 mb-1.5">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <h4 className="text-[13px] font-bold text-[#101B3D]">Viewer Requests</h4>
              </div>
              <p className="text-[12px] text-[#536987] leading-relaxed">
                Repeated questions and topic requests surfaced from YouTube comments and community posts.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E4EAF3]">
              <div className="flex items-center gap-2 mb-1.5">
                <Compass className="w-4 h-4 text-[#2463FF]" />
                <h4 className="text-[13px] font-bold text-[#101B3D]">Topic Relevance</h4>
              </div>
              <p className="text-[12px] text-[#536987] leading-relaxed">
                Alignment with your channel's primary niche and learning path progression for viewers.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E4EAF3]">
              <div className="flex items-center gap-2 mb-1.5">
                <BarChart3 className="w-4 h-4 text-purple-600" />
                <h4 className="text-[13px] font-bold text-[#101B3D]">Competition Balance</h4>
              </div>
              <p className="text-[12px] text-[#536987] leading-relaxed">
                Assessment of existing YouTube saturation versus unfilled demand from fresh search queries.
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-[11.5px] text-[#536987]">
            <HelpCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span>
              <strong>Note:</strong> The displayed scores are sample values for prototype evaluation and can be replaced with real-time scoring when connected to live YouTube Analytics.
            </span>
          </div>
        </div>

      </div>

      {/* ========================================================= */}
      {/* SECTION 6: View Details Modal                             */}
      {/* ========================================================= */}
      {activeDetailsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-[#101B3D] border border-slate-200">
                    {activeDetailsModal.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#2463FF] border border-blue-200">
                    Score: {activeDetailsModal.opportunityScore}/100
                  </span>
                </div>
                <h3 className="text-[20px] font-extrabold text-[#101B3D] leading-tight">
                  {activeDetailsModal.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDetailsModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="py-5 space-y-5 max-h-[70vh] overflow-y-auto pr-1">
              
              {/* Description & Overview */}
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987] mb-1">
                  Description
                </h4>
                <p className="text-[14px] text-[#101B3D] leading-relaxed">
                  {activeDetailsModal.description}
                </p>
              </div>

              {/* Key Opportunity Metrics Pill Group */}
              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E4EAF3]">
                <div>
                  <span className="text-[11px] text-[#536987] block">Opportunity Score</span>
                  <span className="text-[16px] font-extrabold text-[#2463FF]">
                    {activeDetailsModal.opportunityScore} / 100
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#536987] block">Audience Interest</span>
                  <span className="text-[16px] font-extrabold text-[#101B3D]">
                    {activeDetailsModal.audienceInterest}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#536987] block">Competition</span>
                  <span className="text-[16px] font-extrabold text-[#101B3D]">
                    {activeDetailsModal.competition}
                  </span>
                </div>
              </div>

              {/* Why Suggested */}
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987] mb-1.5">
                  Why This Idea Was Suggested
                </h4>
                <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-xl text-[13px] text-[#101B3D] leading-relaxed flex items-start gap-2">
                  <Info className="w-4 h-4 text-[#2463FF] flex-shrink-0 mt-0.5" />
                  <span>{activeDetailsModal.reason}</span>
                </div>
              </div>

              {/* Suggested Video Outline */}
              <div>
                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987] mb-2">
                  Suggested Video Outline
                </h4>
                <ol className="space-y-2">
                  {activeDetailsModal.outline.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[13px] text-[#101B3D]">
                      <span className="w-5 h-5 rounded-md bg-slate-100 text-[#536987] font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Suggested Opening Hook */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987]">
                    Suggested Opening Hook
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleCopyText(activeDetailsModal.openingHook, 'hook')}
                    className="text-[11px] font-bold text-[#2463FF] hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'hook' ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Hook</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="p-3 bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl text-[13px] text-[#101B3D] italic">
                  "{activeDetailsModal.openingHook}"
                </div>
              </div>

              {/* Suggested Call to Action */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#536987]">
                    Suggested Call to Action (CTA)
                  </h4>
                  <button
                    type="button"
                    onClick={() => handleCopyText(activeDetailsModal.callToAction, 'cta')}
                    className="text-[11px] font-bold text-[#2463FF] hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'cta' ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy CTA</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="p-3 bg-[#F8FAFC] border border-[#E4EAF3] rounded-xl text-[13px] text-[#101B3D]">
                  {activeDetailsModal.callToAction}
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleToggleSave(activeDetailsModal)}
                className={`px-4 py-2.5 rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  savedIdeaIds.includes(activeDetailsModal.id)
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 hover:bg-slate-200 text-[#101B3D]'
                }`}
              >
                {savedIdeaIds.includes(activeDetailsModal.id) ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 text-emerald-600" />
                    <span>Saved in Your Ideas</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4 text-[#536987]" />
                    <span>Save This Idea</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveDetailsModal(null)}
                className="px-5 py-2.5 bg-[#2463FF] hover:bg-blue-600 text-white rounded-xl text-[13px] font-semibold cursor-pointer shadow-xs"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
