
import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { ChevronLeft, ChevronRight, Calendar as CalIcon, Trash2 } from 'lucide-react';

const MONTH_NAMES = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

export const CalendarView: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const events = useLiveQuery(() => db.events.toArray());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newEvent, setNewEvent] = useState({ title: '', category: 'general', time: '' });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  // Calculate days to display
  const daysInMonth = lastDay.getDate();
  const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1; // Adjust for Monday start

  const calendarDays = [];
  for (let i = 0; i < startDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events?.filter(e => e.date === dateStr) || [];
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !newEvent.title) return;
    await db.events.add({
      title: newEvent.title,
      date: selectedDate,
      time: newEvent.time,
      category: newEvent.category as any
    });
    setNewEvent({ title: '', category: 'general', time: '' });
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center px-1">
          <div>
            <h2 className="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-secondary)]">Agenda</h2>
            <p className="text-[var(--text-secondary)]">Planification mensuelle</p>
          </div>
          <div className="flex items-center gap-4 glass px-2 py-1.5 rounded-2xl border border-[var(--border-color)]">
             <button onClick={handlePrevMonth} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-colors"><ChevronLeft size={20}/></button>
             <span className="font-bold min-w-[140px] text-center text-lg">{MONTH_NAMES[month]} {year}</span>
             <button onClick={handleNextMonth} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-colors"><ChevronRight size={20}/></button>
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass p-6 rounded-3xl h-fit border border-[var(--border-color)] shadow-2xl">
             <div className="grid grid-cols-7 gap-1 mb-4 text-center text-sm font-bold text-[var(--text-secondary)] tracking-wider">
                {['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'].map(d => <div key={d}>{d}</div>)}
             </div>
             <div className="grid grid-cols-7 gap-2">
                {calendarDays.map((day, idx) => {
                  if (day === null) return <div key={`empty-${idx}`} className="aspect-square"></div>;
                  
                  const dayEvents = getEventsForDay(day);
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const isSelected = selectedDate === dateStr;
                  const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();
                  const hasEvents = dayEvents.length > 0;

                  return (
                    <div 
                      key={day}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`
                        aspect-square p-1 rounded-2xl border cursor-pointer transition-all duration-300 flex flex-col items-center justify-center relative group
                        ${isSelected 
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 shadow-[0_0_15px_var(--accent-glow)] scale-105 z-10' 
                            : 'border-transparent bg-[var(--bg-primary)]/30 hover:bg-[var(--bg-tertiary)] hover:scale-105'
                        }
                        ${isToday ? 'bg-gradient-to-br from-[var(--accent-primary)] to-blue-400 text-white border-none shadow-lg' : ''}
                      `}
                    >
                      <span className={`text-sm font-bold ${isToday ? 'text-white' : 'text-[var(--text-primary)]'}`}>{day}</span>
                      
                      {/* Dots indicators for events */}
                      {hasEvents && (
                        <div className="flex gap-1 mt-1.5">
                          {dayEvents.slice(0, 3).map((ev, i) => (
                            <div 
                              key={i} 
                              className={`w-1.5 h-1.5 rounded-full ${isToday ? 'bg-white' : 'bg-[var(--accent-primary)] shadow-[0_0_5px_var(--accent-primary)]'}`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
             </div>
          </div>

          <div className="glass p-6 rounded-3xl h-fit border border-[var(--border-color)]">
             <h3 className="font-bold text-xl mb-6 flex items-center gap-3">
               <div className="p-2 bg-[var(--accent-primary)]/10 rounded-xl text-[var(--accent-primary)]">
                 <CalIcon size={24}/>
               </div>
               {selectedDate ? new Date(selectedDate).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long'}) : 'Sélectionnez une date'}
             </h3>
             
             {selectedDate ? (
               <form onSubmit={handleAddEvent} className="space-y-4">
                 <input 
                    type="text" 
                    placeholder="Nouvel événement..." 
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none"
                    value={newEvent.title}
                    onChange={e => setNewEvent({...newEvent, title: e.target.value})}
                 />
                 <div className="grid grid-cols-2 gap-3">
                    <input 
                        type="time" 
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none"
                        value={newEvent.time}
                        onChange={e => setNewEvent({...newEvent, time: e.target.value})}
                    />
                    <div className="relative">
                        <select
                            className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] outline-none appearance-none"
                            value={newEvent.category}
                            onChange={e => setNewEvent({...newEvent, category: e.target.value})}
                        >
                            <option value="general">Général</option>
                            <option value="ecole">École</option>
                            <option value="personnel">Perso</option>
                        </select>
                        <div className="absolute right-3 top-4 pointer-events-none text-[var(--text-secondary)] text-xs">▼</div>
                    </div>
                 </div>
                 <button type="submit" className="btn-glow w-full py-3 rounded-xl font-bold mt-2 shadow-lg">
                   Ajouter l'événement
                 </button>

                 <div className="mt-8 pt-6 border-t border-[var(--border-color)]">
                   <h4 className="font-bold mb-4 text-xs text-[var(--text-secondary)] uppercase tracking-widest">Au programme</h4>
                   <div className="space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar pr-2">
                      {events?.filter(e => e.date === selectedDate).map(ev => (
                        <div key={ev.id} className="flex justify-between items-center p-3 bg-[var(--bg-primary)]/40 border border-[var(--border-color)] rounded-xl group hover:border-[var(--accent-primary)]/50 transition-colors">
                           <div>
                             <div className="font-medium text-sm">{ev.title}</div>
                             <div className="text-xs opacity-70 flex items-center gap-2 mt-1">
                                <span className={`w-2 h-2 rounded-full ${ev.category === 'ecole' ? 'bg-blue-500 shadow-blue-500' : ev.category === 'personnel' ? 'bg-purple-500 shadow-purple-500' : 'bg-gray-500'}`}></span>
                                {ev.time || 'Toute la journée'}
                             </div>
                           </div>
                           <button 
                             type="button"
                             onClick={() => ev.id && db.events.delete(ev.id)} 
                             className="text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                           >
                             <Trash2 size={18}/>
                           </button>
                        </div>
                      ))}
                      {events?.filter(e => e.date === selectedDate).length === 0 && (
                        <div className="text-sm italic opacity-40 text-center py-6 border border-dashed border-[var(--border-color)] rounded-xl">Aucun événement.</div>
                      )}
                   </div>
                 </div>
               </form>
             ) : (
               <div className="text-[var(--text-secondary)] text-center py-12 flex flex-col items-center opacity-60">
                 <div className="p-4 bg-[var(--bg-tertiary)] rounded-full mb-4">
                    <CalIcon size={40} className="opacity-50" />
                 </div>
                 <p className="max-w-[200px]">Cliquez sur une date pour voir les détails.</p>
               </div>
             )}
          </div>
       </div>
    </div>
  );
};
    