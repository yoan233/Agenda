
import React, { useState } from 'react';
import { db } from '../db';
import { Download, Upload, Trash2, Palette, RefreshCw, Check, AlertTriangle, Layout, Settings as SettingsIcon } from 'lucide-react';

interface SettingsProps {
  theme: 'dark' | 'light' | 'midnight';
  setTheme: (t: 'dark' | 'light' | 'midnight') => void;
}

export const Settings: React.FC<SettingsProps> = ({ theme, setTheme }) => {
  // État local pour les couleurs personnalisées (pour les inputs)
  const [colors, setColors] = useState({
    '--bg-primary': getComputedStyle(document.documentElement).getPropertyValue('--bg-primary').trim() || '#020617',
    '--bg-secondary': getComputedStyle(document.documentElement).getPropertyValue('--bg-secondary').trim() || '#0f172a',
    '--accent-primary': getComputedStyle(document.documentElement).getPropertyValue('--accent-primary').trim() || '#3b82f6',
    '--text-primary': getComputedStyle(document.documentElement).getPropertyValue('--text-primary').trim() || '#f8fafc',
  });

  // Fonction "Brute" pour appliquer les couleurs immédiatement
  const updateColor = (key: string, value: string) => {
    setColors(prev => ({ ...prev, [key]: value }));
    document.documentElement.style.setProperty(key, value);
    // On force le thème en 'dark' pour que les classes CSS ne surchargent pas les variables inline
    if (theme !== 'dark') setTheme('dark'); 
  };

  const resetToPreset = (preset: 'dark' | 'light' | 'midnight') => {
    // Supprime les styles inline pour laisser la classe CSS agir
    document.documentElement.style.removeProperty('--bg-primary');
    document.documentElement.style.removeProperty('--bg-secondary');
    document.documentElement.style.removeProperty('--accent-primary');
    document.documentElement.style.removeProperty('--text-primary');
    setTheme(preset);
    // On met à jour les inputs pour refléter le preset (approximatif pour l'UX)
    const map = {
      dark: { bgP: '#020617', bgS: '#0f172a', acc: '#3b82f6', txt: '#f8fafc' },
      light: { bgP: '#f8fafc', bgS: '#ffffff', acc: '#2563eb', txt: '#0f172a' },
      midnight: { bgP: '#000000', bgS: '#0a0a0a', acc: '#6366f1', txt: '#ededed' }
    };
    setColors({
      '--bg-primary': map[preset].bgP,
      '--bg-secondary': map[preset].bgS,
      '--accent-primary': map[preset].acc,
      '--text-primary': map[preset].txt
    });
  };

  // --- LOGIQUE DONNÉES (DIRECTE) ---
  const handleResetData = async () => {
    if (!confirm("⚠️ ZONE DE DANGER\n\nVoulez-vous vraiment TOUT effacer ?\nCette action est irréversible.")) return;

    try {
      console.log("Nettoyage des tables...");
      // On vide table par table. C'est plus sûr que delete() sur la DB entière.
      await Promise.all([
        db.subjects.clear(),
        db.evaluations.clear(),
        db.homeTasks.clear(),
        db.events.clear(),
        db.timetable.clear(),
        db.courses.clear(),
        db.course_content.clear(),
      ]);
      
      alert("Application réinitialisée avec succès.");
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert("Erreur lors de la suppression. Vérifiez la console.");
    }
  };

  const handleExport = async () => {
    try {
      const data = {
        meta: { date: new Date().toISOString(), version: 3.2 },
        subjects: await db.subjects.toArray(),
        evaluations: await db.evaluations.toArray(),
        tasks: await db.homeTasks.toArray(),
        events: await db.events.toArray(),
        timetable: await db.timetable.toArray(),
        courses: await db.courses.toArray(),
        content: await db.course_content.toArray()
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `AgendaIA_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
    } catch (e) {
      alert("Erreur lors de l'export.");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!confirm("L'importation va ajouter les données à celles existantes. Continuer ?")) {
      e.target.value = ''; // Reset input
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        // Cast db to any to avoid TS error: Property 'transaction' does not exist on type 'AgendaDB'
        await (db as any).transaction('rw', [
          db.subjects, 
          db.evaluations, 
          db.homeTasks, 
          db.events, 
          db.timetable, 
          db.courses, 
          db.course_content
        ], async () => {
          if (json.subjects) await db.subjects.bulkAdd(json.subjects);
          if (json.evaluations) await db.evaluations.bulkAdd(json.evaluations);
          if (json.tasks) await db.homeTasks.bulkAdd(json.tasks);
          if (json.events) await db.events.bulkAdd(json.events);
          if (json.timetable) await db.timetable.bulkAdd(json.timetable);
          if (json.courses) await db.courses.bulkAdd(json.courses);
          if (json.content) await db.course_content.bulkAdd(json.content);
        });
        alert("Importation réussie !");
        window.location.reload();
      } catch (err) {
        console.error(err);
        alert("Fichier invalide ou corrompu.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <div className="p-3 glass rounded-2xl bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
          <SettingsIcon size={32} />
        </div>
        <div>
          <h2 className="text-3xl font-heading font-bold text-[var(--text-primary)]">Paramètres</h2>
          <p className="text-[var(--text-secondary)]">Personnalisation & Système</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* --- COLONNE APPARENCE --- */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-[2.5rem] border border-[var(--border-color)]">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6 text-[var(--text-primary)]">
              <Palette className="text-[var(--accent-primary)]" /> Thème & Couleurs
            </h3>

            {/* Presets */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {[
                { id: 'dark', label: 'Sombre', bg: '#020617' },
                { id: 'light', label: 'Clair', bg: '#f8fafc' },
                { id: 'midnight', label: 'OLED', bg: '#000000' }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => resetToPreset(t.id as any)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${theme === t.id ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 ring-2 ring-[var(--accent-primary)]' : 'border-[var(--border-color)] hover:bg-[var(--bg-tertiary)]'}`}
                >
                  <div className="w-6 h-6 rounded-full border border-white/10 shadow-sm" style={{ backgroundColor: t.bg }} />
                  <span className="text-xs font-bold">{t.label}</span>
                </button>
              ))}
            </div>

            {/* Customizer */}
            <div className="space-y-4">
              <p className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-4">Couleurs Personnalisées</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <ColorInput label="Fond Principal" value={colors['--bg-primary']} onChange={(v) => updateColor('--bg-primary', v)} />
                 <ColorInput label="Fond Secondaire" value={colors['--bg-secondary']} onChange={(v) => updateColor('--bg-secondary', v)} />
                 <ColorInput label="Accent (Boutons)" value={colors['--accent-primary']} onChange={(v) => updateColor('--accent-primary', v)} />
                 <ColorInput label="Texte Principal" value={colors['--text-primary']} onChange={(v) => updateColor('--text-primary', v)} />
              </div>
            </div>
          </div>

          {/* VISUALISEUR TEMPS RÉEL */}
          <div className="glass p-6 rounded-[2.5rem] border border-[var(--border-color)] relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-[var(--accent-primary)]"></div>
             <h4 className="text-sm font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-4 flex items-center gap-2">
               <Layout size={14}/> Aperçu Temps Réel
             </h4>
             
             {/* Mini App Mockup */}
             <div className="bg-[var(--bg-primary)] p-4 rounded-2xl border border-[var(--border-color)] shadow-xl">
                <div className="flex justify-between items-center mb-4">
                   <div className="h-4 w-20 bg-[var(--text-primary)]/20 rounded-full"></div>
                   <div className="h-8 w-8 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)]"></div>
                </div>
                <div className="space-y-2 mb-4">
                   <div className="h-3 w-full bg-[var(--text-primary)]/10 rounded-full"></div>
                   <div className="h-3 w-3/4 bg-[var(--text-primary)]/10 rounded-full"></div>
                </div>
                <button className="w-full py-2 bg-[var(--accent-primary)] text-white rounded-lg text-xs font-bold shadow-[0_0_10px_var(--accent-glow)]">
                   Bouton Test
                </button>
             </div>
          </div>
        </div>

        {/* --- COLONNE DONNÉES --- */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-[2.5rem] border border-[var(--border-color)]">
             <h3 className="text-xl font-bold flex items-center gap-2 mb-6 text-[var(--text-primary)]">
               <RefreshCw className="text-[var(--accent-primary)]" /> Données & Sauvegarde
             </h3>

             <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                   <h4 className="font-bold text-sm mb-2">Exporter</h4>
                   <p className="text-xs text-[var(--text-secondary)] mb-3">Sauvegardez vos données dans un fichier JSON.</p>
                   <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--accent-primary)] hover:text-white border border-[var(--border-color)] rounded-xl text-sm font-bold transition-all w-full justify-center">
                      <Download size={16} /> Télécharger
                   </button>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                   <h4 className="font-bold text-sm mb-2">Importer</h4>
                   <p className="text-xs text-[var(--text-secondary)] mb-3">Restaurez une sauvegarde précédente.</p>
                   <div className="relative">
                      <input type="file" onChange={handleImport} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".json"/>
                      <button className="flex items-center gap-2 px-4 py-2 bg-[var(--bg-secondary)] hover:bg-[var(--accent-primary)] hover:text-white border border-[var(--border-color)] rounded-xl text-sm font-bold transition-all w-full justify-center">
                        <Upload size={16} /> Choisir un fichier
                      </button>
                   </div>
                </div>
             </div>
          </div>

          <div className="glass p-6 rounded-[2.5rem] border border-red-500/20 bg-red-500/5">
             <h3 className="text-xl font-bold flex items-center gap-2 mb-4 text-red-500">
               <AlertTriangle /> Zone de Danger
             </h3>
             <p className="text-sm text-[var(--text-secondary)] mb-6">
               Si vous rencontrez des bugs ou voulez recommencer une année scolaire, vous pouvez réinitialiser l'application. 
               <br/><strong className="text-red-400">Cette action ne peut pas être annulée.</strong>
             </p>
             <button 
               onClick={handleResetData}
               className="w-full py-4 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold shadow-lg shadow-red-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
             >
               <Trash2 size={20} /> TOUT EFFACER
             </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// Petit composant helper pour les inputs couleur
const ColorInput = ({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) => (
  <div className="flex flex-col gap-2">
    <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
    <div className="flex items-center gap-3 bg-[var(--bg-tertiary)] p-2 rounded-xl border border-[var(--border-color)]">
      <input 
        type="color" 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-8 h-8 rounded-lg border-none p-0 cursor-pointer bg-transparent"
      />
      <span className="text-xs font-mono opacity-70 uppercase">{value}</span>
    </div>
  </div>
);
    