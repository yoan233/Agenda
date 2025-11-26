
import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Sidebar } from './components/Sidebar';
import { ViewSection, AppContextState } from './types';
import { db } from './db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Loader2 } from 'lucide-react';

// --- LAZY LOADING ---
const Dashboard = lazy(() => import('./components/Dashboard').then(module => ({ default: module.Dashboard })));
const School = lazy(() => import('./components/School').then(module => ({ default: module.School })));
const Performance = lazy(() => import('./components/Performance').then(module => ({ default: module.Performance })));
const Timetable = lazy(() => import('./components/Timetable').then(module => ({ default: module.Timetable })));
const HomeTasks = lazy(() => import('./components/HomeTasks').then(module => ({ default: module.HomeTasks })));
const CalendarView = lazy(() => import('./components/CalendarView').then(module => ({ default: module.CalendarView })));
const Courses = lazy(() => import('./components/Courses').then(module => ({ default: module.Courses })));
const Settings = lazy(() => import('./components/Settings').then(module => ({ default: module.Settings })));
const AIAssistant = lazy(() => import('./components/AIAssistant').then(module => ({ default: module.AIAssistant })));

const PageLoader = () => (
  <div className="w-full h-[50vh] flex flex-col items-center justify-center text-[var(--text-secondary)]">
    <Loader2 size={40} className="animate-spin mb-4 text-[var(--accent-primary)]" />
    <p className="animate-pulse font-medium">Chargement...</p>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewSection>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light' | 'midnight'>('dark');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  // --- CONTEXT CONSTRUCTION FOR AI ---
  const subjects = useLiveQuery(() => db.subjects.toArray()) || [];
  const tasks = useLiveQuery(() => db.homeTasks.toArray()) || [];
  const events = useLiveQuery(() => db.events.toArray()) || [];
  const evals = useLiveQuery(() => db.evaluations.toArray()) || [];

  // Snapshot Calculation (Simplified)
  const calculateSnapshot = () => {
    let totalPts = 0, totalCfs = 0, validated = 0;
    const risks: string[] = [];
    const avgList = subjects.map(sub => {
        const subEvals = evals.filter(e => e.subject_id === sub.id);
        if(subEvals.length === 0) return { subject: sub.name, average: -1, semester: sub.semester };
        
        const pts = subEvals.reduce((acc, c) => acc + c.grade * c.coefficient, 0);
        const cfs = subEvals.reduce((acc, c) => acc + c.coefficient, 0);
        const avg = pts / cfs;
        
        if(avg < 6) risks.push(sub.name);
        if(avg >= 10) validated += sub.credits;
        
        totalPts += avg * sub.credits;
        totalCfs += sub.credits;
        
        return { subject: sub.name, average: avg, semester: sub.semester };
    });
    
    return {
        averages: avgList,
        globalAverage: totalCfs > 0 ? totalPts / totalCfs : 0,
        creditsValidated: validated,
        riskSubjects: risks
    };
  };

  const appContext: AppContextState = {
    currentDate: new Date().toISOString(),
    rules: { passingGrade: 10, eliminationGrade: 6, creditsRequired: 30 },
    snapshot: calculateSnapshot(),
    lists: {
      tasks,
      events
    }
  };

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'school': return <School />;
      case 'performance': return <Performance />;
      case 'timetable': return <Timetable />;
      case 'home': return <HomeTasks />;
      case 'calendar': return <CalendarView />;
      case 'courses': return <Courses />;
      case 'settings': return <Settings theme={theme} setTheme={setTheme} />;
      default: return <div>404 Not Found</div>;
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      <Sidebar 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        isMobile={isMobile} 
      />
      
      <main className={`flex-1 transition-all duration-300 pt-20 ${isMobile ? 'p-4' : 'p-8'}`}>
        <div className="max-w-7xl mx-auto animate-[fadeIn_0.5s_ease-out]">
           <Suspense fallback={<PageLoader />}>
              {renderContent()}
           </Suspense>
        </div>
      </main>

      <Suspense fallback={null}>
        <AIAssistant context={appContext} />
      </Suspense>
    </div>
  );
};

export default App;
    