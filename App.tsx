import React, { useState, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { FiAlertCircle, FiLoader } from 'react-icons/fi';

import { Background } from './components/Background';
import { ResultCard } from './components/ResultCard';
import { HistoryPanel } from './components/HistoryPanel';
import { Navbar } from './components/Navbar';
import { FAQ } from './components/FAQ';
import { Hero } from './components/Hero';
import { PlatformSelector } from './components/PlatformSelector';
import { UrlInput } from './components/UrlInput';

import { getPlatformFromUrl, isValidUrl } from './utils/platformUtils';
import { saveToHistory, getHistory, clearHistory } from './services/localStorage';
import { fetchMediaData } from './services/api';
import { DownloadResult, PlatformType, HistoryItem } from './types';
import { useLanguage } from './contexts/LanguageContext';
import { getSeoData } from './utils/seoData';
import { SUPPORTED_PLATFORMS } from './utils/constants';

function App() {
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const seoData = useMemo(() => getSeoData(location.pathname), [location.pathname]);
  
  // State: Lazy initialize history to avoid effect on mount
  const [history, setHistory] = useState<HistoryItem[]>(() => getHistory());
  const [inputUrl, setInputUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DownloadResult | null>(null);

  // Derived state
  const currentPlatform = useMemo(() => 
    inputUrl ? getPlatformFromUrl(inputUrl) : 'generic', 
  [inputUrl]);

  const processInput = useCallback((val: string) => {
    setInputUrl(val);
    setError(null);
    setResult(null);
    
    // SEO Routing Check
    if (isValidUrl(val)) {
       const platformId = getPlatformFromUrl(val);
       const config = SUPPORTED_PLATFORMS.find(p => p.id === platformId);
       if (config?.route && config.route !== location.pathname) {
          navigate(config.route, { replace: true });
       }
    }
  }, [location.pathname, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidUrl(inputUrl)) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchMediaData(inputUrl);
      setResult(data);
      
      const newItem: HistoryItem = {
        id: data.id,
        url: inputUrl,
        title: data.title,
        platform: data.source as PlatformType,
        thumbnail: data.thumbnail,
        timestamp: Date.now()
      };
      
      saveToHistory(newItem);
      setHistory(getHistory()); // Sync local state
      setInputUrl('');
    } catch (err: any) {
      setError(err.message || t('status.error'));
    } finally {
      setLoading(false);
    }
  };

  const isLifted = loading || !!result;

  return (
    <div className="relative min-h-screen flex flex-col bg-studio-black">
      <Helmet>
        <title>{seoData.title}</title>
        <meta name="description" content={seoData.description} />
      </Helmet>

      <Background />
      <Navbar />

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pt-20">
        <motion.div 
          layout
          className={`w-full max-w-3xl flex flex-col items-center transition-all duration-700 ${isLifted ? 'pt-10' : 'pt-[15vh]'}`}
        >
          <Hero 
            customTitle={seoData.heroTitle} 
            customSubtitle={seoData.heroSubtitle} 
            customDesc={seoData.heroDesc}
          />
          
          <UrlInput 
            value={inputUrl}
            detectedPlatform={currentPlatform}
            isLoading={loading}
            isInvalid={false}
            onChange={processInput}
            onSubmit={handleSubmit}
            onClear={() => setInputUrl('')}
            onPaste={async () => processInput(await navigator.clipboard.readText())}
            onBlur={() => {}}
          />

          <PlatformSelector activePlatformId={currentPlatform} />
          
          <div className="h-10 mt-4 flex items-center justify-center min-h-[40px]">
            <AnimatePresence mode="wait">
              {error && (
                <motion.span 
                  initial={{opacity:0, y: -5}} 
                  animate={{opacity:1, y: 0}} 
                  exit={{opacity:0}} 
                  className="text-red-400 text-sm flex items-center gap-2 font-medium"
                >
                  <FiAlertCircle className="shrink-0"/>
                  {error}
                </motion.span>
              )}
              {loading && (
                <motion.span 
                  initial={{opacity:0, y: -5}} 
                  animate={{opacity:1, y: 0}} 
                  exit={{opacity:0}} 
                  className="text-electric text-sm flex items-center gap-2 font-medium"
                >
                  <FiLoader className="animate-spin shrink-0"/>
                  {t('status.analyzing')}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <FAQ />
        </motion.div>

        <div className="w-full max-w-4xl pb-20">
          <AnimatePresence mode="wait">
            {result && <ResultCard data={result} />}
          </AnimatePresence>
          <HistoryPanel 
            history={history} 
            onSelect={processInput} 
            onClear={() => { clearHistory(); setHistory([]); }} 
          />
        </div>
      </main>
    </div>
  );
}

export default App;