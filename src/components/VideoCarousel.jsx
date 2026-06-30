import { useState } from 'react';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';

const VideoCarousel = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const videos = [
    {
      id: 1,
      title: 'Morning Yoga for Energy',
      thumbnail: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=300&fit=crop',
      duration: '10:24',
    },
    {
      id: 2,
      title: 'Breathing Exercises',
      thumbnail: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&h=300&fit=crop',
      duration: '5:15',
    },
    {
      id: 3,
      title: 'Meditation for Calm',
      thumbnail: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=400&h=300&fit=crop',
      duration: '8:30',
    },
    {
      id: 4,
      title: 'Stretching Routine',
      thumbnail: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400&h=300&fit=crop',
      duration: '12:45',
    },
    {
      id: 5,
      title: 'Evening Wind Down',
      thumbnail: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400&h=300&fit=crop',
      duration: '7:20',
    },
  ];

  const scrollLeft = () => {
    document.getElementById('video-carousel').scrollBy({ left: -300, behavior: 'smooth' });
  };

  const scrollRight = () => {
    document.getElementById('video-carousel').scrollBy({ left: 300, behavior: 'smooth' });
  };

  return (
    <div className="bg-white/40 backdrop-blur-lg rounded-2xl shadow-xl p-6 border border-white/50">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-800">Today's Support</h3>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={scrollLeft}
            className="p-2 bg-white/60 hover:bg-white/80 rounded-lg transition-colors shadow-sm"
          >
            <ChevronLeft size={20} className="text-gray-700" />
          </button>
          <button
            onClick={scrollRight}
            className="p-2 bg-white/60 hover:bg-white/80 rounded-lg transition-colors shadow-sm"
          >
            <ChevronRight size={20} className="text-gray-700" />
          </button>
        </div>
      </div>

      {/* Carousel */}
      <div
        id="video-carousel"
        className="flex space-x-4 overflow-x-auto scrollbar-hide scroll-smooth pb-2"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {videos.map((video, index) => (
          <div
            key={video.id}
            className="flex-shrink-0 w-64 cursor-pointer group"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {/* Video Card */}
            <div className={`relative rounded-xl overflow-hidden shadow-lg transition-all duration-300 ${
              hoveredIndex === index ? 'scale-105 shadow-2xl' : ''
            }`}>
              {/* Thumbnail */}
              <div className="relative aspect-video bg-gradient-to-br from-teal-100 to-purple-100">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
                
                {/* Play Button Overlay */}
                <div className={`absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity duration-300 ${
                  hoveredIndex === index ? 'opacity-100' : 'opacity-0'
                }`}>
                  <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-xl">
                    <Play size={24} className="text-teal-600 ml-1" fill="currentColor" />
                  </div>
                </div>

                {/* Duration Badge */}
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {video.duration}
                </div>
              </div>
            </div>

            {/* Title */}
            <h4 className="mt-3 text-sm font-medium text-gray-800 line-clamp-2">
              {video.title}
            </h4>
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoCarousel;
