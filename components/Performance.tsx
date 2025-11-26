
import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { TrendingUp, AlertOctagon, CheckCircle, Award, AlertTriangle, Info } from 'lucide-react';
import { Subject, Evaluation } from '../types';

// Saint Jean Rules (Default)
const RULES = {
  PASSING_GRADE: 10,
  ELIMINATION_GRADE: 6,
  CREDITS_PER_SEMESTER: 30
};

export const Performance: React.FC = () => {
  const subjects = useLiveQuery(() => db.subjects.toArray());
  const evaluations = useLiveQuery(() => db.evaluations.toArray());

  const [semesters, setSemesters] = useState<{[key: number]: any}>({});
  const [globalStats, setGlobalStats] = useState({ average: 0, totalCredits: 0, risks: 0 });

  useEffect(() => {
    if (subjects && evaluations) {
      const semData: {[key: number]: { 
        subjects: any[], 
        average: number, 
        credits: number,
        totalCreditsPossible: number
      }} = {};

      let totalPoints = 0;
      let totalCoeffs = 0;
      let validatedCredits = 0;
      let riskCount = 0;

      subjects.forEach(sub => {
        const subEvals = evaluations.filter(e => e.subject_id === sub.id);
        let average = null;
        
        if (subEvals.length > 0) {
          const pts = subEvals.reduce((acc, curr) => acc + (curr.grade * curr.coefficient), 0);
          const cfs = subEvals.reduce((acc, curr) => acc + curr.coefficient, 0);
          average = cfs > 0 ? pts / cfs : 0;
        }

        // Risk Logic
        if (average !== null && average < RULES.ELIMINATION_GRADE) riskCount++;
        if (average !== null && average >= 10) validatedCredits += sub.credits;

        // Group by Semester
        if (!semData[sub.semester]) semData[sub.semester] = { subjects: [], average: 0, credits: 0, totalCreditsPossible: 0 };
        
        semData[sub.semester].subjects.push({ ...sub, average });
        semData[sub.semester].totalCreditsPossible += sub.credits;
        
        if (average !== null) {
            semData[sub.semester].average += (average * sub.credits); // Weighted by credits for semester avg approx
            // Add to global (simplified calculation)
            totalPoints += average * sub.credits;
            totalCoeffs += sub.credits;
        }
      });

      // Finalize Semester Averages
      Object.keys(semData).forEach(key => {
        const k = Number(key);
        const s = semData[k];
        if (s.totalCreditsPossible > 0) {
            const gradedCredits = s.subjects.filter((s: any) => s.average !== null).reduce((acc: number, curr: any) => acc + curr.credits, 0);
            s.average = gradedCredits > 0 ? s.average / gradedCredits : 0;
        }
      });

      const globalAvg = totalCoeffs > 0 ? totalPoints / totalCoeffs : 0;

      setSemesters(semData);
      setGlobalStats({
        average: globalAvg,
        totalCredits: validatedCredits,
        risks: riskCount
      });
    }
  }, [subjects, evaluations]);

  // --- SIMPLE CHART RENDERER ---
  const renderChart = () => {
    const semesterKeys = Object.keys(semesters).map(Number).sort((a,b) => a-b);
    if (semesterKeys.length === 0) return null;

    const width = 400;
    const height = 150;
    const padding = 20;
    
    const maxGrade = 20;
    
    const points = semesterKeys.map((key, idx) => {
        const avg = semesters[key].average;
        const x = padding + (idx / (Math.max(1, semesterKeys.length - 1))) * (width - 2 * padding);
        const y = height - padding - (avg / maxGrade) * (height - 2 * padding);
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
            {/* Pass Line */}
            <line x1="0" y1={height/2} x2={width} y2={height/2} stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="4"/>
            
            {/* Trend Line */}
            <polyline 
                points={points} 
                fill="none" 
                stroke="var(--accent-primary)" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round"
            />
            
            {/* Points */}
            {semesterKeys.map((key, idx) => {
                const avg = semesters[key].average;
                const x = padding + (idx / (Math.max(1, semesterKeys.length - 1))) * (width - 2 * padding);
                const y = height - padding - (avg / maxGrade) * (height - 2 * padding);
                return (
                    <g key={key}>
                        <circle cx={x} cy={y} r="4" fill="var(--bg-primary)" stroke="var(--accent-primary)" strokeWidth="2" />
                        <text x={x} y={y - 10} textAnchor="middle" fill="var(--text-secondary)" fontSize="10">S{key}</text>
                    </g>
                );
            })}
        </svg>
    );
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end px-2">
        <div>
          <h2 className="text-4xl font-heading font-bold text-white drop-shadow-lg">Performance</h2>
          <p className="text-blue-200/80 mt-1">Tableau de bord académique "Saint Jean"</p>
        </div>
      </div>

      {/* --- GLOBAL KPI --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-[2rem] relative overflow-hidden flex items-center justify-between">
           <div className="z-10">
             <div className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest mb-2">Moyenne Globale</div>
             <div className={`text-5xl font-bold ${globalStats.average >= 10 ? 'text-green-400' : 'text-white'}`}>
               {globalStats.average.toFixed(2)}<span className="text-lg text-white/50">/20</span>
             </div>
           </div>
           <div className={`p-4 rounded-full ${globalStats.average >= 10 ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>
             <Award size={40} />
           </div>
           {/* Chart Background */}
           <div className="absolute bottom-0 right-0 w-full h-1/2 opacity-10 pointer-events-none">
                {renderChart()}
           </div>
        </div>

        <div className="glass p-6 rounded-[2rem] flex items-center justify-between">
           <div>
             <div className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest mb-2">Crédits Validés</div>
             <div className="text-5xl font-bold text-white">
               {globalStats.totalCredits}
             </div>
           </div>
           <div className="p-4 rounded-full bg-purple-500/10 text-purple-400">
             <CheckCircle size={40} />
           </div>
        </div>

        <div className={`glass p-6 rounded-[2rem] flex items-center justify-between border ${globalStats.risks > 0 ? 'border-red-500/50 bg-red-500/5' : 'border-white/10'}`}>
           <div>
             <div className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-widest mb-2">Alertes Éliminatoires</div>
             <div className={`text-5xl font-bold ${globalStats.risks > 0 ? 'text-red-500' : 'text-white/50'}`}>
               {globalStats.risks}
             </div>
             {globalStats.risks > 0 && <div className="text-xs text-red-400 mt-1 font-bold">Matières &lt; {RULES.ELIMINATION_GRADE}/20</div>}
           </div>
           <div className={`p-4 rounded-full ${globalStats.risks > 0 ? 'bg-red-500/10 text-red-500' : 'bg-white/5 text-white/30'}`}>
             <AlertOctagon size={40} />
           </div>
        </div>
      </div>

      {/* --- RULES REMINDER --- */}
      <div className="glass p-4 rounded-2xl border border-white/5 bg-blue-500/5 flex items-start gap-4">
        <Info className="text-blue-400 shrink-0 mt-1" />
        <div>
          <h4 className="font-bold text-blue-200 mb-1">Règles de Validation Saint Jean</h4>
          <p className="text-sm text-blue-200/70">
            Pour valider l'année, vous devez avoir une moyenne générale &ge; <strong>{RULES.PASSING_GRADE}/20</strong>. 
            Toute note inférieure à <strong>{RULES.ELIMINATION_GRADE}/20</strong> est éliminatoire et nécessite un rattrapage.
          </p>
        </div>
      </div>

      {/* --- SEMESTER DETAILS --- */}
      <div className="space-y-6">
        {Object.keys(semesters).map(semKey => {
          const sem = semesters[Number(semKey)];
          const isValidated = sem.average >= RULES.PASSING_GRADE;

          return (
            <div key={semKey} className="glass rounded-[2.5rem] overflow-hidden border border-white/10">
              <div className="p-6 md:p-8 border-b border-white/10 bg-black/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--accent-primary)] flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    S{semKey}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white">Semestre {semKey}</h3>
                    <p className="text-[var(--text-secondary)] text-sm">{sem.subjects.length} Matières inscrits</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                   <div className="text-right">
                     <div className="text-xs text-[var(--text-secondary)] uppercase font-bold">Moyenne</div>
                     <div className={`text-3xl font-bold ${isValidated ? 'text-green-400' : 'text-yellow-400'}`}>
                       {sem.average.toFixed(2)}
                     </div>
                   </div>
                   {isValidated && (
                     <div className="px-4 py-2 bg-green-500/20 border border-green-500/50 rounded-xl text-green-400 font-bold text-sm flex items-center gap-2">
                       <CheckCircle size={16} /> Validé
                     </div>
                   )}
                </div>
              </div>

              <div className="p-6 md:p-8">
                <div className="grid grid-cols-1 gap-3">
                  {sem.subjects.map((sub: any) => {
                    const isRisk = sub.average !== null && sub.average < RULES.ELIMINATION_GRADE;
                    
                    return (
                      <div key={sub.id} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-4">
                           <div className="w-1 h-12 rounded-full" style={{ backgroundColor: sub.color }}></div>
                           <div>
                             <div className="font-bold text-white text-lg">{sub.name}</div>
                             <div className="text-xs text-[var(--text-secondary)]">{sub.credits} ECTS</div>
                           </div>
                        </div>

                        <div className="flex items-center gap-4">
                           {isRisk && (
                             <div className="flex items-center gap-1 text-red-400 text-xs font-bold bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20">
                               <AlertTriangle size={12} /> Éliminatoire
                             </div>
                           )}
                           <div className="text-right">
                             {sub.average !== null ? (
                               <div className={`font-mono font-bold text-xl ${isRisk ? 'text-red-400' : 'text-white'}`}>
                                 {Number(sub.average).toFixed(2)}
                               </div>
                             ) : (
                               <div className="text-white/20 text-sm italic">--</div>
                             )}
                           </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
        {Object.keys(semesters).length === 0 && (
          <div className="text-center py-20 opacity-50">
            <TrendingUp size={64} className="mx-auto mb-4 text-[var(--text-secondary)]" />
            <p>Ajoutez des matières et des notes pour voir vos performances.</p>
          </div>
        )}
      </div>
    </div>
  );
};
    