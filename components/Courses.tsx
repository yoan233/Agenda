
import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Book, Plus, ArrowLeft, Trash2, FileText, Save } from 'lucide-react';
import { marked } from 'marked';
import { Course, CourseContent } from '../types';

export const Courses: React.FC = () => {
  const courses = useLiveQuery(() => db.courses.toArray());
  const subjects = useLiveQuery(() => db.subjects.toArray());
  
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', subject_id: '' });

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!newCourse.title || !newCourse.subject_id) return;
    await db.courses.add({
      title: newCourse.title,
      subject_id: Number(newCourse.subject_id)
    });
    setNewCourse({ title: '', subject_id: '' });
    setShowAddCourse(false);
  };

  return (
    <div className="space-y-6 h-[calc(100vh-8rem)]">
      {selectedCourse ? (
        <CourseDetail course={selectedCourse} onBack={() => setSelectedCourse(null)} />
      ) : (
        <>
          <div className="flex justify-between items-center px-1">
            <div>
              <h2 className="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-secondary)]">Mes Cours</h2>
              <p className="text-[var(--text-secondary)]">Notes et résumés</p>
            </div>
            <button 
              onClick={() => setShowAddCourse(true)}
              className="btn-glow flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium shadow-lg"
            >
              <Plus size={20} /> <span className="hidden md:inline">Nouveau Cours</span>
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {courses?.map(course => {
               const subject = subjects?.find(s => s.id === course.subject_id);
               return (
                 <div 
                   key={course.id} 
                   onClick={() => setSelectedCourse(course)}
                   className="glass aspect-square p-6 rounded-[2rem] cursor-pointer hover:scale-[1.03] transition-transform group border border-white/5 hover:border-[var(--accent-primary)] flex flex-col items-center justify-center text-center shadow-lg hover:shadow-[var(--accent-glow)] relative overflow-hidden"
                 >
                   {/* Background Glow */}
                   <div 
                      className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity bg-gradient-to-br from-transparent to-black/50" 
                      style={{ backgroundColor: subject?.color }} 
                   />

                   <div 
                      className="mb-4 p-5 rounded-2xl shadow-inner bg-black/20 backdrop-blur-sm" 
                   >
                     <Book size={36} style={{ color: subject?.color || 'gray' }}/>
                   </div>
                   
                   <h3 className="text-lg font-bold mb-1 leading-tight line-clamp-2 z-10">{course.title}</h3>
                   <span className="text-xs px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[var(--text-secondary)] mt-2 truncate max-w-full z-10">
                      {subject?.name || 'Matière inconnue'}
                   </span>
                 </div>
               );
            })}
          </div>
        </>
      )}

      {showAddCourse && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="glass w-full max-w-md p-8 rounded-3xl border border-[var(--border-color)] animate-fade-in shadow-2xl">
             <h3 className="text-2xl font-bold mb-6 text-center">Créer un dossier</h3>
             <form onSubmit={handleAddCourse} className="space-y-5">
                <div>
                   <label className="block text-sm font-medium mb-2 text-[var(--text-secondary)]">Titre</label>
                   <input 
                    type="text" 
                    placeholder="Ex: Chapitre 1 - Algèbre" 
                    className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none"
                    value={newCourse.title}
                    onChange={e => setNewCourse({...newCourse, title: e.target.value})}
                   />
                </div>
                <div>
                   <label className="block text-sm font-medium mb-2 text-[var(--text-secondary)]">Matière</label>
                   <div className="relative">
                    <select 
                        className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none appearance-none"
                        value={newCourse.subject_id}
                        onChange={e => setNewCourse({...newCourse, subject_id: e.target.value})}
                    >
                        <option value="">Sélectionner...</option>
                        {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <div className="absolute right-4 top-4 pointer-events-none text-[var(--text-secondary)] text-xs">▼</div>
                   </div>
                </div>
                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-[var(--border-color)]">
                  <button type="button" onClick={() => setShowAddCourse(false)} className="px-5 py-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-xl transition-colors">Annuler</button>
                  <button type="submit" className="btn-glow px-6 py-2.5 rounded-xl font-medium">Créer</button>
                </div>
             </form>
           </div>
        </div>
      )}
    </div>
  );
};

const CourseDetail: React.FC<{ course: Course; onBack: () => void }> = ({ course, onBack }) => {
  const contents = useLiveQuery(() => db.course_content.where('course_id').equals(course.id!).toArray());
  const [selectedContent, setSelectedContent] = useState<CourseContent | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Create default content
  const handleCreateNote = async () => {
    const id = await db.course_content.add({
      course_id: course.id!,
      title: 'Nouvelle note',
      category: 'Cours',
      content: '# Titre\nCommencez à écrire...',
      isPDF: false
    });
    const newContent = await db.course_content.get(id);
    setSelectedContent(newContent as CourseContent);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (selectedContent && selectedContent.id) {
      await db.course_content.put(selectedContent);
      setIsEditing(false);
    }
  };

  const handleDeleteContent = async (id: number) => {
    if(confirm('Supprimer ce contenu ?')) {
       await db.course_content.delete(id);
       if(selectedContent?.id === id) setSelectedContent(null);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-full gap-6">
      {/* Sidebar List */}
      <div className={`w-full md:w-1/3 glass rounded-3xl flex flex-col overflow-hidden border border-[var(--border-color)] ${selectedContent && window.innerWidth < 768 ? 'hidden' : 'flex'}`}>
         <div className="p-5 border-b border-[var(--border-color)] flex items-center gap-3 bg-[var(--bg-secondary)]/50 backdrop-blur-md">
            <button onClick={onBack} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-xl transition-colors"><ArrowLeft size={20}/></button>
            <h3 className="font-bold truncate text-lg">{course.title}</h3>
         </div>
         <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            <button onClick={handleCreateNote} className="w-full py-3 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] rounded-xl font-medium hover:bg-[var(--accent-primary)]/20 mb-2 border border-[var(--accent-primary)]/30 dashed transition-colors">
               + Ajouter une note
            </button>
            {contents?.map(content => (
              <div 
                key={content.id} 
                onClick={() => { setSelectedContent(content); setIsEditing(false); }}
                className={`p-4 rounded-xl cursor-pointer flex justify-between items-center group transition-all ${selectedContent?.id === content.id ? 'bg-[var(--accent-primary)] text-white shadow-lg' : 'hover:bg-[var(--bg-tertiary)] hover:translate-x-1'}`}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                   <FileText size={18} className="shrink-0"/>
                   <span className="truncate font-medium">{content.title}</span>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDeleteContent(content.id!); }}
                  className={`p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${selectedContent?.id === content.id ? 'hover:bg-white/20' : 'hover:bg-red-500/10 hover:text-red-500'}`}
                >
                   <Trash2 size={16} />
                </button>
              </div>
            ))}
         </div>
      </div>

      {/* Editor/Viewer */}
      <div className={`flex-1 glass rounded-3xl overflow-hidden flex flex-col border border-[var(--border-color)] ${!selectedContent && window.innerWidth < 768 ? 'hidden' : 'flex'}`}>
         {selectedContent ? (
           <>
             <div className="p-4 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/50 flex justify-between items-center backdrop-blur-md">
                <div className="flex items-center gap-2 overflow-hidden w-full mr-4">
                   <button onClick={() => setSelectedContent(null)} className="md:hidden p-2 hover:bg-[var(--bg-tertiary)] rounded-xl"><ArrowLeft size={20}/></button>
                   {isEditing ? (
                     <input 
                       type="text" 
                       value={selectedContent.title}
                       onChange={e => setSelectedContent({...selectedContent, title: e.target.value})}
                       className="bg-transparent font-bold text-xl focus:outline-none border-b border-[var(--accent-primary)] w-full py-1"
                     />
                   ) : (
                     <h2 className="text-xl font-bold truncate">{selectedContent.title}</h2>
                   )}
                </div>
                
                <div className="flex gap-2 shrink-0">
                   {isEditing ? (
                     <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2 bg-[var(--accent-success)] text-white rounded-xl hover:brightness-110 shadow-lg shadow-green-500/20 transition-all">
                       <Save size={18}/> <span className="hidden sm:inline">Enregistrer</span>
                     </button>
                   ) : (
                     <button onClick={() => setIsEditing(true)} className="px-4 py-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl hover:bg-[var(--accent-primary)] hover:text-white transition-all">
                       Éditer
                     </button>
                   )}
                </div>
             </div>
             
             <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[var(--bg-primary)]/30">
                {isEditing ? (
                  <textarea 
                    className="w-full h-full bg-transparent resize-none focus:outline-none font-mono text-sm leading-relaxed text-[var(--text-primary)]"
                    value={selectedContent.content}
                    onChange={e => setSelectedContent({...selectedContent, content: e.target.value})}
                  />
                ) : (
                  <div 
                    className="prose prose-invert max-w-none prose-headings:font-heading prose-headings:font-bold prose-a:text-[var(--accent-primary)]"
                    dangerouslySetInnerHTML={{ __html: marked.parse(selectedContent.content) as string }}
                  />
                )}
             </div>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center text-[var(--text-secondary)]">
              <div className="p-6 rounded-full bg-[var(--bg-tertiary)] mb-4 animate-pulse">
                <Book size={48} className="opacity-50"/>
              </div>
              <p className="text-lg font-medium">Sélectionnez ou créez un contenu.</p>
           </div>
         )}
      </div>
    </div>
  );
};
    