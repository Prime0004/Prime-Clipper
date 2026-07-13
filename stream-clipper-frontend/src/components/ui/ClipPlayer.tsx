import React, { useRef, useState } from 'react';
import { Play, Pause, Download, Volume2, VolumeX } from 'lucide-react';

interface ClipPlayerProps {
  src: string;
  filename: string;
}

export function ClipPlayer({ src, filename }: ClipPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const [isDownloadMenuOpen, setIsDownloadMenuOpen] = useState(false);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleDownload = (format: 'original' | 'vertical') => {
    let finalUrl = src;
    
    // Check if URL is from Cloudinary
    if (finalUrl.includes('res.cloudinary.com')) {
      if (format === 'vertical') {
        // Apply 9:16 crop + auto-subject tracking + force download attachment
        finalUrl = finalUrl.replace('/upload/', '/upload/c_fill,w_1080,h_1920,g_auto,fl_attachment/');
      } else {
        // Just force download attachment
        finalUrl = finalUrl.replace('/upload/', '/upload/fl_attachment/');
      }
    }

    // Trigger download
    const link = document.createElement('a');
    link.href = finalUrl;
    link.download = filename;
    // For external URLs, target=_blank is safer as fallback
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setIsDownloadMenuOpen(false);
  };

  return (
    <div className="relative group rounded-xl overflow-hidden glass-panel aspect-[9/16] bg-black max-w-sm mx-auto transition-transform duration-300 hover:scale-[1.02]">
      <video
        ref={videoRef}
        src={src}
        className="w-full h-full object-cover"
        loop
        playsInline
        onEnded={() => setIsPlaying(false)}
      />

      {/* Overlay Controls */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        
        <div className="flex items-center justify-between mb-2">
          <button 
            onClick={togglePlay}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors text-white"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-1" />}
          </button>

          <div className="flex space-x-2 relative">
            <button 
              onClick={toggleMute}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-colors text-white"
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setIsDownloadMenuOpen(!isDownloadMenuOpen)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-purple-500 hover:bg-purple-600 shadow-lg shadow-purple-500/30 transition-colors text-white"
                title="Download Options"
              >
                <Download size={18} />
              </button>

              {/* Download Menu */}
              {isDownloadMenuOpen && (
                <div className="absolute bottom-full right-0 mb-2 w-48 bg-black/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl py-1 z-50 animate-in fade-in slide-in-from-bottom-2">
                  <button 
                    onClick={() => handleDownload('vertical')}
                    className="w-full text-left px-4 py-3 hover:bg-white/10 text-sm font-medium text-white transition-colors border-b border-white/5"
                  >
                    📱 YouTube Shorts / Reels (9:16)
                  </button>
                  <button 
                    onClick={() => handleDownload('original')}
                    className="w-full text-left px-4 py-3 hover:bg-white/10 text-sm font-medium text-gray-300 transition-colors"
                  >
                    📺 Original Video (16:9)
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
