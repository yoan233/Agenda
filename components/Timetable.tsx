
import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Plus, Trash2, MapPin, Clock, Calendar, Type } from 'lucide-react';
import { TimetableBlock } from '../types';

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const CUSTOM_COLORS = ['#ec4899', '#8b5cf6', '#14b8a6', '#f59e0b', '#64748b'];

export const Timetable: React.FC = () => {
  const blocks = useLiveQuery(() => db.timetable.toArray());
  const subjects = useLiveQuery(() => db.subjects.toArray());
  
  const [showModal, setShowModal] = useState(false);
  const [isCustomEvent, setIsCustomEvent] = useState(false);
  
  const [newBlock, setNewBlock] = useState({
    day_of_week: 0,
    start_time: '08:00',
    end_time: '10:00',
    subject_name: '',
    location: '',
    custom_color: CUSTOM_COLORS[0]
  });

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlock.subject_name) return;
    
    // If it's a custom event, we store the color in a special format or handle it visually
    // For simplicity, we just save the name. Visuals will handle color matching.
    // If it's a subject, the name matches the subject table.
    
    await db.timetable.add({
        day_of_week: newBlock.day_of_week,
        start_time: newBlock.start_time,
        end_time: newBlock.end_time,
        subject_name: newBlock.subject_name,
        location: newBlock.location,
        // Hack: store custom color in professor field for custom events if needed, 
        // or relies on name matching. Let's append a marker if it's custom to know how to render color.
        professor: isCustomEvent ? `CUSTOM:${newBlock.custom_color}` : undefined 
    });
    
    setShowModal(false);
    // Reset
    setNewBlock({
        day_of_week: 0,
        start_time: '08:00',
        end_time: '10:00',
        subject_name: '',
        location: '',
        custom_color: CUSTOM_COLORS[0]
    });
    setIsCustomEvent(false);
  };

  const getBlockStyle = (block: TimetableBlock) => {
    // Check if custom
    if (block.professor && block.professor.startsWith('CUSTOM:')) {
        const color = block.professor.split(':')[1];
        return { color, isCustom: true };
    }
    // Find subject
    const subject = subjects?.find(s => s.name === block.subject_name);
    return { 
        color: subject?.color || 'var(--accent-primary)', 
        isCustom: false 
    };
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end px-2">
        <div>
          <h2 className="text-4xl font-heading font-bold text-white drop-shadow-lg">Emploi du temps</h2>
          <p className="text-blue-200/80 mt-1">Votre semaine sur mesure</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-glow flex items-center gap-2 px-6 py-3 rounded-2xl font-bold shadow-2xl"
        >
          <Plus size={20} /> <span className="hidden md:inline">Ajouter</span>
        </button>
      </div>

      <div className="space-y-10">
        {DAYS.map((day, dayIndex) => {
          const dayBlocks = blocks?.filter(b => b.day_of_week === dayIndex).sort((a, b) => a.start_time.localeCompare(b.start_time));
          
          if (!dayBlocks || dayBlocks.length === 0) return null;

          return (
            <div key={day} className="animate-fade-in">
              <div className="flex items-center gap-4 mb-6">
                 <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[var(--accent-primary)] font-bold shadow-inner">
                    {day.substring(0, 3)}
                 </div>
                 <h3 className="text-2xl font-bold text-white tracking-wide">{day}</h3>
                 <div className="h-[1px] flex-1 bg-gradient-to-r from-white/10 to-transparent"></div>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
                {dayBlocks.map(block => {
                   const { color, isCustom } = getBlockStyle(block);

                   return (
                    <div 
                      key={block.id}
                      className="aspect-square glass rounded-[2rem] p-6 relative group border border-white/5 hover:border-white/20 transition-all duration-300 hover:scale-[1.02] flex flex-col justify-between overflow-hidden shadow-2xl"
                    >
                      {/* Decorative Background */}
                      <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-transparent to-black" style={{ backgroundColor: color }} />
                      <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full blur-3xl opacity-20" style={{ backgroundColor: color }} />
                      
                      {/* Top Info */}
                      <div className="z-10 relative">
                        <div className="flex justify-between items-start mb-2">
                           <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 text-xs font-mono font-bold text-white/90 border border-white/5 shadow-sm backdrop-blur-md">
                             <Clock size={12} />
                             {block.start_time}
                           </div>
                           {isCustom && <div className="w-2 h-2 rounded-full bg-white/50" />}
                        </div>
                        
                        <h4 className="font-bold text-xl leading-tight text-white drop-shadow-md line-clamp-2 mt-2">
                          {block.subject_name}
                        </h4>
                      </div>

                      {/* Bottom Info */}
                      <div className="z-10 relative flex items-end justify-between mt-2">
                         {block.location ? (
                           <div className="flex items-center gap-1.5 text-xs font-bold text-white/70 bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">
                             <MapPin size={12} />
                             {block.location}
                           </div>
                         ) : <div></div>}
                         
                         <button 
                           onClick={() => block.id && db.timetable.delete(block.id)}
                           className="p-2.5 bg-black/40 text-white/50 hover:text-red-400 hover:bg-black/60 rounded-xl transition-all opacity-0 group-hover:opacity-100 backdrop-blur-sm shadow-lg"
                         >
                           <Trash2 size={16} />
                         </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        
        {(!blocks || blocks.length === 0) && (
            <div className="flex flex-col items-center justify-center py-20 opacity-40">
               <div className="w-24 h-24 rounded-full bg-gradient-to-br from-white/5 to-transparent flex items-center justify-center mb-6 border border-white/5">
                 <Calendar size={48} className="text-white/50"/>
               </div>
               <p className="text-xl font-medium text-[var(--text-secondary)]">Votre semaine est vide.</p>
               <button onClick={() => setShowModal(true)} className="mt-4 px-6 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white transition-colors">Commencer à planifier</button>
            </div>
        )}
      </div>

      {/* --- ADD MODAL --- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="glass w-full max-w-lg p-8 rounded-[2.5rem] shadow-2xl border border-[var(--border-color)] animate-fade-in">
            <h3 className="text-2xl font-bold mb-8 text-white text-center">Ajouter un créneau</h3>
            
            <form onSubmit={handleAddBlock} className="space-y-6">
              
              {/* Type Switcher */}
              <div className="flex bg-black/20 p-1 rounded-2xl mb-6">
                 <button
                   type="button"
                   onClick={() => setIsCustomEvent(false)}
                   className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${!isCustomEvent ? 'bg-[var(--accent-primary)] text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-white'}`}
                 >
                   <Calendar size={16} /> Matière scolaire
                 </button>
                 <button
                   type="button"
                   onClick={() => setIsCustomEvent(true)}
                   className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${isCustomEvent ? 'bg-pink-500 text-white shadow-lg' : 'text-[var(--text-secondary)] hover:text-white'}`}
                 >
                   <Type size={16} /> Autre activité
                 </button>
              </div>

              {/* Name Input */}
              <div>
                <label className="block text-xs font-bold mb-2 text-[var(--text-secondary)] uppercase tracking-wider">
                    {isCustomEvent ? "Titre de l'activité" : "Matière"}
                </label>
                {isCustomEvent ? (
                    <input 
                      type="text"
                      placeholder="Ex: Sport, Révisions, Rdv..."
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-pink-500 outline-none font-bold text-lg"
                      value={newBlock.subject_name}
                      onChange={e => setNewBlock({...newBlock, subject_name: e.target.value})}
                      autoFocus
                    />
                ) : (
                    <div className="relative">
                      <select 
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none appearance-none text-lg font-bold"
                        value={newBlock.subject_name}
                        onChange={e => setNewBlock({...newBlock, subject_name: e.target.value})}
                        required={!isCustomEvent}
                      >
                        <option value="">Sélectionner...</option>
                        {subjects?.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                      </select>
                      <div className="absolute right-4 top-4 pointer-events-none text-[var(--text-secondary)]">▼</div>
                    </div>
                )}
              </div>

              {/* Custom Color Picker */}
              {isCustomEvent && (
                  <div>
                      <label className="block text-xs font-bold mb-2 text-[var(--text-secondary)] uppercase tracking-wider">Couleur</label>
                      <div className="flex gap-3">
                          {CUSTOM_COLORS.map(c => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setNewBlock({...newBlock, custom_color: c})}
                                className={`w-8 h-8 rounded-full transition-transform ${newBlock.custom_color === c ? 'scale-125 ring-2 ring-white' : 'opacity-50 hover:opacity-100'}`}
                                style={{ backgroundColor: c }}
                              />
                          ))}
                      </div>
                  </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-2 text-[var(--text-secondary)] uppercase tracking-wider">Jour</label>
                    <div className="relative">
                      <select 
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none appearance-none font-medium"
                        value={newBlock.day_of_week}
                        onChange={e => setNewBlock({...newBlock, day_of_week: parseInt(e.target.value)})}
                      >
                        {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                      </select>
                       <div className="absolute right-3 top-4 pointer-events-none text-[var(--text-secondary)] text-xs">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-2 text-[var(--text-secondary)] uppercase tracking-wider">Lieu (Optionnel)</label>
                    <input 
                      type="text" 
                      placeholder="Salle, Stade..."
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none font-medium"
                      value={newBlock.location || ''}
                      onChange={e => setNewBlock({...newBlock, location: e.target.value})}
                    />
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-2 text-[var(--text-secondary)] uppercase tracking-wider">Début</label>
                  <input 
                    type="time" 
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none font-medium" 
                    value={newBlock.start_time} 
                    onChange={e => setNewBlock({...newBlock, start_time: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-2 text-[var(--text-secondary)] uppercase tracking-wider">Fin</label>
                  <input 
                    type="time" 
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none font-medium" 
                    value={newBlock.end_time} 
                    onChange={e => setNewBlock({...newBlock, end_time: e.target.value})} 
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-8 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 text-[var(--text-secondary)] hover:text-white hover:bg-white/5 rounded-xl transition-colors font-bold">
                  Annuler
                </button>
                <button type="submit" className="flex-1 btn-glow py-3 rounded-xl font-bold shadow-lg">
                  Valider
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
    