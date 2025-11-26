
import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Plus, Trash2, CheckCircle, Circle, AlertCircle } from 'lucide-react';
import { Task } from '../types';

export const HomeTasks: React.FC = () => {
  const tasks = useLiveQuery(() => db.homeTasks.toArray());
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newPriority, setNewPriority] = useState<1|2|3>(1);
  const [newCategory, setNewCategory] = useState<Task['category']>('general');

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    await db.homeTasks.add({
      title: newTaskTitle,
      priority: newPriority,
      category: newCategory,
      completed: false
    });
    setNewTaskTitle('');
  };

  const toggleTask = (task: Task) => {
    if (task.id) db.homeTasks.update(task.id, { completed: !task.completed });
  };

  const deleteTask = (id: number) => {
    db.homeTasks.delete(id);
  };

  const priorityColor = (p: number) => {
    if (p === 3) return 'text-red-500 bg-red-500/10 border-red-500/20';
    if (p === 2) return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    return 'text-green-500 bg-green-500/10 border-green-500/20';
  };

  const sortedTasks = tasks?.sort((a, b) => {
    if (a.completed === b.completed) return b.priority - a.priority;
    return a.completed ? 1 : -1;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-1">
        <div>
          <h2 className="text-3xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-[var(--text-primary)] to-[var(--text-secondary)]">Maison</h2>
          <p className="text-[var(--text-secondary)]">Gestion des tâches quotidiennes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Add Task Panel */}
        <div className="glass p-6 rounded-3xl h-fit border border-[var(--border-color)]">
          <h3 className="font-bold mb-6 flex items-center gap-2 text-xl">
            <Plus size={24} className="text-[var(--accent-primary)]"/> Nouvelle Tâche
          </h3>
          <form onSubmit={handleAddTask} className="space-y-4">
            <input 
              type="text" 
              placeholder="Titre..."
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[var(--accent-primary)] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
               <select 
                 value={newCategory}
                 onChange={e => setNewCategory(e.target.value as any)}
                 className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent-primary)]"
               >
                 <option value="general">Général</option>
                 <option value="menage">Ménage</option>
                 <option value="courses">Courses</option>
                 <option value="cuisine">Cuisine</option>
                 <option value="projets">Projets</option>
               </select>
               <select 
                 value={newPriority}
                 onChange={e => setNewPriority(Number(e.target.value) as 1|2|3)}
                 className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent-primary)]"
               >
                 <option value="1">Basse</option>
                 <option value="2">Moyenne</option>
                 <option value="3">Haute</option>
               </select>
            </div>
            <button type="submit" className="btn-glow w-full py-3 rounded-xl font-bold mt-2 shadow-lg">
              Ajouter
            </button>
          </form>
        </div>

        {/* Tasks List */}
        <div className="md:col-span-2 space-y-3">
          {sortedTasks?.map(task => (
            <div 
              key={task.id} 
              className={`glass p-4 rounded-2xl flex items-center justify-between group transition-all duration-300 hover:scale-[1.01] hover:bg-white/5 border border-transparent hover:border-[var(--border-color)] ${task.completed ? 'opacity-50 grayscale' : ''}`}
            >
              <div className="flex items-center gap-4">
                <button onClick={() => toggleTask(task)} className="text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors p-1">
                  {task.completed ? <CheckCircle className="text-[var(--accent-success)]" /> : <Circle />}
                </button>
                <div>
                  <div className={`font-medium text-lg ${task.completed ? 'line-through' : ''}`}>{task.title}</div>
                  <div className="flex items-center gap-2 text-xs mt-1">
                    <span className={`px-2 py-0.5 rounded-md border ${priorityColor(task.priority)} uppercase font-bold tracking-wider`}>
                      {task.priority === 3 ? 'Haute' : task.priority === 2 ? 'Moyenne' : 'Basse'}
                    </span>
                    <span className="text-[var(--text-secondary)] uppercase bg-[var(--bg-primary)] px-2 py-0.5 rounded-md border border-[var(--border-color)]">
                      {task.category}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => task.id && deleteTask(task.id)}
                className="p-2 text-[var(--text-secondary)] hover:text-red-500 hover:bg-red-500/10 rounded-xl opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))}
          {sortedTasks?.length === 0 && (
             <div className="glass flex flex-col items-center justify-center p-12 rounded-3xl border border-dashed border-[var(--border-color)] text-[var(--text-secondary)]">
                <CheckCircle size={48} className="opacity-20 mb-4" />
                <p>Aucune tâche pour le moment.</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
    