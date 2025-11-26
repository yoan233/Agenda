
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AppContextState, AIResponse } from "../types";

// L'initialisation utilise directement la clé d'API de l'environnement.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Crée un snapshot optimisé du contexte pour économiser des tokens.
 * Ne garde que l'essentiel pour la prise de décision.
 */
const createOptimizedPrompt = (context: AppContextState): string => {
  const { snapshot, rules, lists, currentDate } = context;
  
  // Filtre uniquement les tâches urgentes non terminées
  const urgentTasks = lists.tasks
    .filter(t => !t.completed && (t.priority === 3))
    .map(t => `${t.title} (${t.category})`);

  // Filtre les événements des 7 prochains jours
  const now = new Date(currentDate);
  const upcomingEvents = lists.events.filter(e => {
    if (!e.date) return false;
    const eventDate = new Date(e.date);
    const diffTime = eventDate.getTime() - now.getTime();
    const diffDays = diffTime / (1000 * 3600 * 24);
    return diffDays >= 0 && diffDays <= 7;
  }).map(e => `${e.date}: ${e.title}`);

  return JSON.stringify({
    date: currentDate.split('T')[0],
    academic: {
      global_avg: snapshot.globalAverage.toFixed(2),
      credits: snapshot.creditsValidated,
      risks: snapshot.riskSubjects, // Déclencheur proactif
      rules: { pass: rules.passingGrade, die: rules.eliminationGrade }
    },
    urgent_tasks: urgentTasks,
    next_events: upcomingEvents
  });
};

export const generateAIResponse = async (
  userMessage: string,
  context: AppContextState
): Promise<AIResponse> => {
  
  const optimizedContext = createOptimizedPrompt(context);

  // Définition stricte du schéma de réponse JSON
  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      reply: { 
        type: Type.STRING, 
        description: "La réponse textuelle à l'utilisateur. Utiliser Markdown et LaTeX ($E=mc^2$) si nécessaire." 
      },
      action: {
        type: Type.OBJECT,
        description: "Une action à exécuter dans l'application (optionnel)",
        properties: {
          type: { 
            type: Type.STRING, 
            enum: ["ADD_TASK", "ADD_EVENT", "ADD_SUBJECT"] 
          },
          payload: { 
            type: Type.OBJECT,
            properties: {
              // Propriétés communes
              title: { type: Type.STRING },
              category: { type: Type.STRING },
              // Tâches
              priority: { type: Type.INTEGER },
              // Événements
              date: { type: Type.STRING },
              time: { type: Type.STRING },
              // Matières
              name: { type: Type.STRING },
              credits: { type: Type.INTEGER },
              semester: { type: Type.INTEGER }
            }
          }
        }
      },
      banner: {
        type: Type.OBJECT,
        description: "Une bannière d'alerte visuelle (optionnel)",
        properties: {
          type: { type: Type.STRING, enum: ["warning", "danger", "success", "info"] },
          title: { type: Type.STRING },
          message: { type: Type.STRING }
        }
      }
    },
    required: ["reply"]
  };

  const systemInstruction = `
    Tu es 'Agenda IA', le coach académique proactif pour un étudiant à l'établissement 'Saint Jean'.
    
    CONTEXTE ACTUEL (JSON):
    ${optimizedContext}

    TA MISSION:
    1. **Analyse Proactive**: Vérifie le tableau 'risks' (notes < ${context.rules.eliminationGrade}). 
       - SI des risques existent: Génère une "banner" de type 'danger' pour alerter l'étudiant.
       - SI la moyenne globale < ${context.rules.passingGrade}: Génère une "banner" de type 'warning'.
    2. **Logique Déductive**: Réponds aux questions en te basant sur les règles de Saint Jean. Sois précis.
    3. **Formatage**: Utilise Markdown pour le style et LaTeX ($formule$) pour les maths.
    4. **Ton**: Utile, légèrement sarcastique (style prof de philo), mais extrêmement clair.
    5. **Actions**: Si l'utilisateur demande d'ajouter quelque chose ("Ajoute un devoir de maths"), utilise le champ 'action'.

    Tu dois TOUJOURS répondre en JSON valide respectant le schéma fourni.
  `;

  try {
    // Utilisation du modèle Flash pour la rapidité et l'efficacité
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userMessage,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema
      }
    });

    const text = response.text;
    if (!text) return { reply: "Je n'ai pas pu générer de réponse. Réessaie." };
    
    return JSON.parse(text) as AIResponse;

  } catch (error) {
    console.error("Erreur Gemini:", error);
    return { 
      reply: "Mon cerveau local a eu un hoquet. Vérifie ta connexion ou réessaie.", 
      banner: { type: 'danger', title: 'Erreur API', message: 'Impossible de joindre le serveur IA.' }
    };
  }
};
