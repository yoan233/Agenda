
import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Plus, Trash2, BookOpen, Code, FlaskConical, Calculator, Languages, History, Briefcase, Palette, Check, X, GraduationCap, TrendingUp, AlertCircle } from 'lucide-react';
import { Subject, Evaluation } from '../types';

const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4', 
  '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e', '#64748b'
];

const ICONS = [
  { name: 'book', icon: BookOpen },
  { name: 'code', icon: Code },
  { name: 'science', icon: FlaskConical },
  { name: 'math', icon: Calculator },
  { name: 'lang', icon: Languages },
  { name: 'history', icon: History },
  { name: 'work', icon: Briefcase },
  { name: 'art', icon: Palette },
];

export const School: React.FC = () => {
  const subjects = useLiveQuery(() => db.subjects.toArray());
  const evaluations = useLiveQuery(() => db.evaluations.toArray());
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  
  // State for new Subject
  const [newSubject, setNewSubject] = useState({ 
    name: '', credits: 2, semester: 1, color: COLORS[6], icon: 'book' 
  });

  // State for new Evaluation
  const [newEval, setNewEval] = useState({ name: '', grade: '', coefficient: 1, type: 'CC' });

  // --- Logic Helpers ---
  const getSubjectAverage = (subjectId: number) => {
    if (!evaluations) return null;
    const subEvals = evaluations.filter(e => e.subject_id === subjectId);
    if (subEvals.length === 0) return null;
    
    const totalPoints = subEvals.reduce((acc, curr) => acc + (curr.grade * curr.coefficient), 0);
    const totalCoeff = subEvals.reduce((acc, curr) => acc + curr.coefficient, 0);
    return totalCoeff > 0 ? (totalPoints / totalCoeff).toFixed(2) : null;
  };

  const getIconComponent = (iconName: string) => {
    const found = ICONS.find(i => i.name === iconName);
    return found ? found.icon : BookOpen;
  };

  // --- Handlers ---
  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.name) return;
    await db.subjects.add({
      name: newSubject.name,
      credits: Number(newSubject.credits),
      semester: Number(newSubject.semester),
      color: newSubject.color,
      icon: newSubject.icon
    });
    setShowAddModal(false);
    setNewSubject({ name: '', credits: 2, semester: 1, color: COLORS[6], icon: 'book' });
  };

  const handleDeleteSubject = async (id: number) => {
    if(confirm("Supprimer cette matière et toutes ses notes ?")) {
      await db.subjects.delete(id);
      // Delete associated evaluations
      const evalsToDelete = evaluations?.filter(e => e.subject_id === id).map(e => e.id) || [];
      if (evalsToDelete.length > 0) {
        await db.evaluations.bulkDelete(evalsToDelete as number[]);
      }
      if (selectedSubject?.id === id) setSelectedSubject(null);
    }
  };

  const handleAddEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubject?.id || !newEval.name || !newEval.grade) return;
    
    await db.evaluations.add({
      subject_id: selectedSubject.id,
      name: newEval.name,
      grade: Number(newEval.grade),
      coefficient: Number(newEval.coefficient),
      type: newEval.type,
      date: new Date().toISOString()
    });
    setNewEval({ name: '', grade: '', coefficient: 1, type: 'CC' });
  };

  const handleDeleteEvaluation = async (id: number) => {
    await db.evaluations.delete(id);
  };

  // --- Components ---
  const PreviewCard = () => {
    const Icon = getIconComponent(newSubject.icon);
    return (
      <div 
        className="aspect-square w-full max-w-[200px] mx-auto glass rounded-[2rem] p-6 flex flex-col items-center justify-center text-center shadow-2xl relative overflow-hidden"
        style={{ borderColor: newSubject.color }}
      >
        <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-transparent to-black" style={{ backgroundColor: newSubject.color }} />
        <div className="p-4 rounded-2xl mb-4 text-white shadow-lg relative z-10" style={{ backgroundColor: newSubject.color }}>
          <Icon size={32} />
        </div>
        <h3 className="text-xl font-bold text-white relative z-10 leading-tight mb-2">{newSubject.name || 'Matière'}</h3>
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="flex justify-between items-end px-2">
        <div>
          <h2 className="text-4xl font-heading font-bold text-white drop-shadow-lg">École</h2>
          <p className="text-blue-200/80 mt-1">Gérez vos matières et résultats</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="btn-glow flex items-center gap-2 px-6 py-3 rounded-2xl font-bold shadow-2xl"
        >
          <Plus size={20} />
          <span className="hidden md:inline">Matière</span>
        </button>
      </div>

      {/* Grid of Subjects */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {subjects?.map(subject => {
          const Icon = getIconComponent(subject.icon);
          const average = getSubjectAverage(subject.id!);
          
          return (
            <div 
              key={subject.id} 
              onClick={() => setSelectedSubject(subject)}
              className="group aspect-square glass rounded-[2rem] p-6 relative flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 hover:scale-[1.03] hover:shadow-[0_0_30px_-5px_var(--shadow-color)] border border-white/5"
              style={{ '--shadow-color': subject.color } as React.CSSProperties}
            >
              {/* Bg Effect */}
              <div className="absolute inset-0 opacity-10 bg-gradient-to-br from-transparent to-black" style={{ backgroundColor: subject.color }} />

              {/* Icon */}
              <div 
                className="p-4 rounded-2xl mb-4 text-white shadow-lg relative z-10 transition-transform duration-300 group-hover:-translate-y-2"
                style={{ backgroundColor: subject.color }}
              >
                <Icon size={32} />
              </div>
              
              <h3 className="text-lg font-bold text-white relative z-10 leading-tight mb-2 px-2 line-clamp-2">
                {subject.name}
              </h3>

              {/* Average Badge or Credits */}
              <div className="relative z-10 mt-1">
                {average ? (
                  <span className={`px-3 py-1 rounded-full text-sm font-bold border ${Number(average) >= 10 ? 'bg-green-500/20 text-green-300 border-green-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}`}>
                    {average} / 20
                  </span>
                ) : (
                  <span className="text-xs font-mono px-2 py-1 rounded bg-black/30 text-white/70 border border-white/5">
                    {subject.credits} ECTS
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* --- ADD SUBJECT MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="glass w-full max-w-4xl rounded-[2.5rem] border border-white/10 shadow-2xl flex flex-col md:flex-row overflow-hidden animate-slide-up max-h-[90vh]">
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
              <h3 className="text-3xl font-bold mb-8 text-white">Nouvelle matière</h3>
              <form onSubmit={handleAddSubject} className="space-y-6">
                <div>
                  <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Nom</label>
                  <input type="text" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})} className="w-full text-lg px-4 py-4 rounded-2xl mt-2" placeholder="Ex: Physique Quantique" autoFocus required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Crédits</label>
                    <input type="number" value={newSubject.credits} onChange={e => setNewSubject({...newSubject, credits: Number(e.target.value)})} className="w-full px-4 py-3 rounded-2xl mt-2" />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Semestre</label>
                    <div className="flex gap-2 mt-2">
                      {[1, 2].map(s => (
                        <button type="button" key={s} onClick={() => setNewSubject({...newSubject, semester: s})} className={`flex-1 py-3 rounded-xl font-bold transition-all ${newSubject.semester === s ? 'bg-[var(--accent-primary)] text-white' : 'bg-black/20 text-[var(--text-secondary)]'}`}>S{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Couleur</label>
                  <div className="grid grid-cols-6 gap-3 mt-2">
                    {COLORS.map(color => (
                      <button key={color} type="button" onClick={() => setNewSubject({...newSubject, color})} className={`aspect-square rounded-full flex items-center justify-center transition-all ${newSubject.color === color ? 'scale-110 ring-2 ring-white' : 'opacity-60 hover:opacity-100'}`} style={{ backgroundColor: color }}>
                        {newSubject.color === color && <Check size={14} className="text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">Icône</label>
                  <div className="grid grid-cols-4 gap-3 mt-2 max-h-[120px] overflow-y-auto custom-scrollbar">
                    {ICONS.map(({ name, icon: Icon }) => (
                      <button key={name} type="button" onClick={() => setNewSubject({...newSubject, icon: name})} className={`p-3 rounded-xl flex items-center justify-center transition-all ${newSubject.icon === name ? 'bg-[var(--accent-primary)] text-white' : 'bg-white/5 hover:bg-white/10'}`}>
                        <Icon size={20} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                   <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-4 text-[var(--text-secondary)] hover:bg-white/5 rounded-2xl font-bold">Annuler</button>
                   <button type="submit" className="flex-[2] btn-glow py-4 rounded-2xl font-bold text-lg">Créer</button>
                </div>
              </form>
            </div>
            <div className="hidden md:flex w-[300px] bg-black/20 border-l border-white/10 flex-col items-center justify-center p-8">
              <PreviewCard />
            </div>
          </div>
        </div>
      )}

      {/* --- SUBJECT DETAIL / EVALUATION MODAL --- */}
      {selectedSubject && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-lg z-50 flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-5xl h-full max-h-[90vh] glass rounded-[2.5rem] flex flex-col md:flex-row overflow-hidden shadow-2xl animate-fade-in border border-white/10">
            
            {/* Sidebar Info */}
            <div className="w-full md:w-1/3 bg-black/20 p-8 border-r border-white/10 flex flex-col relative overflow-hidden">
               {/* Background Color splash */}
               <div className="absolute top-0 left-0 w-full h-[300px] opacity-20 blur-3xl pointer-events-none" style={{ backgroundColor: selectedSubject.color }} />
               
               <button onClick={() => setSelectedSubject(null)} className="absolute top-6 left-6 p-2 rounded-full bg-black/20 hover:bg-white/10 text-white transition-colors">
                 <X size={20} />
               </button>

               <div className="flex-1 flex flex-col items-center text-center mt-12 relative z-10">
                  <div className="p-6 rounded-[2rem] shadow-2xl mb-6" style={{ backgroundColor: selectedSubject.color }}>
                    {(() => {
                      const Icon = getIconComponent(selectedSubject.icon);
                      return <Icon size={48} className="text-white" />;
                    })()}
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-2 leading-tight">{selectedSubject.name}</h2>
                  <div className="flex gap-2 mb-8">
                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm">{selectedSubject.credits} ECTS</span>
                    <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm">Semestre {selectedSubject.semester}</span>
                  </div>

                  {/* Big Average Display */}
                  <div className="w-full glass rounded-3xl p-6 border border-white/10">
                     <div className="text-[var(--text-secondary)] text-sm font-bold uppercase tracking-widest mb-2">Moyenne Actuelle</div>
                     <div className="text-5xl font-bold text-white mb-1">
                       {getSubjectAverage(selectedSubject.id!) || '--'} 
                       <span className="text-xl text-[var(--text-secondary)] ml-2">/20</span>
                     </div>
                     <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)] mt-2">
                       <TrendingUp size={14} /> Calculé sur les notes ci-contre
                     </div>
                  </div>
               </div>

               <button 
                 onClick={() => selectedSubject.id && handleDeleteSubject(selectedSubject.id)}
                 className="mt-auto flex items-center justify-center gap-2 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-sm font-bold"
               >
                 <Trash2 size={16} /> Supprimer la matière
               </button>
            </div>

            {/* Main Content: Evaluations */}
            <div className="flex-1 p-8 overflow-y-auto custom-scrollbar flex flex-col">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                <GraduationCap className="text-[var(--accent-primary)]"/>
                Évaluations & Notes
              </h3>

              {/* Add Evaluation Form */}
              <div className="glass p-6 rounded-3xl border border-white/5 mb-8">
                <h4 className="font-bold text-sm text-[var(--text-secondary)] uppercase tracking-widest mb-4">Ajouter une note</h4>
                <form onSubmit={handleAddEvaluation} className="flex flex-col gap-4">
                   <div className="flex flex-col md:flex-row gap-4">
                     <div className="flex-[2]">
                       <input 
                         type="text" 
                         placeholder="Nom (ex: Partiel #1)" 
                         value={newEval.name}
                         onChange={e => setNewEval({...newEval, name: e.target.value})}
                         className="w-full bg-[var(--bg-primary)] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                       />
                     </div>
                     <div className="flex-1">
                       <select 
                         value={newEval.type}
                         onChange={e => setNewEval({...newEval, type: e.target.value})}
                         className="w-full bg-[var(--bg-primary)] border border-white/10 rounded-xl px-4 py-3 outline-none"
                       >
                         <option value="CC">CC</option>
                         <option value="Partiel">Partiel</option>
                         <option value="TP">TP</option>
                       </select>
                     </div>
                   </div>
                   <div className="flex gap-4">
                      <div className="flex-1 relative">
                        <input 
                          type="number" 
                          placeholder="Note" 
                          value={newEval.grade}
                          onChange={e => setNewEval({...newEval, grade: e.target.value})}
                          className="w-full bg-[var(--bg-primary)] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-primary)] pl-4"
                          max={20} min={0} step={0.1}
                        />
                        <span className="absolute right-4 top-3 text-[var(--text-secondary)] font-bold">/20</span>
                      </div>
                      <div className="flex-1 relative">
                        <span className="absolute left-4 top-3 text-[var(--text-secondary)] text-xs font-bold uppercase">Coeff.</span>
                        <input 
                          type="number" 
                          value={newEval.coefficient}
                          onChange={e => setNewEval({...newEval, coefficient: Number(e.target.value)})}
                          className="w-full bg-[var(--bg-primary)] border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[var(--accent-primary)] text-right"
                          min={0.1} step={0.1}
                        />
                      </div>
                      <button type="submit" className="bg-[var(--accent-primary)] hover:bg-blue-600 text-white rounded-xl px-6 font-bold shadow-lg transition-all">
                        <Plus size={24} />
                      </button>
                   </div>
                </form>
              </div>

              {/* List */}
              <div className="space-y-3 flex-1">
                 {evaluations?.filter(e => e.subject_id === selectedSubject.id).map(evaluation => (
                   <div key={evaluation.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
                      <div className="flex items-center gap-4">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${evaluation.grade >= 10 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                           {evaluation.grade}
                         </div>
                         <div>
                           <div className="font-bold text-white">{evaluation.name}</div>
                           <div className="text-xs text-[var(--text-secondary)] flex gap-2">
                             <span className="bg-white/5 px-1.5 rounded">Coeff {evaluation.coefficient}</span>
                             <span className="bg-white/5 px-1.5 rounded">{evaluation.type}</span>
                           </div>
                         </div>
                      </div>
                      <button 
                        onClick={() => evaluation.id && handleDeleteEvaluation(evaluation.id)}
                        className="p-2 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                   </div>
                 ))}
                 
                 {(!evaluations || evaluations.filter(e => e.subject_id === selectedSubject.id).length === 0) && (
                   <div className="flex flex-col items-center justify-center py-10 opacity-50 border border-dashed border-white/10 rounded-3xl">
                     <AlertCircle size={32} className="mb-2" />
                     <p>Aucune note enregistrée.</p>
                   </div>
                 )}
              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
};
    