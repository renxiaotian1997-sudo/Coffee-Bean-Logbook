
import React, { useState, useEffect, useRef } from 'react';
import { AppStep, BeanData, CoffeeLog, Language } from './types';
import { BeanMetadataForm } from './components/BeanMetadataForm';
import { FlavorWheel } from './components/FlavorWheel';
import { LogList } from './components/LogList';
import { StarRating } from './components/StarRating';
import { getFlavorSuggestions } from './services/geminiService';
import { t } from './translations';
import { KNOWLEDGE_BASE, translateItem, translateRoast, translateFlavor } from './constants';

const EMPTY_BEAN: BeanData = { origin: '', process: '', roast: 'Medium', name: '' };

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LIST);
  const [language, setLanguage] = useState<Language>('en');
  const [beanData, setBeanData] = useState<BeanData>(EMPTY_BEAN);
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>([]);
  const [rating, setRating] = useState<number>(0);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Language persistence to handle translation triggers
  const prevLangRef = useRef<Language>(language);

  const [logs, setLogs] = useState<CoffeeLog[]>(() => {
    const saved = localStorage.getItem('coffee_logs');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('coffee_logs', JSON.stringify(logs));
  }, [logs]);

  // Translation Effect: When language changes, translate existing log data
  useEffect(() => {
    if (prevLangRef.current !== language) {
        const oldLang = prevLangRef.current;
        const newLogs = logs.map(log => {
            return {
                ...log,
                beanData: {
                    ...log.beanData,
                    origin: translateItem(log.beanData.origin, oldLang, language, 'origin'),
                    process: translateItem(log.beanData.process, oldLang, language, 'process'),
                    roast: translateRoast(log.beanData.roast, oldLang, language)
                },
                flavors: log.flavors.map(f => translateFlavor(f, oldLang, language))
            };
        });
        setLogs(newLogs);
        prevLangRef.current = language;
    }
  }, [language, logs]);
  
  const translations = t(language);

  const handleStartNew = () => {
    setEditingLogId(null);
    setBeanData(EMPTY_BEAN);
    setSelectedFlavors([]);
    setSuggestions([]);
    setRating(0);
    setStep(AppStep.METADATA);
  };

  const handleEditLog = (log: CoffeeLog) => {
      setEditingLogId(log.id);
      setBeanData(log.beanData);
      setSelectedFlavors(log.flavors);
      setRating(log.rating || 0);
      setStep(AppStep.METADATA); 
  };

  const handleUpdateLogName = (id: string, name: string) => {
      setLogs(prev => prev.map(log => log.id === id ? { ...log, beanData: { ...log.beanData, name } } : log));
  };

  const handleMetadataSubmit = async (data: BeanData) => {
    setBeanData(data);
    setStep(AppStep.FLAVORS);
    
    if (!editingLogId || data.origin !== beanData.origin || suggestions.length === 0) {
        setLoadingSuggestions(true);
        const predicted = await getFlavorSuggestions(data, language);
        setSuggestions(predicted);
        setLoadingSuggestions(false);
    }
  };

  const handleToggleFlavor = (flavor: string) => {
    setSelectedFlavors(prev => 
      prev.includes(flavor) 
        ? prev.filter(f => f !== flavor) 
        : [...prev, flavor]
    );
  };

  const handleFlavorSubmit = () => {
      setStep(AppStep.RATING);
  };

  const handleSaveLog = () => {
    const finalName = beanData.name?.trim() || `${beanData.origin} ${beanData.process}`;
    const finalBeanData = { ...beanData, name: finalName };

    let newLogs = [...logs];

    if (editingLogId) {
        newLogs = logs.map(log => 
            log.id === editingLogId 
            ? { ...log, beanData: finalBeanData, flavors: selectedFlavors, date: new Date().toISOString(), rating } 
            : log
        );
    } else {
        const newLog: CoffeeLog = {
            id: Date.now().toString(),
            date: new Date().toISOString(),
            beanData: finalBeanData,
            flavors: selectedFlavors,
            rating
        };
        newLogs = [newLog, ...logs];
    }
    
    setLogs(newLogs);
    setShowSuccess(true);
    
    setTimeout(() => {
        setShowSuccess(false);
        setStep(AppStep.LIST);
    }, 2000);
  };

  // Knowledge Section Helpers
  const getRelevantKnowledge = () => {
    const origins = new Set(logs.map(l => l.beanData.origin));
    const processes = new Set(logs.map(l => l.beanData.process));
    const kb = KNOWLEDGE_BASE[language];
    
    return {
        origins: Object.entries(kb.origins).filter(([k]) => origins.has(k)),
        processes: Object.entries(kb.processes).filter(([k]) => processes.has(k))
    };
  };
  
  const knowledge = getRelevantKnowledge();

  return (
    <div className="min-h-screen bg-coffee-50 flex flex-col font-sans text-coffee-900 overflow-hidden relative">
      
      {/* Success Animation Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-coffee-900/90 backdrop-blur-sm text-white animate-fade-in text-center p-4">
             <div className="scale-150 mb-4 animate-bounce text-6xl drop-shadow-lg">🎉</div>
             <h2 className="text-4xl font-black mb-4 animate-pop-in">{translations.congrats}</h2>
             <p className="opacity-90 text-xl font-medium">{typeof translations.savedMessage === 'function' ? translations.savedMessage(logs.length) : translations.savedMessage}</p>
        </div>
      )}

      {/* Header */}
      <header 
        className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-coffee-100 transition-all duration-500 ease-in-out" 
        style={{ transform: step === AppStep.METADATA ? 'translateY(-100%)' : 'translateY(0)' }}
      >
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="group font-black text-2xl tracking-tight text-coffee-800 flex items-center gap-2 cursor-pointer hover:opacity-80 transition" onClick={() => setStep(AppStep.LIST)}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-coffee-600 to-coffee-900 border-2 border-crema shadow-md group-hover:rotate-12 transition-transform"></div>
            {translations.appTitle}
          </div>
          
          <div className="flex items-center gap-4">
            <button 
               onClick={() => setLanguage(prev => prev === 'en' ? 'zh' : 'en')}
               className="text-sm font-bold px-3 py-1.5 bg-coffee-100 rounded-lg hover:bg-coffee-200 transition text-coffee-700"
            >
               {language === 'en' ? '🇺🇸 EN' : '🇨🇳 中'}
            </button>
            
            {step !== AppStep.LIST && (
               <button onClick={() => setStep(AppStep.LIST)} className="text-sm font-bold text-coffee-500 hover:text-coffee-800 transition">
                 {translations.close}
               </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center w-full overflow-y-auto scroll-smooth">
        
        {/* Step 1: List View (Homepage) */}
        {step === AppStep.LIST && (
          <div className="w-full max-w-2xl mx-auto pb-20 animate-fade-in">
             {/* Upper Area: Orders */}
             <LogList 
                logs={logs} 
                onNewLog={handleStartNew} 
                onEditLog={handleEditLog}
                onUpdateLogName={handleUpdateLogName}
                language={language} 
             />
             
             {/* Lower Area: Knowledge (Only show if there are logs) */}
             {logs.length > 0 && (knowledge.origins.length > 0 || knowledge.processes.length > 0) && (
                 <div className="p-6 mt-8 border-t border-coffee-200/50 mx-6">
                    <div className="flex items-center gap-2 mb-6">
                        <h2 className="text-2xl font-black text-coffee-900 tracking-tight">{translations.coffeeKnowledge}</h2>
                        <span className="text-[10px] font-bold bg-crema text-white px-2 py-1 rounded-full uppercase tracking-widest shadow-sm">{translations.learnMore}</span>
                    </div>
                    
                    <div className="space-y-8">
                        {knowledge.origins.length > 0 && (
                            <div>
                                <h3 className="text-lg font-bold text-coffee-700 mb-3 flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-md bg-orange-100 text-orange-600 flex items-center justify-center text-xs">🌍</span>
                                    {translations.origin}
                                </h3>
                                <div className="grid gap-4">
                                    {knowledge.origins.map(([name, desc]) => (
                                        <div key={name} className="bg-white p-5 rounded-2xl shadow-sm border border-coffee-100 hover:shadow-md transition-shadow">
                                            <div className="font-bold text-coffee-800 text-lg">{name}</div>
                                            <div className="text-sm text-coffee-600 mt-1 leading-relaxed">{desc}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {knowledge.processes.length > 0 && (
                            <div>
                                <h3 className="text-lg font-bold text-coffee-700 mb-3 flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-md bg-yellow-100 text-yellow-600 flex items-center justify-center text-xs">⚙️</span>
                                    {translations.process}
                                </h3>
                                <div className="grid gap-4">
                                    {knowledge.processes.map(([name, desc]) => (
                                        <div key={name} className="bg-white p-5 rounded-2xl shadow-sm border border-coffee-100 hover:shadow-md transition-shadow">
                                            <div className="font-bold text-coffee-800 text-lg">{name}</div>
                                            <div className="text-sm text-coffee-600 mt-1 leading-relaxed">{desc}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                 </div>
             )}
          </div>
        )}

        {/* Step 2: Bean Metadata */}
        {step === AppStep.METADATA && (
          <div className="w-full flex flex-col items-center justify-center min-h-[80vh]">
            <BeanMetadataForm 
              initialData={beanData} 
              onNext={handleMetadataSubmit} 
              onCancel={() => setStep(AppStep.LIST)}
              language={language}
            />
          </div>
        )}

        {/* Step 3: Flavor Selection */}
        {step === AppStep.FLAVORS && (
          <div className="w-full max-w-4xl mx-auto animate-slide-up pb-24 p-6 pt-8">
             <div className="flex items-center justify-between mb-6">
                <button onClick={() => setStep(AppStep.METADATA)} className="p-2 rounded-full hover:bg-coffee-100 text-coffee-600 flex items-center gap-1 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg>
                    <span className="font-bold text-sm">{translations.back}</span>
                </button>
             </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-coffee-800 mb-2 tracking-tight">{translations.whatTaste}</h2>
              <div className="inline-flex items-center gap-2 bg-coffee-100 px-3 py-1 rounded-full text-coffee-600 text-sm font-medium">
                <span>{beanData.origin}</span>
                <span className="w-1 h-1 rounded-full bg-coffee-400"></span>
                <span>{beanData.process}</span>
                <span className="w-1 h-1 rounded-full bg-coffee-400"></span>
                <span>{beanData.roast}</span>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="flex-1 w-full relative">
                {loadingSuggestions && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-sm rounded-full animate-pulse">
                        <div className="bg-coffee-800 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span className="font-bold text-sm">{translations.aligning}</span>
                        </div>
                    </div>
                )}
                <FlavorWheel 
                  selectedFlavors={selectedFlavors} 
                  onSelectFlavor={handleToggleFlavor} 
                  language={language}
                />
              </div>

              <div className="w-full lg:w-80 space-y-6 pb-20">
                {/* Suggestions Card */}
                <div className="bg-white p-6 rounded-[2rem] shadow-lg shadow-coffee-200/10 border border-coffee-100/50">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-crema/10 text-crema flex items-center justify-center">
                         <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z"></path></svg>
                    </div>
                    <h3 className="font-bold text-coffee-800">{translations.aiSuggestions}</h3>
                  </div>
                  
                  {loadingSuggestions ? (
                    <div className="flex gap-2 animate-pulse flex-wrap">
                      <div className="h-8 w-20 bg-coffee-100 rounded-full"></div>
                      <div className="h-8 w-24 bg-coffee-100 rounded-full"></div>
                      <div className="h-8 w-16 bg-coffee-100 rounded-full"></div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((s, i) => (
                        <button 
                          key={s}
                          onClick={() => handleToggleFlavor(s)}
                          className={`px-4 py-2 text-sm rounded-xl transition-all duration-200 font-medium border ${
                            selectedFlavors.includes(s)
                              ? 'bg-crema text-white border-crema shadow-lg shadow-crema/30 scale-105'
                              : 'bg-coffee-50 text-coffee-700 border-coffee-100 hover:border-crema hover:bg-white'
                          }`}
                          style={{ animationDelay: `${i * 0.1}s` }}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Your Palate Card */}
                <div className="bg-white p-6 rounded-[2rem] shadow-lg shadow-coffee-200/10 border border-coffee-100/50 min-h-[150px]">
                  <h3 className="font-bold text-coffee-800 mb-4 flex items-center justify-between">
                      <span>{translations.yourPalate}</span>
                      <span className="text-xs bg-coffee-100 text-coffee-600 px-2 py-1 rounded-full">{selectedFlavors.length}</span>
                  </h3>
                  
                  {selectedFlavors.length === 0 ? (
                     <div className="border-2 border-dashed border-coffee-100 rounded-xl p-6 text-center">
                        <p className="text-sm text-coffee-400 font-medium">{translations.tapToAdd}</p>
                     </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedFlavors.map(f => (
                        <span key={f} className="flex items-center gap-1 px-3 py-1.5 bg-coffee-800 text-white text-sm font-bold rounded-xl shadow-sm animate-pop-in">
                          {f}
                          <button onClick={() => handleToggleFlavor(f)} className="ml-1 p-0.5 hover:text-red-200 rounded-full hover:bg-white/10 transition">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#fdf8f6] via-[#fdf8f6] to-transparent pointer-events-none flex justify-center z-30">
                 <button 
                  onClick={handleFlavorSubmit}
                  disabled={selectedFlavors.length === 0}
                  className="pointer-events-auto w-full max-w-md py-4 bg-coffee-800 text-white rounded-2xl font-bold shadow-xl shadow-coffee-800/20 hover:bg-coffee-900 hover:scale-[1.02] hover:shadow-coffee-800/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 flex items-center justify-center gap-2"
                >
                  <span>{translations.continueWith}</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
                </button>
            </div>
          </div>
        )}

        {/* Step 4: Rating */}
        {step === AppStep.RATING && (
             <div className="w-full flex flex-col items-center justify-center min-h-[80vh] p-6 animate-slide-up text-center">
                 <button onClick={() => setStep(AppStep.FLAVORS)} className="absolute top-20 left-6 p-2 rounded-full hover:bg-coffee-100 text-coffee-600 flex items-center gap-1 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg>
                    <span className="font-bold text-sm">{translations.back}</span>
                </button>

                 <h2 className="text-4xl font-black text-coffee-900 mb-4 tracking-tight">{translations.rateCoffee}</h2>
                 <p className="text-coffee-500 mb-12 text-lg">{beanData.name}</p>
                 
                 <div className="bg-white p-12 rounded-[3rem] shadow-2xl shadow-coffee-200/30 mb-12 border border-coffee-50">
                    <StarRating rating={rating} onRate={setRating} interactive size="lg" />
                    <div className="mt-6 text-3xl font-black text-coffee-800">{rating} / 5</div>
                 </div>

                 <button 
                  onClick={handleSaveLog}
                  className="w-full max-w-md py-4 bg-coffee-800 text-white rounded-2xl font-bold shadow-xl shadow-coffee-800/20 hover:bg-coffee-900 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                >
                  <span>{translations.saveEntry}</span>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path></svg>
                </button>
             </div>
        )}

      </main>
    </div>
  );
};

export default App;
