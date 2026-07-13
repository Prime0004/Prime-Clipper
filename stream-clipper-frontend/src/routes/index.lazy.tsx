import { createLazyFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useAuth } from '../hooks/useAuth';
import { useUserStats } from '../hooks/useClips';
import { Button } from '../components/ui/Button';
import { 
  ArrowRight, 
  Sparkles, 
  Scissors, 
  DownloadCloud, 
  PlaySquare,
  Activity
} from 'lucide-react';

export const Route = createLazyFileRoute('/')({
  component: Index,
});

function Index() {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: stats } = useUserStats(isAuthenticated);
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] relative overflow-x-hidden selection:bg-cyan-500/30 text-gray-100">
      
      {/* Background Gradients & Grid */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Creator<span className="text-cyan-400">Studio</span></span>
        </div>
        
        {isAuthenticated && (
          <button 
            onClick={() => {
              logout();
              navigate({ to: '/login' });
            }}
            className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
          >
            Log out
          </button>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pt-12 pb-24 relative z-10 flex flex-col items-center">
        
        {/* Hero Section */}
        <section className="text-center max-w-3xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-cyan-400 mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            Gemini AI Engine Live
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-r from-purple-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent tracking-tight leading-tight">
            Clip Streams at <br /> Lightning Speed
          </h1>
          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Turn your hours-long streams into highly engaging, viral shorts with zero effort. Powered by cutting-edge AI detection and lossless export.
          </p>
        </section>

        {/* User Card / Call to Action */}
        <section className="w-full max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-700 delay-150">
          {isAuthenticated ? (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-10 shadow-2xl overflow-hidden relative">
              {/* Card internal glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px]" />
              
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8 relative z-10">
                {/* Avatar Profile */}
                <div className="flex flex-col items-center md:items-start gap-4 flex-1">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 p-1 shadow-lg shadow-cyan-500/20">
                    <div className="w-full h-full bg-black/50 rounded-full flex items-center justify-center backdrop-blur-sm">
                      <span className="text-3xl font-bold text-white">
                        {user?.name?.[0]?.toUpperCase() || 'U'}
                      </span>
                    </div>
                  </div>
                  <div className="text-center md:text-left">
                    <h2 className="text-2xl font-bold text-white mb-1">Welcome back, {user?.name || 'Creator'}!</h2>
                    <p className="text-gray-400 text-sm">{user?.email}</p>
                  </div>
                </div>

                {/* Real Stats */}
                <div className="flex gap-4 md:gap-8 flex-1 justify-center md:justify-end">
                  <div className="text-center">
                    <p className="text-4xl font-extrabold text-white mb-1">{stats?.streamsProcessed || 0}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Streams Processed</p>
                  </div>
                  <div className="text-center">
                    <p className="text-4xl font-extrabold bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent mb-1">{stats?.clipsGenerated || 0}</p>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Viral Clips Generated</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-4 relative z-10">
                <Link to="/dashboard" className="flex-1">
                  <Button className="w-full h-14 text-base rounded-xl font-semibold shadow-lg shadow-purple-500/25 bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 border-0 transition-all group">
                    Go to Dashboard
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full h-14 text-base rounded-xl font-semibold border-white/20 hover:bg-white/5 transition-all">
                    Create New Project
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-6">
              <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                <Link to="/signup" className="w-full sm:w-auto">
                  <Button className="w-full sm:w-auto px-8 h-14 text-base rounded-xl font-semibold shadow-lg shadow-cyan-500/25 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 border-0 transition-all group">
                    Get Started for Free
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button variant="outline" className="w-full sm:w-auto px-8 h-14 text-base rounded-xl font-semibold border-white/20 hover:bg-white/5 transition-all">
                    Sign in to Account
                  </Button>
                </Link>
              </div>
              <p className="text-sm text-gray-500">No credit card required. Start clipping instantly.</p>
            </div>
          )}
        </section>

        {/* Feature Highlights */}
        <section className="w-full max-w-6xl mx-auto mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-12 duration-700 delay-300">
          
          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 hover:bg-white/[0.04] transition-colors">
            <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 border border-purple-500/20">
              <Sparkles className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">AI Finds Your Best Moments</h3>
            <p className="text-gray-400 leading-relaxed">
              Our smart AI watches your entire stream and automatically finds the most exciting highlights - clutch plays, funny reactions, and epic wins. No more manual scrubbing.
            </p>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 hover:bg-white/[0.04] transition-colors">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-2xl flex items-center justify-center mb-6 border border-cyan-500/20">
              <Scissors className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Studio-Quality Exports</h3>
            <p className="text-gray-400 leading-relaxed">
              Your clips come out looking crisp and professional. We preserve the original quality so your content looks amazing on TikTok, YouTube Shorts, and Instagram.
            </p>
          </div>

          <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8 hover:bg-white/[0.04] transition-colors">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20">
              <DownloadCloud className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Works While You Sleep</h3>
            <p className="text-gray-400 leading-relaxed">
              Paste your stream link and go grab coffee. We'll notify you when your clips are ready to download. No need to keep the tab open.
            </p>
          </div>

        </section>

        {/* Recent Activity */}
        {isAuthenticated && stats?.recentClips && stats.recentClips.length > 0 && (
          <section className="w-full max-w-6xl mx-auto mt-32 animate-in fade-in duration-700 delay-500">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-bold text-white">Recent Activity</h3>
              <Link to="/dashboard" className="text-sm text-cyan-400 font-medium cursor-pointer hover:underline">View All</Link>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {stats.recentClips.map((clip: any, idx: number) => (
                <div key={idx} className="group relative rounded-2xl overflow-hidden aspect-video bg-black/40 border border-white/10 cursor-pointer">
                  <video 
                    src={clip.url}
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-300"
                    muted
                    loop
                    playsInline
                    onMouseEnter={(e) => e.currentTarget.play()}
                    onMouseLeave={(e) => {
                      e.currentTarget.pause();
                      e.currentTarget.currentTime = 0;
                    }}
                  />
                  {/* Thumbnail overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 transition-all pointer-events-none group-hover:from-black/60">
                    <PlaySquare className="w-8 h-8 text-white/50 mb-2 group-hover:text-cyan-400 transition-colors" />
                    <p className="text-white font-medium truncate">{clip.title}</p>
                    <p className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                      <Activity className="w-3 h-3 text-emerald-400" />
                      Ready to Download
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}
