
import React, { useState, useEffect } from 'react';
import { BeanData, Language } from '../types';
import { getOriginHierarchy, getProcessHierarchy } from '../constants';
import { SelectionWheel } from './SelectionWheel';
import { RoastDial } from './RoastDial';
import { parseBeanDescription } from '../services/geminiService';
import { t } from '../translations';

interface BeanMetadataFormProps {
  initialData: BeanData;
  onNext: (data: BeanData) => void;
  onCancel: () => void;
  language: Language;
}

type WizardStep = 'input_method' | 'origin' | 'process' | 'roast' | 'review';

export const BeanMetadataForm: React.FC<BeanMetadataFormProps> = ({ initialData, onNext, onCancel, language }) => {
  const getInitialStep = (): WizardStep => {
      if (initialData.origin && initialData.process) return 'origin'; 
      return 'input_method';
  };

  const [formData, setFormData] = useState<BeanData>(initialData);
  const [step, setStep] = useState<WizardStep>(getInitialStep());
  const [rawInput, setRawInput] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const translations = t(language);
  
  const [canProceed, setCanProceed] = useState(false);

  useEffect(() => {
      let isValid = false;
      if (step === 'origin' && formData.origin) isValid = true;
      else if (step === 'process' && formData.process) isValid = true;
      else if (step === 'roast') isValid = true; 
      else if (step === 'review') isValid = true;
      else if (step === 'input_method') isValid = false; 

      setCanProceed(isValid);
  }, [step, formData]);

  const handleAutoDetect = async () => {
    if (!rawInput.trim()) return;
    setIsAnalyzing(true);
    const detected = await parseBeanDescription(rawInput, language);
    setIsAnalyzing(false);
    
    setFormData(prev => ({
        ...prev,
        name: rawInput,
        origin: detected.origin || prev.origin || (language === 'zh' ? "埃塞俄比亚" : "Ethiopia"),
        process: detected.process || prev.process || (language === 'zh' ? "水洗" : "Washed"),
        roast: detected.roast || prev.roast || (language === 'zh' ? "中烘" : "Medium")
    }));
    setStep('origin');
  };

  const handleSelection = (key: 'origin' | 'process', value: string) => {
      setFormData(prev => ({ ...prev, [key]: value }));
  };

  const nextStep = () => {
    if (step === 'origin') setStep('process');
    else if (step === 'process') setStep('roast');
    else if (step === 'roast') setStep('review');
    else if (step === 'review') onNext(formData);
  };

  // Explicitly go back to start (Intelligent Recognition)
  const goBackToStart = () => {
      setStep('input_method');
  };

  const renderStickyHeader = () => {
      if (step === 'input_method') return null;

      return (
        <div className="sticky top-0 left-0 right-0 z-50 flex flex-col bg-[#fdf8f6]/90 backdrop-blur-lg shadow-sm border-b border-coffee-100 transition-all duration-300">
            {/* Top Bar with Back Button */}
            <div className="flex justify-between items-center px-4 py-3">
                <button onClick={goBackToStart} className="p-2 rounded-full hover:bg-coffee-100 text-coffee-700 transition-colors flex items-center gap-1">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"></path></svg>
                    <span className="text-sm font-bold">{translations.back}</span>
                </button>
                <div className="font-bold tracking-widest uppercase text-[10px] text-coffee-400 bg-coffee-100 px-2 py-1 rounded-md">
                    {translations.step} {step === 'origin' ? 1 : step === 'process' ? 2 : 3} / 3
                </div>
                <div className="w-10"></div> 
            </div>

            {/* Selected Items / Tabs */}
            <div className="px-4 pb-4 flex flex-wrap gap-2 items-center justify-center transition-all">
                {/* Tab 1: Origin */}
                <div 
                    onClick={() => setStep('origin')}
                    className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 ${step === 'origin' ? 'bg-coffee-800 text-white shadow-lg shadow-coffee-800/20 scale-105' : 'bg-white border border-coffee-100 text-coffee-600 hover:bg-coffee-50'}`}
                >
                         <span className={`w-2 h-2 rounded-full ${step === 'origin' ? 'bg-orange-400 border border-white/30' : 'bg-orange-300'}`}></span>
                         {formData.origin || translations.selectRegion}
                </div>
                
                <span className="text-coffee-200 font-light">/</span>

                {/* Tab 2: Process */}
                <div 
                    onClick={() => formData.origin ? setStep('process') : null}
                    className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 ${step === 'process' ? 'bg-coffee-800 text-white shadow-lg shadow-coffee-800/20 scale-105' : 'bg-white border border-coffee-100 text-coffee-600 hover:bg-coffee-50'} ${!formData.origin ? 'opacity-40 pointer-events-none' : ''}`}
                >
                    <span className={`w-2 h-2 rounded-full ${step === 'process' ? 'bg-yellow-400 border border-white/30' : 'bg-yellow-300'}`}></span>
                    {formData.process || translations.selectMethod}
                </div>

                <span className="text-coffee-200 font-light">/</span>
                
                {/* Tab 3: Roast */}
                 <div 
                    onClick={() => formData.process ? setStep('roast') : null}
                    className={`cursor-pointer flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 ${step === 'roast' ? 'bg-coffee-800 text-white shadow-lg shadow-coffee-800/20 scale-105' : 'bg-white border border-coffee-100 text-coffee-600 hover:bg-coffee-50'} ${!formData.process ? 'opacity-40 pointer-events-none' : ''}`}
                >
                    <span className={`w-2 h-2 rounded-full ${step === 'roast' ? 'bg-amber-900 border border-white/30' : 'bg-amber-900/50'}`}></span>
                    {formData.roast || translations.roast}
                </div>
            </div>
        </div>
      );
  };

  return (
    <div 
        className="fixed inset-0 z-40 flex flex-col transition-colors duration-700 ease-in-out overflow-y-auto bg-[#fdf8f6]"
    >
      {renderStickyHeader()}

      <div className={`flex-grow flex flex-col items-center justify-center w-full max-w-md mx-auto px-0 relative pt-4 pb-32`}>
        
        {/* STEP 0: Input Method */}
        {step === 'input_method' && (
            <div className="w-full px-8 space-y-8 animate-slide-up text-center mt-10">
                <div className="flex justify-end px-2">
                    <button onClick={onCancel} className="p-2 rounded-full bg-coffee-100 text-coffee-500 hover:bg-coffee-200 transition-colors">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                </div>
                
                <div>
                    <h2 className="text-4xl font-black text-coffee-900 tracking-tight mb-2">{translations.newBrew}</h2>
                    <p className="text-coffee-500">{translations.startTasting}</p>
                </div>
                
                <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-coffee-200/10 border border-coffee-100 text-left group relative overflow-hidden transition-transform duration-300 hover:scale-[1.01]">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <svg className="w-24 h-24 text-coffee-500" fill="currentColor" viewBox="0 0 24 24"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    </div>

                    <h3 className="text-xl font-bold text-coffee-800 mb-3 flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-crema text-white flex items-center justify-center text-xs">AI</span>
                        {translations.autoDetect}
                    </h3>
                    <textarea
                        rows={2}
                        value={rawInput}
                        onChange={(e) => setRawInput(e.target.value)}
                        placeholder={translations.inputPlaceholder}
                        className="w-full border-2 border-coffee-100 bg-coffee-50/50 rounded-xl p-4 text-coffee-900 focus:border-crema focus:bg-white focus:outline-none transition-all resize-none mb-4 font-medium"
                    />
                    <button 
                        onClick={handleAutoDetect}
                        disabled={!rawInput || isAnalyzing}
                        className="w-full py-4 bg-coffee-800 text-white rounded-xl font-bold shadow-lg shadow-coffee-800/20 hover:bg-coffee-900 transition disabled:opacity-50 flex justify-center items-center gap-2"
                    >
                        {isAnalyzing ? (
                            <>
                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                {translations.aligning}
                            </>
                        ) : (
                            <>
                                <span>{translations.start}</span>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
                            </>
                        )}
                    </button>
                </div>

                <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-coffee-200"></div>
                    <span className="flex-shrink-0 mx-4 text-coffee-400 text-xs font-bold uppercase tracking-wider">{translations.or}</span>
                    <div className="flex-grow border-t border-coffee-200"></div>
                </div>

                <button 
                    onClick={() => setStep('origin')}
                    className="w-full py-4 border-2 border-dashed border-coffee-300 rounded-[2rem] text-coffee-600 font-bold hover:bg-white hover:border-coffee-400 hover:text-coffee-800 transition flex items-center justify-center gap-2"
                >
                    <span>{translations.manualWheel}</span>
                </button>
            </div>
        )}

        {/* STEP 1: Origin Wheel */}
        {step === 'origin' && (
            <div className="animate-pop-in flex flex-col items-center w-full justify-center relative px-4 mt-6">
                <div className="bg-white/40 border border-white/50 p-2 md:p-6 rounded-full shadow-xl backdrop-blur-sm relative w-full max-w-[500px] aspect-square flex items-center justify-center">
                    <SelectionWheel 
                        data={getOriginHierarchy(language)}
                        onSelect={(val) => handleSelection('origin', val)}
                        selectedValue={formData.origin}
                    />
                </div>
            </div>
        )}

        {/* STEP 2: Process Wheel */}
        {step === 'process' && (
            <div className="animate-pop-in flex flex-col items-center w-full justify-center relative px-4 mt-6">
                <div className="bg-white/40 border border-white/50 p-2 md:p-6 rounded-full shadow-xl backdrop-blur-sm relative w-full max-w-[500px] aspect-square flex items-center justify-center">
                    <SelectionWheel 
                        data={getProcessHierarchy(language)}
                        onSelect={(val) => handleSelection('process', val)}
                        selectedValue={formData.process}
                    />
                </div>
            </div>
        )}

        {/* STEP 3: Roast Dial */}
        {step === 'roast' && (
             <div className="animate-slide-up flex flex-col items-center w-full h-full justify-center bg-transparent pt-12">
                <RoastDial 
                    value={formData.roast}
                    onChange={(val) => {
                        setFormData({...formData, roast: val});
                        setCanProceed(true);
                    }}
                    language={language}
                />
             </div>
        )}

        {/* STEP 4: Review */}
        {step === 'review' && (
            <div className="animate-slide-up w-full space-y-6 text-center px-6 pt-6">
                <div className="bg-white rounded-[2.5rem] p-8 border border-coffee-100 shadow-2xl shadow-coffee-200/30 relative overflow-hidden">
                    {/* Decorative Elements */}
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 via-yellow-400 to-amber-800"></div>
                    
                    <div className="space-y-8 relative z-10">
                         <div className="text-left">
                            <div className="text-xs font-bold uppercase tracking-widest text-coffee-400 mb-2">{translations.coffeeName}</div>
                            <div className="text-3xl font-black leading-tight text-coffee-900 tracking-tight">
                                {formData.origin} {formData.process}
                            </div>
                        </div>
                        
                        <div className="h-px bg-coffee-100 w-full"></div>
                        
                        <div className="grid grid-cols-1 gap-6 text-left">
                            <div className="flex items-start gap-4 group">
                                <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-inner">
                                    <span className="text-lg">🌍</span>
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase text-coffee-400 tracking-wider">{translations.origin}</div>
                                    <div className="font-bold text-xl text-coffee-800">{formData.origin}</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 group">
                                <div className="w-10 h-10 rounded-2xl bg-yellow-100 text-yellow-600 flex items-center justify-center shadow-inner">
                                     <span className="text-lg">⚙️</span>
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase text-coffee-400 tracking-wider">{translations.process}</div>
                                    <div className="font-bold text-xl text-coffee-800">{formData.process}</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 group">
                                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shadow-inner">
                                     <span className="text-lg">🔥</span>
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase text-coffee-400 tracking-wider">{translations.roast}</div>
                                    <div className="font-bold text-xl text-coffee-800">{formData.roast}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-coffee-800/50 animate-pulse">{translations.ready}</h2>
            </div>
        )}

      </div>

      {/* Fixed Bottom Action Bar */}
      {step !== 'input_method' && (
        <div className="sticky bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#fdf8f6] via-[#fdf8f6] to-transparent z-50">
            <button 
                onClick={nextStep}
                disabled={!canProceed} 
                className={`w-full py-4 rounded-2xl font-bold shadow-xl transition-all duration-300 flex items-center justify-center gap-2 transform ${
                    !canProceed 
                    ? 'bg-gray-200 text-gray-400 cursor-not-allowed scale-95'
                    : 'bg-coffee-800 text-white hover:bg-coffee-900 hover:shadow-coffee-800/30 hover:scale-[1.02] active:scale-95'
                }`}
            >
                <span>{step === 'review' ? translations.startTastingBtn : translations.continueWith}</span>
                {step !== 'review' && (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path></svg>
                )}
            </button>
        </div>
      )}
    </div>
  );
};
