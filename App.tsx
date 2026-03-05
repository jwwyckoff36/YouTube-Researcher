import React, { useState } from 'react';
import { ViewState, VideoData, SearchParams, AuthStep } from './types';
import InputView from './components/InputView';
import SelectionView from './components/SelectionView';
import SummaryView from './components/SummaryView';
import PermissionsView from './components/PermissionsView';
import VerificationView from './components/VerificationView';
import InstructionsModal from './components/InstructionsModal';
import { searchYouTubeVideos, generateVideoSummary, expandVideoSummary } from './services/geminiService';

const AUTOMATION_TITLE = "YouTube Researcher";

const App: React.FC = () => {
  // Auth State - Start with verification as requested
  const [authStep, setAuthStep] = useState<AuthStep>('verification');
  const [remainingDays, setRemainingDays] = useState<number>(0);
  
  // App State
  const [view, setView] = useState<ViewState>('input');
  const [isLoading, setIsLoading] = useState(false);
  const [searchTopic, setSearchTopic] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);

  // Data State
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);
  const [summary, setSummary] = useState<string>('');

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Auth Handlers - Swapped order
  const handleVerificationSuccess = () => {
    // After verification, go to passkey permissions
    setAuthStep('permissions');
  };

  const handlePermissionSuccess = (days: number) => {
    // After permissions, go to actual app
    setRemainingDays(days);
    setAuthStep('app');
  };

  const handleVerificationFailure = () => {
    // Reset and reload on complete failure
    setAuthStep('verification'); 
    window.location.reload(); 
  };

  // App Logic Handlers
  const handleSearch = async (params: SearchParams) => {
    setIsLoading(true);
    setSearchTopic(params.topic);
    try {
      const results = await searchYouTubeVideos(params.topic, params.count);
      setVideos(results);
      setView('selection');
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVideoSelect = async (video: VideoData) => {
    setIsLoading(true);
    setSelectedVideo(video);
    try {
      const summaryText = await generateVideoSummary(video);
      setSummary(summaryText);
      setView('summary');
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExpandSummary = async () => {
    if (!selectedVideo) return;
    setIsLoading(true);
    try {
      const expandedSummaryText = await expandVideoSummary(selectedVideo);
      setSummary(expandedSummaryText);
    } catch (error) {
      alert((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSelection = () => {
    setView('selection');
    setSelectedVideo(null);
    setSummary('');
  };

  const handleNewSearch = () => {
    setView('input');
    setVideos([]);
    setSelectedVideo(null);
    setSummary('');
    setSearchTopic('');
  };

  const isAppView = authStep === 'app';

  return (
    <div className={`min-h-screen font-sans selection:bg-[#FED766] selection:text-[#030380] transition-colors duration-200 
      ${isAppView ? 'bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100' : 'bg-[#EFF1F3] text-gray-900'}
    `}>
      
      {/* Top Navigation Bar - Only visible in App view */}
      {isAppView && (
        <nav className="bg-gray-50 dark:bg-gray-900 sticky top-0 z-50 pt-2 transition-colors duration-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="flex justify-between items-center h-20">
              
              {/* Center Block - Absolute Positioned */}
              <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center w-full max-w-[80%] pointer-events-none">
                  <div className="flex flex-col items-center">
                      <span className="text-[14px] sm:text-[16px] text-black dark:text-gray-300 font-normal leading-tight">The Simple AI Studio</span>
                      <h1 className="text-[22px] sm:text-[28px] text-[#030380] dark:text-white font-bold leading-tight mt-1 sm:mt-2">{AUTOMATION_TITLE}</h1>
                  </div>
              </div>
              
              {/* Left Side (Spacer) */}
              <div className="flex-shrink-0 w-10"></div>

              {/* Right Side - Buttons */}
              <div className="flex items-center space-x-2 ml-auto z-10">
                {/* Instructions Button (Icon) */}
                <button 
                  onClick={() => setIsInstructionsOpen(true)}
                  className="p-2 rounded-full text-[#030380] hover:bg-[#EFF1F3] dark:text-[#009FB7] dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#030380] transition-colors"
                  aria-label="Instructions"
                  title="Instructions"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </button>

                 {/* Dark Mode Toggle */}
                <button 
                  onClick={toggleDarkMode}
                  className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 focus:outline-none transition-colors"
                  aria-label="Toggle Dark Mode"
                >
                  {isDarkMode ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col">
        {authStep === 'verification' && (
          <div className="flex-grow flex flex-col justify-center">
            <VerificationView 
              onSuccess={handleVerificationSuccess} 
              onFailure={handleVerificationFailure}
              automationTitle={AUTOMATION_TITLE}
              remainingDays={remainingDays}
            />
          </div>
        )}

        {authStep === 'permissions' && (
          <div className="flex-grow flex flex-col justify-center">
             <PermissionsView 
              onSuccess={handlePermissionSuccess} 
              automationTitle={AUTOMATION_TITLE} 
            />
          </div>
        )}

        {authStep === 'app' && (
          <>
            {view === 'input' && (
              <InputView onSearch={handleSearch} isLoading={isLoading} />
            )}
            
            {view === 'selection' && (
              <SelectionView 
                videos={videos} 
                onSelect={handleVideoSelect} 
                isLoading={isLoading} 
                searchTopic={searchTopic}
              />
            )}
            
            {view === 'summary' && selectedVideo && (
              <SummaryView 
                video={selectedVideo} 
                summary={summary} 
                onBack={handleBackToSelection} 
                onReset={handleNewSearch} 
                onExpand={handleExpandSummary}
                isExpanding={isLoading}
              />
            )}
          </>
        )}
      </main>

      <InstructionsModal 
        isOpen={isInstructionsOpen} 
        onClose={() => setIsInstructionsOpen(false)} 
        automationTitle={AUTOMATION_TITLE}
        remainingDays={remainingDays}
      />
    </div>
  );
};

export default App;