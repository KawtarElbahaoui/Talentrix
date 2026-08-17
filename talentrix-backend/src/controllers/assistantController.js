const prisma = require('../config/db');
const { careerAssistantReply } = require('../utils/aiClient');

const QUICK_ACTION_PROMPTS = {
  IMPROVE_CV: "Analyse mon profil et donne-moi 3 conseils concrets pour améliorer mon CV.",
  RECOMMEND_COMPANIES: "Quelles entreprises marocaines me recommandes-tu de cibler en priorité, et pourquoi ?",
  PREPARE_INTERVIEW: "Prépare-moi à un entretien de stage : donne-moi 3 questions probables et comment y répondre.",
  SALARY_ADVICE: "Quel salaire de stage/PFE puis-je raisonnablement négocier au Maroc avec mon profil ?",
  GENERATE_LETTER: "Rédige une courte lettre de motivation générique que je pourrai personnaliser pour mes candidatures.",
};

/**
 * POST /api/assistant/chat
 * body: { messages: [{role:'user'|'assistant', content:string}], quickAction? }
 * Chat sans persistance : le frontend renvoie l'historique complet à chaque appel.
 */
async function chat(req, res) {
  try {
    const { messages = [], quickAction } = req.body;
    const student = await prisma.student.findUnique({
      where: { userId: req.user.userId },
      include: { cvs: { where: { isActive: true }, take: 1 } },
    });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const activeCV = student.cvs[0];
    const studentContext = {
      nom: `${student.firstName} ${student.lastName}`,
      filiere: student.filiere,
      niveau: student.niveau,
      preferences: {
        type: student.preferredOpportunityType,
        mode: student.preferredWorkMode,
        secteurs: student.preferredSectors,
      },
      cvAnalysis: activeCV?.aiAnalysis || null,
    };

    const finalMessages = [...messages];
    if (quickAction && QUICK_ACTION_PROMPTS[quickAction]) {
      finalMessages.push({ role: 'user', content: QUICK_ACTION_PROMPTS[quickAction] });
    }

    if (finalMessages.length === 0) {
      return res.status(400).json({ success: false, message: 'Aucun message fourni.' });
    }

    const reply = await careerAssistantReply(finalMessages, studentContext);

    return res.json({ success: true, data: { role: 'assistant', content: reply } });
  } catch (err) {
    console.error('Erreur assistant chat:', err);
    return res.status(500).json({ success: false, message: "Erreur lors de la génération de la réponse IA." });
  }
}

module.exports = { chat, QUICK_ACTION_PROMPTS };
