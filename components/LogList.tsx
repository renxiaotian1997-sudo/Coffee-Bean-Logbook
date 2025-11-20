
import React, { useState, useRef, useEffect } from 'react';
import { CoffeeLog, Language } from '../types';
import { t } from '../translations';
import { StarRating } from './StarRating';

interface LogListProps {
  logs: CoffeeLog[];
  onNewLog: () => void;
  onEditLog: (log: CoffeeLog) => void;
  onUpdateLogName: (id: string, name: string) => void;
  language: Language;
}

export const LogList: React.FC<LogListProps> = ({ logs, onNewLog, onEditLog, onUpdateLogName, language }) => {
  const translations = t(language);
  
  // State for inline title editing
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
    }
  }, [editingId]);

  const startEditing = (e: React.MouseEvent, log: CoffeeLog) => {
    e.stopPropagation();
    setEditingId(log.id);
    setEditName(log.beanData.name || "");
  };

  const saveEditing = (id: string) => {
    if (editName.trim()) {
      onUpdateLogName(id, editName);
    }
    setEditingId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
    if (e.key === 'Enter') saveEditing(id);
    if (e.key === 'Escape') setEditingId(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 space-y-6 animate-fade-in"> 
      {/* Header */}
      <div className="flex justify-between items-end mb-4">
        <div>
          <h1 className="text-3xl font-black text-coffee-900 tracking-tight">{translations.myJournal}</h1>
          <p className="text-coffee-500 text-sm mt-1 font-medium">{logs.length} {logs.length === 1 ? 'Entry' : 'Entries'}</p>
        </div>
        <button 
          onClick={onNewLog}
          className="group bg-coffee-800 text-white pl-4 pr-5 py-3 rounded-2xl shadow-lg shadow-coffee-800/20 hover:bg-coffee-900 hover:shadow-coffee-800/40 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2"
        >
          <div className="w-6 h-6 rounded-full border-2 border-white/30 flex items-center justify-center group-hover:border-white/60 transition-colors">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M12 4v16m8-8H4"></path></svg>
          </div>
          <span className="font-bold tracking-wide text-sm">{translations.newBrew}</span>
        </button>
      </div>

      {logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border border-coffee-100 shadow-xl shadow-coffee-200/20 animate-slide-up">
          <div className="text-7xl mb-6 opacity-80 animate-bounce">☕</div>
          <p className="text-coffee-800 text-xl font-bold mb-2">{translations.noLogs}</p>
          <p className="text-coffee-400 text-center max-w-xs leading-relaxed">{translations.startTasting}</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {logs.map((log, index) => (
            <div 
                key={log.id} 
                className="group bg-white p-6 rounded-[2rem] shadow-lg shadow-coffee-200/10 border border-coffee-100/50 hover:border-coffee-300 hover:shadow-xl hover:shadow-coffee-200/20 transition-all duration-300 relative overflow-visible animate-slide-up"
                style={{ animationDelay: `${index * 0.05}s` }}
            >
              {/* Main Content */}
              <div className="flex justify-between items-start mb-4">
                <div className="w-full pr-12">
                  
                  {/* Editable Title */}
                  <div className="flex items-center gap-2 mb-1 relative">
                    {editingId === log.id ? (
                      <input
                        ref={inputRef}
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onBlur={() => saveEditing(log.id)}
                        onKeyDown={(e) => handleKeyDown(e, log.id)}
                        className="text-xl font-black text-coffee-900 bg-coffee-50 px-2 py-1 rounded-lg border-2 border-crema focus:outline-none w-full max-w-[80%]"
                      />
                    ) : (
                      <h3 
                        onClick={(e) => startEditing(e, log)}
                        className="text-xl font-black text-coffee-800 w-fit cursor-text hover:text-crema transition-colors border-b border-transparent hover:border-crema/30 pb-0.5"
                        title={translations.clickToEdit}
                      >
                        {log.beanData.name || translations.unknownCoffee}
                      </h3>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-2 text-xs font-bold text-coffee-600 mt-3">
                    <span className="bg-orange-50 border border-orange-100 px-3 py-1 rounded-full flex items-center gap-1.5 text-orange-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                        {log.beanData.origin}
                    </span>
                    <span className="bg-yellow-50 border border-yellow-100 px-3 py-1 rounded-full flex items-center gap-1.5 text-yellow-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>
                        {log.beanData.process}
                    </span>
                    <span className="bg-stone-100 border border-stone-200 px-3 py-1 rounded-full flex items-center gap-1.5 text-stone-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-stone-500"></span>
                        {log.beanData.roast}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Flavors */}
              {log.flavors.length > 0 && (
                 <div className="flex flex-wrap gap-2 mb-4">
                    {log.flavors.map((f, i) => (
                    <span key={i} className="px-3 py-1 bg-coffee-50 text-coffee-700 text-xs rounded-lg font-semibold border border-coffee-100/50">
                        {f}
                    </span>
                    ))}
                </div>
              )}

              {/* Footer: Date + Rating + Edit Button */}
              <div className="flex justify-between items-center pt-4 border-t border-coffee-50 mt-2">
                 <div className="flex items-center gap-4">
                    <span className="text-xs font-medium text-coffee-300 uppercase tracking-wider">
                        {new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </span>
                    {log.rating !== undefined && log.rating > 0 && (
                         <div className="scale-75 origin-left -ml-2">
                             <StarRating rating={log.rating} onRate={() => {}} size="sm" />
                         </div>
                     )}
                 </div>

                 <button 
                    onClick={() => onEditLog(log)}
                    className="text-coffee-400 bg-white p-2.5 rounded-full hover:text-white hover:bg-coffee-800 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 shadow-sm border border-coffee-100"
                    aria-label="Edit full log"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
