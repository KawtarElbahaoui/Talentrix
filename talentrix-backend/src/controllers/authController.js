const bcrypt = require('bcryptjs');
const fs = require('fs');
const prisma = require('../config/db');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { analyzeCV } = require('../utils/aiClient');
const { sendNotification } = require('../utils/notificationService');

const REFRESH_COOKIE_NAME = 'talentrix_refresh';
const isProd = process.env.NODE_ENV === 'production';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 jours
  });
}

/**
 * POST /api/auth/register
 * body: { email, password, role: 'STUDENT'|'COMPANY'|'SCHOOL', profile: {...} }
 */
async function register(req, res) {
  try {
    const { email, password, role, profile } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Email, mot de passe et rôle sont requis.' });
    }
    if (!['STUDENT', 'COMPANY', 'SCHOOL'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Rôle invalide.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Un compte existe déjà avec cet email.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Création du user + profil associé dans une transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: { email, passwordHash, role },
      });

      if (role === 'STUDENT') {
        await tx.student.create({
          data: {
            userId: newUser.id,
            firstName: profile?.firstName || '',
            lastName: profile?.lastName || '',
            phone: profile?.phone,
            filiere: profile?.filiere,
            niveau: profile?.niveau,
          },
        });
      } else if (role === 'COMPANY') {
        await tx.company.create({
          data: {
            userId: newUser.id,
            name: profile?.name || '',
            sector: profile?.sector,
            website: profile?.website,
            description: profile?.description,
          },
        });
      } else if (role === 'SCHOOL') {
        await tx.school.create({
          data: {
            userId: newUser.id,
            name: profile?.name || '',
            address: profile?.address,
          },
        });
      }

      return newUser;
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      success: true,
      message: 'Compte créé avec succès.',
      data: { user: { id: user.id, email: user.email, role: user.role }, accessToken },
    });
  } catch (err) {
    console.error('Erreur register:', err);
    const detail = process.env.NODE_ENV !== 'production' ? `: ${err.message}` : '';
    return res.status(500).json({ success: false, message: `Erreur serveur lors de la création du compte${detail}` });
  }
}

/**
 * POST /api/auth/login
 * body: { email, password }
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Identifiants incorrects.' });
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    setRefreshCookie(res, refreshToken);

    return res.json({
      success: true,
      message: 'Connexion réussie.',
      data: { user: { id: user.id, email: user.email, role: user.role }, accessToken },
    });
  } catch (err) {
    console.error('Erreur login:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur lors de la connexion.' });
  }
}

/**
 * POST /api/auth/refresh
 * Utilise le cookie httpOnly pour générer un nouveau accessToken.
 */
async function refresh(req, res) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({ success: false, message: 'Aucun refresh token trouvé.' });
    }

    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (!stored || stored.revoked || stored.expiresAt < new Date()) {
      return res.status(401).json({ success: false, message: 'Session expirée, veuillez vous reconnecter.' });
    }

    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Utilisateur introuvable.' });
    }

    const accessToken = generateAccessToken(user);
    return res.json({ success: true, data: { accessToken } });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Refresh token invalide.' });
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (token) {
      await prisma.refreshToken.updateMany({ where: { token }, data: { revoked: true } });
    }
    res.clearCookie(REFRESH_COOKIE_NAME);
    return res.json({ success: true, message: 'Déconnexion réussie.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Erreur lors de la déconnexion.' });
  }
}

/**
 * GET /api/auth/me
 * Retourne le profil complet de l'utilisateur connecté selon son rôle.
 */
async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { student: true, company: true, school: true },
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur introuvable.' });
    }

    const { passwordHash, ...safeUser } = user;
    return res.json({ success: true, data: safeUser });
  } catch (err) {
    console.error('Erreur me:', err);
    return res.status(500).json({ success: false, message: 'Erreur serveur.' });
  }
}

/**
 * POST /api/auth/register/student-onboarding
 * multipart/form-data: email, password, firstName, lastName, filiere, niveau,
 *   preferredOpportunityType, preferredWorkMode, preferredSectors (CSV),
 *   companyIds (CSV, optionnel), cv (fichier, optionnel)
 *
 * Finalise l'onboarding étudiant en une seule requête (étape 4 "Authentification"
 * de la maquette) : crée le compte, enregistre les préférences, suit les
 * entreprises sélectionnées, et lance l'upload + analyse IA du CV si fourni.
 */
async function registerStudentOnboarding(req, res) {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      filiere,
      niveau,
      preferredOpportunityType,
      preferredWorkMode,
      preferredSectors,
      companyIds,
    } = req.body;

    if (!email || !password || !firstName || !lastName) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Email, mot de passe, prénom et nom sont requis.' });
    }
    if (password.length < 8) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ success: false, message: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(409).json({ success: false, message: 'Un compte existe déjà avec cet email.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const { user, student } = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({ data: { email, passwordHash, role: 'STUDENT' } });
      let schoolId = null;
      const schoolName = req.body.schoolName || req.body.school || '';
      if (schoolName) {
        const school = await tx.school.findFirst({ where: { name: { contains: schoolName } } });
        schoolId = school?.id || null;
      }
      const newStudent = await tx.student.create({
        data: {
          userId: newUser.id,
          firstName,
          lastName,
          filiere,
          niveau,
          schoolId,
          preferredOpportunityType,
          preferredWorkMode,
          preferredSectors,
        },
      });
      return { user: newUser, student: newStudent };
    });

    if (companyIds) {
      try {
        const ids = companyIds.split(',').map((s) => Number(s.trim())).filter(Boolean);
        await Promise.all(
          ids.map((companyId) =>
            prisma.followedCompany
              .upsert({
                where: { studentId_companyId: { studentId: student.id, companyId } },
                create: { studentId: student.id, companyId },
                update: {},
              })
              .catch((e) => console.warn(`Entreprise suivie ignorée (id ${companyId} invalide):`, e.message))
          )
        );
      } catch (e) {
        console.warn('Erreur non bloquante lors du suivi des entreprises:', e.message);
      }
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });
    setRefreshCookie(res, refreshToken);

    res.status(201).json({
      success: true,
      message: 'Compte créé avec succès.',
      data: { user: { id: user.id, email: user.email, role: user.role }, accessToken },
    });

    // --- Upload + analyse IA du CV en tâche de fond (si un fichier a été fourni) ---
    if (req.file) {
      try {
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
          userId: user.id,
          type: 'CV_ANALYZED',
          title: 'Analyse de CV terminée',
          message: `Votre CV a été analysé par l'IA. Score obtenu : ${analysis.score}/100.`,
          link: '/student/cv-analysis',
        });
      } catch (aiErr) {
        console.error('Erreur analyse IA (onboarding):', aiErr.message);
      }
    }
  } catch (err) {
    console.error('Erreur registerStudentOnboarding:', err);
    if (req.file) fs.unlinkSync(req.file.path);
    const detail = process.env.NODE_ENV !== 'production' ? `: ${err.message}` : '';
    return res.status(500).json({ success: false, message: `Erreur serveur lors de la création du compte${detail}` });
  }
}

/**
 * POST /api/auth/register/school-onboarding
 * body JSON: { email, password, name, institutionType, city, website,
 *   departments: string[], partnerCompanyIds: number[] }
 *
 * Finalise l'onboarding école en une seule requête (étape 4 "Authentification"
 * de la maquette) : crée le compte, les départements sélectionnés, et les
 * partenariats avec les entreprises choisies à l'étape 3.
 */
async function registerSchoolOnboarding(req, res) {
  try {
    const { email, password, name, institutionType, city, website, departments, partnerCompanyIds } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: 'Email, mot de passe et nom de l\'université sont requis.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Un compte existe déjà avec cet email.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const { user, school } = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({ data: { email, passwordHash, role: 'SCHOOL' } });
      const newSchool = await tx.school.create({
        data: { userId: newUser.id, name, institutionType, city, website },
      });

      if (Array.isArray(departments) && departments.length > 0) {
        await tx.department.createMany({
          data: departments.map((deptName) => ({ name: deptName, schoolId: newSchool.id })),
        });
      }

      return { user: newUser, school: newSchool };
    });

    if (Array.isArray(partnerCompanyIds) && partnerCompanyIds.length > 0) {
      try {
        await Promise.all(
          partnerCompanyIds.map((companyId) =>
            prisma.schoolPartner
              .upsert({
                where: { schoolId_companyId: { schoolId: school.id, companyId: Number(companyId) } },
                create: { schoolId: school.id, companyId: Number(companyId) },
                update: {},
              })
              .catch((e) => console.warn(`Partenaire ignoré (id ${companyId} invalide):`, e.message))
          )
        );
      } catch (e) {
        console.warn('Erreur non bloquante lors du suivi des partenaires:', e.message);
      }
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    });
    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      success: true,
      message: 'Compte université créé avec succès.',
      data: { user: { id: user.id, email: user.email, role: user.role }, accessToken },
    });
  } catch (err) {
    console.error('Erreur registerSchoolOnboarding:', err);
    const detail = process.env.NODE_ENV !== 'production' ? `: ${err.message}` : '';
    return res.status(500).json({ success: false, message: `Erreur serveur lors de la création du compte${detail}` });
  }
}

module.exports = { register, login, refresh, logout, me, registerStudentOnboarding, registerSchoolOnboarding };