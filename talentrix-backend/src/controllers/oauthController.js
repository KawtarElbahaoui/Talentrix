const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const STATE_SECRET = process.env.JWT_ACCESS_SECRET || 'talentrix-state-secret';

const PROVIDERS = {
  google: {
    authorization: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    userinfo: 'https://openidconnect.googleapis.com/v1/userinfo',
    scope: 'openid email profile',
  },
  linkedin: {
    authorization: 'https://www.linkedin.com/oauth/v2/authorization',
    token: 'https://www.linkedin.com/oauth/v2/accessToken',
    userinfo: 'https://api.linkedin.com/v2/userinfo',
    scope: 'openid profile email',
  },
};

function configFor(provider) {
  const p = String(provider || '').toLowerCase();
  if (!PROVIDERS[p]) throw new Error('OAuth provider non supporté.');
  return { key: p, ...PROVIDERS[p] };
}

function signState(payload) {
  return jwt.sign({ ...payload, nonce: crypto.randomBytes(16).toString('hex') }, STATE_SECRET, { expiresIn: '10m' });
}

function verifyState(state) {
  return jwt.verify(state, STATE_SECRET);
}

function encodeOnboarding(value) {
  if (!value) return '';
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

function decodeOnboarding(value) {
  if (!value) return null;
  try { return JSON.parse(Buffer.from(value, 'base64url').toString('utf8')); } catch { return null; }
}

async function oauthStart(req, res) {
  try {
    const provider = configFor(req.params.provider);
    const clientId = provider.key === 'google' ? process.env.GOOGLE_CLIENT_ID : process.env.LINKEDIN_CLIENT_ID;
    const redirectUri = provider.key === 'google' ? process.env.GOOGLE_REDIRECT_URI : process.env.LINKEDIN_REDIRECT_URI;
    if (!clientId || !redirectUri) {
      return res.status(503).json({ success: false, message: `OAuth ${provider.key} n'est pas configuré. Ajoutez les variables ${provider.key === 'google' ? 'GOOGLE' : 'LINKEDIN'}_CLIENT_ID/SECRET/REDIRECT_URI dans .env.` });
    }

    const onboarding = decodeOnboarding(req.query.data);
    const role = req.query.role && ['STUDENT', 'COMPANY', 'SCHOOL'].includes(req.query.role) ? req.query.role : undefined;
    const state = signState({ provider: provider.key, role, onboarding });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: provider.scope,
      state,
    });
    return res.redirect(`${provider.authorization}?${params.toString()}`);
  } catch (err) {
    console.error('OAuth start error:', err);
    return res.status(400).json({ success: false, message: err.message });
  }
}

async function exchangeCode(provider, code) {
  const clientId = provider.key === 'google' ? process.env.GOOGLE_CLIENT_ID : process.env.LINKEDIN_CLIENT_ID;
  const clientSecret = provider.key === 'google' ? process.env.GOOGLE_CLIENT_SECRET : process.env.LINKEDIN_CLIENT_SECRET;
  const redirectUri = provider.key === 'google' ? process.env.GOOGLE_REDIRECT_URI : process.env.LINKEDIN_REDIRECT_URI;
  const body = new URLSearchParams({ grant_type: 'authorization_code', code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri });
  const response = await fetch(provider.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  const json = await response.json();
  if (!response.ok || !json.access_token) throw new Error(json.error_description || json.error || 'Impossible d’obtenir le token OAuth.');
  return json.access_token;
}

async function fetchIdentity(provider, accessToken) {
  const response = await fetch(provider.userinfo, { headers: { Authorization: `Bearer ${accessToken}` } });
  const json = await response.json();
  if (!response.ok) throw new Error(json.message || 'Impossible de récupérer le profil OAuth.');
  if (provider.key === 'google') {
    return { subject: json.sub, email: json.email, firstName: json.given_name || '', lastName: json.family_name || '', avatarUrl: json.picture || null };
  }
  return { subject: json.sub, email: json.email, firstName: json.given_name || '', lastName: json.family_name || '', avatarUrl: json.picture || null };
}

async function applyOnboarding(tx, user, role, onboarding) {
  if (!onboarding) return;
  if (role === 'STUDENT') {
    const schoolName = onboarding.schoolName || onboarding.school || '';
    let schoolId = null;
    if (schoolName) {
      const school = await tx.school.findFirst({ where: { name: { contains: schoolName } } });
      schoolId = school?.id || null;
    }
    const existing = await tx.student.findUnique({ where: { userId: user.id } });
    const student = existing || await tx.student.create({ data: {
      userId: user.id,
      firstName: onboarding.firstName || user.email.split('@')[0],
      lastName: onboarding.lastName || 'Talentrix',
      filiere: onboarding.filiere || onboarding.fieldOfStudy || null,
      niveau: onboarding.level || onboarding.niveau || null,
      schoolId,
      preferredOpportunityType: onboarding.preferredOpportunityType || onboarding.opportunityType || null,
      preferredWorkMode: onboarding.preferredWorkMode || onboarding.workMode || null,
      preferredSectors: onboarding.preferredSectors || null,
    } });
    if (existing) await tx.student.update({ where: { id: existing.id }, data: {
      firstName: onboarding.firstName || existing.firstName,
      lastName: onboarding.lastName || existing.lastName,
      filiere: onboarding.filiere || existing.filiere,
      niveau: onboarding.level || existing.niveau,
      schoolId: schoolId || existing.schoolId,
      preferredOpportunityType: onboarding.preferredOpportunityType || existing.preferredOpportunityType,
      preferredWorkMode: onboarding.preferredWorkMode || existing.preferredWorkMode,
      preferredSectors: onboarding.preferredSectors || existing.preferredSectors,
    } });
    const ids = String(onboarding.companyIds || '').split(',').map(Number).filter(Boolean);
    for (const companyId of ids) {
      await tx.followedCompany.upsert({ where: { studentId_companyId: { studentId: student.id, companyId } }, create: { studentId: student.id, companyId }, update: {} }).catch(() => {});
    }
  }

  if (role === 'COMPANY') {
    const company = await tx.company.findUnique({ where: { userId: user.id } });
    const data = {
      name: onboarding.name || onboarding.companyName || 'Entreprise Talentrix',
      sector: onboarding.sector || null,
      website: onboarding.website || null,
      address: onboarding.city || onboarding.address || null,
      description: onboarding.description || null,
    };
    const current = company || await tx.company.create({ data: { userId: user.id, ...data } });
    if (company) await tx.company.update({ where: { id: company.id }, data });
    if (onboarding.offerTitle && onboarding.offerDescription) {
      await tx.offer.create({ data: {
        companyId: current.id,
        title: onboarding.offerTitle,
        description: onboarding.offerDescription,
        requiredSkills: Array.isArray(onboarding.skills) ? onboarding.skills.join(', ') : String(onboarding.skills || ''),
        opportunityType: ['STAGE','PFE','EMPLOI','MISSION'].includes(onboarding.opportunityType) ? onboarding.opportunityType : 'STAGE',
        location: onboarding.city || null,
        workMode: onboarding.workMode || null,
        salary: onboarding.salary ? `${onboarding.salary} DH/mois` : null,
        duration: onboarding.duration || null,
        status: 'PUBLISHED',
      } });
    }
    const ids = Array.isArray(onboarding.selectedCandidateIds) ? onboarding.selectedCandidateIds.map(Number).filter(Boolean) : [];
    for (const studentId of ids) {
      await tx.companyCandidateSelection.upsert({ where: { companyId_studentId: { companyId: current.id, studentId } }, create: { companyId: current.id, studentId }, update: {} }).catch(() => {});
    }
  }

  if (role === 'SCHOOL') {
    const school = await tx.school.findUnique({ where: { userId: user.id } });
    const data = { name: onboarding.name || onboarding.schoolName || 'Établissement Talentrix', institutionType: onboarding.institutionType || null, city: onboarding.city || null, website: onboarding.website || null };
    const current = school || await tx.school.create({ data: { userId: user.id, ...data } });
    if (school) await tx.school.update({ where: { id: school.id }, data });
    if (Array.isArray(onboarding.departments) && onboarding.departments.length) {
      await tx.department.deleteMany({ where: { schoolId: current.id } });
      await tx.department.createMany({ data: onboarding.departments.map((name) => ({ name, schoolId: current.id })) });
    }
  }
}

async function oauthCallback(req, res) {
  try {
    const provider = configFor(req.params.provider);
    const { code, state, error } = req.query;
    if (error) throw new Error(`OAuth refusé: ${error}`);
    if (!code || !state) throw new Error('Réponse OAuth incomplète.');
    const stateData = verifyState(state);
    if (stateData.provider !== provider.key) throw new Error('État OAuth invalide.');

    const accessTokenProvider = await exchangeCode(provider, code);
    const identity = await fetchIdentity(provider, accessTokenProvider);
    if (!identity.email) throw new Error('Le fournisseur OAuth n’a pas renvoyé d’adresse e-mail.');

    const role = stateData.role || 'STUDENT';
    const onboarding = stateData.onboarding || null;
    let user = await prisma.user.findFirst({ where: { OR: [{ oauthProvider: provider.key, oauthSubject: identity.subject }, { email: identity.email }] } });

    if (!user) {
      const randomPassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12);
      user = await prisma.user.create({ data: {
        email: identity.email,
        passwordHash: randomPassword,
        role,
        oauthProvider: provider.key,
        oauthSubject: identity.subject,
        avatarUrl: identity.avatarUrl,
        isVerified: true,
      } });
    } else {
      user = await prisma.user.update({ where: { id: user.id }, data: {
        oauthProvider: provider.key,
        oauthSubject: identity.subject,
        avatarUrl: identity.avatarUrl || user.avatarUrl,
        isVerified: true,
        lastLoginAt: new Date(),
        role: onboarding?.role && ['STUDENT','COMPANY','SCHOOL'].includes(onboarding.role) ? onboarding.role : user.role,
      } });
    }

    await prisma.$transaction(async (tx) => {
      const roleNow = user.role;
      if (roleNow === 'STUDENT' && !await tx.student.findUnique({ where: { userId: user.id } })) {
        await tx.student.create({ data: { userId: user.id, firstName: identity.firstName || 'Student', lastName: identity.lastName || 'Talentrix' } });
      }
      if (roleNow === 'COMPANY' && !await tx.company.findUnique({ where: { userId: user.id } })) {
        await tx.company.create({ data: { userId: user.id, name: onboarding?.name || identity.firstName || 'Company Talentrix' } });
      }
      if (roleNow === 'SCHOOL' && !await tx.school.findUnique({ where: { userId: user.id } })) {
        await tx.school.create({ data: { userId: user.id, name: onboarding?.name || 'School Talentrix' } });
      }
      await applyOnboarding(tx, user, roleNow, onboarding);
    });

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    const access = generateAccessToken(user);
    const refresh = generateRefreshToken(user);
    await prisma.refreshToken.create({ data: { token: refresh, userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } });

    const destination = `${FRONTEND_URL.replace(/\/$/, '')}/oauth/callback#accessToken=${encodeURIComponent(access)}&role=${encodeURIComponent(user.role)}`;
    return res.redirect(destination);
  } catch (err) {
    console.error('OAuth callback error:', err);
    const destination = `${FRONTEND_URL.replace(/\/$/, '')}/login?oauthError=${encodeURIComponent(err.message)}`;
    return res.redirect(destination);
  }
}

module.exports = { oauthStart, oauthCallback, encodeOnboarding };
