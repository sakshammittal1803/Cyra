import CycleScale from '../components/CycleScale';
import CalendarWidget from '../components/CalendarWidget';
import VideoCarousel from '../components/VideoCarousel';

const HomeSimple = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-teal-50 to-purple-50 p-6">
      {/* Main Grid Layout */}
      <div className="max-w-7xl mx-auto">
        {/* Top Section - Scale and Calendar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Left: Cycle Scale */}
          <div className="lg:col-span-1">
            <CycleScale />
          </div>

          {/* Right: Calendar Widget */}
          <div className="lg:col-span-2 lg:col-start-2">
            <div className="max-w-md ml-auto">
              <CalendarWidget />
            </div>
          </div>
        </div>

        {/* Bottom Section - Video Carousel */}
        <div className="mt-8">
          <VideoCarousel />
        </div>
      </div>
    </div>
  );
};

export default HomeSimple;
