const fs = require('fs');
const prisma = require('../config/db');
const { analyzeCV } = require('../utils/aiClient');
const { sendNotification } = require('../utils/notificationService');

/**
 * POST /api/cv/upload
 * Upload d'un CV (multipart/form-data, champ "cv") + lancement automatique
 * de l'analyse IA (compétences, score, points forts...).
 */
async function uploadCV(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Aucun fichier reçu.' });
    }

    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      fs.unlinkSync(req.file.path);
      return res.status(403).json({ success: false, message: 'Seuls les étudiants peuvent uploader un CV.' });
    }

    // On désactive les anciens CV (on garde un historique, un seul CV "actif" à la fois)
    await prisma.cV.updateMany({ where: { studentId: student.id }, data: { isActive: false } });

    const cv = await prisma.cV.create({
      data: {
        studentId: student.id,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        isActive: true,
      },
    });

    // Réponse immédiate ; l'analyse IA tourne puis met à jour le CV + notifie l'étudiant.
    res.status(201).json({
      success: true,
      message: 'CV uploadé avec succès. Analyse IA en cours...',
      data: cv,
    });

    // --- Analyse IA asynchrone (ne bloque pas la réponse HTTP) ---
    try {
      const analysis = await analyzeCV(cv.filePath, cv.mimeType);
      await prisma.cV.update({
        where: { id: cv.id },
        data: {
          aiAnalysis: analysis,
          aiScore: analysis.score ?? null,
          extractedSkills: JSON.stringify(analysis.skills || []),
          analyzedAt: new Date(),
        },
      });
      await sendNotification({
        userId: req.user.userId,
        type: 'CV_ANALYZED',
        title: 'Analyse de CV terminée',
        message: `Votre CV a été analysé par l'IA. Score obtenu : ${analysis.score}/100.`,
        link: '/student/cv-analysis',
      });
    } catch (aiErr) {
      console.error('Erreur analyse IA:', aiErr.message);
      await sendNotification({
        userId: req.user.userId,
        type: 'SYSTEM',
        title: "L'analyse du CV a échoué",
        message: "Une erreur est survenue pendant l'analyse IA de votre CV. Réessayez plus tard.",
      });
    }
  } catch (err) {
    console.error('Erreur uploadCV:', err);
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(500).json({ success: false, message: "Erreur serveur lors de l'upload du CV." });
  }
}

/**
 * GET /api/cv/mine
 * Liste tous les CV de l'étudiant connecté (historique).
 */
async function getMyCVs(req, res) {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
    if (!student) {
      return res.status(403).json({ success: false, message: 'Accès réservé aux étudiants.' });
    }

    const cvs = await prisma.cV.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: cvs });
  } catch (err) {
    console.error('Erreur getMyCVs:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * GET /api/cv/:id/analysis
 * Récupère le détail de l'analyse IA d'un CV précis.
 */
async function getCVAnalysis(req, res) {
  try {
    const { id } = req.params;
    const cv = await prisma.cV.findUnique({ where: { id: Number(id) }, include: { student: true } });

    if (!cv) {
      return res.status(404).json({ success: false, message: 'CV introuvable.' });
    }
    if (cv.student.userId !== req.user.userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Accès non autorisé.' });
    }
    if (!cv.analyzedAt) {
      return res.status(202).json({ success: false, message: "L'analyse IA est encore en cours." });
    }

    return res.json({ success: true, data: cv });
  } catch (err) {
    console.error('Erreur getCVAnalysis:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * POST /api/cv/preview-analyze
 * Route PUBLIQUE (pas d'authentification requise) utilisée pendant l'onboarding
 * étudiant : analyse un CV à la volée SANS le persister en base, pour afficher
 * l'aperçu "Extraction IA terminée avec succès" avant même la création du compte.
 * Le fichier temporaire est supprimé juste après analyse.
 */
async function previewAnalyzeCV(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Aucun fichier reçu.' });
    }
    const analysis = await analyzeCV(req.file.path, req.file.mimetype);
    fs.unlinkSync(req.file.path); // fichier temporaire, non conservé
    return res.json({ success: true, data: analysis });
  } catch (err) {
    console.error('Erreur previewAnalyzeCV:', err);
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(500).json({ success: false, message: "Erreur lors de l'analyse du CV." });
  }
}

module.exports = { uploadCV, getMyCVs, getCVAnalysis, previewAnalyzeCV };
