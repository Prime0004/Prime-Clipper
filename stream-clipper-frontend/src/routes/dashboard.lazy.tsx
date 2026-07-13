import { createLazyFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useClips, useClipStatus, useUserStats } from '../hooks/useClips';
import { Button } from '../components/ui/Button';
import { ClipPlayer } from '../components/ui/ClipPlayer';
import { Sidebar } from '../components/dashboard/Sidebar';
import { StatusPipeline } from '../components/dashboard/StatusPipeline';
import { SkeletonCard } from '../components/dashboard/SkeletonCard';
import { Link as LinkIcon, Sparkles, Loader2, PlaySquare, Video, Menu } from 'lucide-react';

export const Route = createLazyFileRoute('/dashboard')({
  component: DashboardPage,
});

function DashboardPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { generateClips, isGenerating } = useClips();
  const navigate = useNavigate();
  
  const [url, setUrl] = useState('');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Poll status of active project
  const { data: projectStatus } = useClipStatus(activeProjectId);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate({ to: '/login' });
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate({ to: '/login' });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    
    try {
      const data = await generateClips(url);
      setActiveProjectId(data.projectId);
    } catch (error) {
      // Error handled by hook
    }
  };

  if (!isAuthenticated) return null;

  const isProcessing = projectStatus && ['PENDING', 'DOWNLOADING', 'EXTRACTING_FRAMES', 'AI_ANALYZING', 'EXPORTING_CLIPS'].includes(projectStatus.status);
  const isCompleted = projectStatus?.status === 'COMPLETED';

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex relative overflow-hidden">
      
      {/* Premium Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-900/10 blur-[120px] pointer-events-none" />

      {/* Sidebar */}
      <Sidebar 
        onLogout={handleLogout} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-64 relative z-10 overflow-y-auto h-screen">
        <div className="p-4 md:p-10 max-w-7xl mx-auto space-y-8">
          
          <header className="flex justify-between items-center gap-4 mb-8">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl md:text-4xl font-bold text-white tracking-tight">
                  Studio Dashboard
                </h1>
                <p className="text-gray-400 mt-1 md:mt-2 text-xs md:text-base hidden sm:block">
                  Paste a stream URL and let our AI extract the most viral moments.
                </p>
              </div>
            </div>
            
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex bg-white/5 backdrop-blur-xl border border-white/10 px-3 md:px-4 py-2 rounded-full text-sm text-gray-300 items-center gap-2 md:gap-3 shadow-xl hover:bg-white/10 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="font-medium hidden sm:inline-block">{user?.name || 'Creator'}</span>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#111]/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-3">
                    <p className="text-xs text-gray-500 font-medium mb-1">Signed in as</p>
                    <p className="text-sm text-gray-200 truncate">{user?.email}</p>
                  </div>
                </div>
              )}
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Input & Pipeline */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* URL Input Card */}
              <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl transition-all duration-300 hover:border-white/20 hover:bg-white/[0.07]">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-400" />
                  New AI Project
                </h2>
                <form onSubmit={handleGenerate} className="space-y-4">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <LinkIcon className="h-4 w-4 text-gray-500 group-focus-within:text-cyan-400 transition-colors" />
                    </div>
                    <input 
                      type="url" 
                      placeholder="https://youtube.com/watch?v=..." 
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/50 transition-all placeholder:text-gray-600 text-white"
                      required
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={isGenerating || isProcessing}
                    className="w-full h-12 text-sm rounded-xl font-medium shadow-lg shadow-purple-500/20 bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 border-0 transition-all"
                  >
                    {isGenerating || isProcessing ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Processing AI...
                      </span>
                    ) : (
                      'Extract Viral Clips'
                    )}
                  </Button>
                </form>
              </section>

              {/* Status Tracker */}
              {activeProjectId && projectStatus && (
                <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl">
                  <StatusPipeline status={projectStatus.status} />
                </section>
              )}
            </div>

            {/* Right Column: Clips Gallery */}
            <div className="lg:col-span-8">
              <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl min-h-[500px]">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                    <PlaySquare className="w-5 h-5 text-cyan-400" />
                    Viral Clips Gallery
                  </h2>
                  {isCompleted && projectStatus?.clips && (
                    <span className="text-xs font-medium px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full border border-purple-500/30">
                      {projectStatus.clips.length} Clips Extracted
                    </span>
                  )}
                </div>
                
                {/* Empty State */}
                {!activeProjectId && !isCompleted && (
                  <div className="flex flex-col items-center justify-center h-72 text-gray-500 animate-in fade-in zoom-in duration-700">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/5">
                      <Video className="w-8 h-8 text-gray-600" />
                    </div>
                    <p className="text-gray-400 font-medium">Ready to create magic?</p>
                    <p className="text-sm text-gray-600 mt-1">Submit a URL to see your clips here.</p>
                  </div>
                )}

                {/* Skeletons */}
                {isProcessing && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 animate-in fade-in duration-500">
                    {[1, 2, 3].map(i => (
                      <SkeletonCard key={i} />
                    ))}
                  </div>
                )}

                {/* Video Results */}
                {isCompleted && projectStatus?.clips && projectStatus.clips.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-700 fade-in">
                    {projectStatus.clips.map((clipPath: string, index: number) => {
                      const filename = clipPath.split('/').pop() || `clip_${index}.mp4`;
                      const videoUrl = clipPath.startsWith('http') ? clipPath : `http://localhost:8000/api/static/clips/${filename}`;
                      return (
                        <ClipPlayer 
                          key={index} 
                          src={videoUrl} 
                          filename={filename} 
                        />
                      );
                    })}
                  </div>
                )}

                {/* Zero Results State */}
                {isCompleted && (!projectStatus.clips || projectStatus.clips.length === 0) && (
                  <div className="flex flex-col items-center justify-center h-64 text-orange-400 bg-orange-500/10 rounded-xl border border-orange-500/20">
                    <Sparkles className="w-8 h-8 mb-2" />
                    <p>AI did not find any highly viral moments in this stream.</p>
                  </div>
                )}
              </section>
            </div>

          </div>
          
          {/* Recent History Section */}
          <RecentHistorySection />
        </div>
      </main>
    </div>
  );
}

function RecentHistorySection() {
  const { data: stats, isLoading } = useUserStats();

  if (isLoading || !stats) return null;
  if (!stats.recentClips || stats.recentClips.length === 0) return null;

  return (
    <section id="recent-clips" className="mt-12 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Video className="w-5 h-5 text-purple-400" />
            Recent Clips
          </h2>
          <p className="text-sm text-gray-400 mt-1">Your previously extracted viral moments</p>
        </div>
        <div className="flex items-center gap-4 text-sm font-medium">
          <div className="px-4 py-2 bg-black/40 rounded-xl border border-white/10 text-gray-300 shadow-inner">
            <span className="text-cyan-400 font-bold mr-1">{stats.streamsProcessed}</span> Streams
          </div>
          <div className="px-4 py-2 bg-black/40 rounded-xl border border-white/10 text-gray-300 shadow-inner">
            <span className="text-purple-400 font-bold mr-1">{stats.clipsGenerated}</span> Clips
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {stats.recentClips.map((clip: any, index: number) => {
          const filename = clip.url.split('/').pop() || `clip_${index}.mp4`;
          // Clean up the backend title if it contains http
          let displayTitle = clip.title || `Viral Clip ${index + 1}`;
          if (displayTitle.includes('http')) {
            displayTitle = `Extracted Clip ${index + 1}`;
          }
          
          const date = new Date(clip.createdAt).toLocaleDateString('en-US', { 
            month: 'short', day: 'numeric', year: 'numeric' 
          });

          return (
            <div key={index} className="group relative bg-black/20 rounded-2xl border border-white/10 overflow-hidden transition-all hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10">
              <ClipPlayer 
                src={clip.url} 
                filename={filename} 
              />
              <div className="p-4 bg-gradient-to-t from-black/80 to-transparent absolute bottom-0 left-0 right-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-sm font-bold text-white truncate">{displayTitle}</p>
                <p className="text-xs text-cyan-400 font-medium">{date}</p>
              </div>
              <div className="p-3 bg-black/40 border-t border-white/5 flex justify-between items-center">
                <div className="overflow-hidden">
                  <p className="text-sm font-medium text-gray-200 truncate">{displayTitle}</p>
                  <p className="text-xs text-gray-500">{date}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
