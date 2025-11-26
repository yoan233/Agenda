
import React from 'react';
import { 
  LayoutGrid, BookOpen, Calendar, Home, Archive, 
  FileText, Settings, Hexagon, TrendingUp
} from 'lucide-react';
import { ViewSection } from '../types';

interface SidebarProps {
  currentView: ViewSection;
  onNavigate: (view: ViewSection) => void;
  isMobile: boolean;
}

const navItems: { id: ViewSection; label: string; icon: React.FC<any> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'school', label: 'École', icon: BookOpen },
  { id: 'performance', label: 'Perf.', icon: TrendingUp }, // NEW
  { id: 'timetable', label: 'Emploi', icon: Calendar },
  { id: 'home', label: 'Maison', icon: Home },
  { id: 'calendar', label: 'Agenda', icon: Archive },
  { id: 'courses', label: 'Cours', icon: FileText },
  { id: 'settings', label: 'Paramètres', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, isMobile }) => {
  return (
    <nav className="fixed top-0 left-0 w-full h-16 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] flex items-center justify-between z-50 px-4 md:px-6 shadow-sm">
      {/* Logo */}
      <div className={`flex items-center gap-2 ${isMobile ? 'hidden' : 'flex'}`}>
          <Hexagon className="text-[var(--accent-primary)] w-8 h-8" />
          <h1 className="text-xl font-bold font-heading text-[var(--text-primary)]">Agenda IA</h1>
      </div>

      {/* Navigation Items */}
      <div className={`flex items-center ${isMobile ? 'w-full justify-between overflow-x-auto no-scrollbar' : 'gap-1'}`}>
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`
                flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-200 group relative shrink-0
                ${isActive 
                  ? 'bg-[var(--accent-primary)] text-white shadow-lg shadow-blue-500/20' 
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
                }
              `}
              title={item.label}
            >
              <Icon size={20} className={isActive ? 'text-white' : 'group-hover:text-[var(--text-primary)]'} />
              {!isMobile && <span className="font-medium text-sm">{item.label}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
    