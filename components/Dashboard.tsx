
import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Award, CheckCircle, Clipboard, Calendar as CalendarIcon, Clock } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const subjects = useLiveQuery(() => db.subjects.toArray());
  const tasks = useLiveQuery(() => db.homeTasks.toArray());
  const evals = useLiveQuery(() => db.evaluations.toArray());

  const [stats, setStats] = useState({ average: 0, credits: 0, pending: 0 });

  useEffect(() => {
    if (subjects && evals && tasks) {
      let totalPoints = 0;
      let totalCoeffs = 0;
      let validatedCredits = 0;

      subjects.forEach(sub => {
        const subEvals = evals.filter(e => e.subject_id === sub.id);
        if (subEvals.length > 0) {
          const subTotal = subEvals.reduce((acc, curr) => acc + (curr.grade * curr.coefficient), 0);
          const subCoeff = subEvals.reduce((acc, curr) => acc + curr.coefficient, 0);
          const avg = subTotal / subCoeff;
          
          if (avg >= 10) validatedCredits += sub.credits;
          
          // Simple Global Average approximation
          totalPoints += avg * sub.credits;
          totalCoeffs += sub.credits;
        }
      });

      const globalAvg = totalCoeffs > 0 ? totalPoints / totalCoeffs : 0;
      const pendingTasks = tasks.filter(t => !t.completed).length;

      setStats({
        average: parseFloat(globalAvg.toFixed(2)),
        credits: validatedCredits,
        pending: pendingTasks
      });
    }
  }, [subjects, evals, tasks]);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-3xl font-heading font-bold text-[var(--text-primary)]">Dashboard</h2>
        <p className="text-[var(--text-secondary)]">Vue d'ensemble de vos activités</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-[var(--accent-primary)]"></div>
          <div className="p-3 bg-blue-500/10 rounded-xl text-[var(--accent-primary)]">
            <Award size={32} />
          </div>
          <div>
            <div className="text-2xl font-bold font-heading">{stats.average}/20</div>
            <div className="text-sm text-[var(--text-secondary)]">Moyenne Gén.</div>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[var(--accent-success)]"></div>
          <div className="p-3 bg-green-500/10 rounded-xl text-[var(--accent-success)]">
            <CheckCircle size={32} />
          </div>
          <div>
            <div className="text-2xl font-bold font-heading">{stats.credits}</div>
            <div className="text-sm text-[var(--text-secondary)]">Crédits Validés</div>
          </div>
        </div>

        <div className="glass p-6 rounded-2xl flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[var(--accent-warning)]"></div>
          <div className="p-3 bg-yellow-500/10 rounded-xl text-[var(--accent-warning)]">
            <Clipboard size={32} />
          </div>
          <div>
            <div className="text-2xl font-bold font-heading">{stats.pending}</div>
            <div className="text-sm text-[var(--text-secondary)]">Tâches en attente</div>
          </div>
        </div>
      </div>

      {/* Grid Layout for Reminders & Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Reminders */}
        <div className="glass p-6 rounded-2xl lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold font-heading">Rappels & Activité</h3>
            <Clock size={20} className="text-[var(--text-secondary)]" />
          </div>
          <div className="space-y-4">
             {tasks?.slice(0, 3).map(task => (
               <div key={task.id} className="flex items-center gap-4 p-4 bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                 <div className={`w-3 h-3 rounded-full ${task.priority === 3 ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                 <div className="flex-1">
                   <div className="font-medium">{task.title}</div>
                   <div className="text-xs text-[var(--text-secondary)] uppercase">{task.category}</div>
                 </div>
                 <button className="text-[var(--accent-primary)] text-sm font-medium hover:underline">Voir</button>
               </div>
             ))}
             {(!tasks || tasks.length === 0) && (
               <div className="text-[var(--text-secondary)] italic">Aucune tâche urgente.</div>
             )}
          </div>
        </div>

        {/* Mini Calendar/Widget Placeholder */}
        <div className="glass p-6 rounded-2xl flex flex-col items-center justify-center text-center">
            <CalendarIcon size={48} className="text-[var(--accent-primary)] mb-4 opacity-50" />
            <h4 className="text-lg font-bold">Agenda</h4>
            <p className="text-sm text-[var(--text-secondary)] mb-4">Consulter les événements à venir.</p>
            <button className="px-4 py-2 bg-[var(--bg-tertiary)] rounded-lg text-sm font-medium hover:bg-[var(--accent-primary)] hover:text-white transition-colors">
              Ouvrir l'agenda
            </button>
        </div>
      </div>
    </div>
  );
};
    