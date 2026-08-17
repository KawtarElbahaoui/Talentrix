const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Entreprises reprises de tes maquettes (les_pages.docx) pour peupler
// correctement les écrans de sélection (onboarding étudiant/école) et les
// recommandations IA. Chacune nécessite un compte utilisateur (contrainte du schéma).
const DEMO_COMPANIES = [
  { email: 'capgemini@talentrix.demo', name: 'Capgemini Maroc', sector: 'Conseil & Tech', description: 'Leader mondial en conseil, technologie et transformation digitale.' },
  { email: 'cgi@talentrix.demo', name: 'CGI', sector: 'Services IT', description: 'Services numériques et conseil en technologies de l\'information.' },
  { email: 'orange@talentrix.demo', name: 'Orange Maroc', sector: 'Télécommunications', description: 'Opérateur télécom leader au Maroc.' },
  { email: 'ocp@talentrix.demo', name: 'OCP Group', sector: 'Mines & Chimie', description: 'Leader mondial des solutions phosphatées.' },
  { email: 'ibm@talentrix.demo', name: 'IBM', sector: 'Technologie', description: 'Solutions cloud, IA et infrastructure d\'entreprise.' },
  { email: 'microsoft@talentrix.demo', name: 'Microsoft', sector: 'Technologie', description: 'Cloud, logiciels et intelligence artificielle.' },
  { email: 'cisco@talentrix.demo', name: 'Cisco', sector: 'Networking', description: 'Solutions réseaux et cybersécurité.' },
  { email: 'leyton@talentrix.demo', name: 'Leyton', sector: 'Finance & Conseil', description: 'Conseil en innovation et financement de projets.' },
  { email: 'dxc@talentrix.demo', name: 'DXC Technology', sector: 'Services IT', description: 'Services et infrastructures IT à l\'échelle mondiale.' },
];

async function resetDatabase() {
  // Supprime toutes les données existantes dans l'ordre compatible avec les
  // contraintes de clé étrangère, pour que le seed soit rejouable à volonté
  // sans erreur "unique constraint" sur les emails de démo.
  await prisma.notification.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.savedOffer.deleteMany();
  await prisma.followedCompany.deleteMany();
  await prisma.companyCandidateSelection.deleteMany();
  await prisma.schoolPartner.deleteMany();
  await prisma.interview.deleteMany();
  await prisma.application.deleteMany();
  await prisma.cV.deleteMany();
  await prisma.offer.deleteMany();
  await prisma.department.deleteMany();
  await prisma.student.deleteMany();
  await prisma.company.deleteMany();
  await prisma.school.deleteMany();
  await prisma.user.deleteMany();
}

async function main() {
  await resetDatabase();
  const passwordHash = await bcrypt.hash('Password123!', 12);

  // --- École ---
  const schoolUser = await prisma.user.create({
    data: {
      email: 'ensa@talentrix.demo',
      passwordHash,
      role: 'SCHOOL',
      school: {
        create: {
          name: 'ENSA Berrechid',
          institutionType: "École d'Ingénieurs",
          city: 'Berrechid',
          website: 'ensa-berrechid.ac.ma',
          departments: {
            create: [
              { name: 'Génie Informatique' },
              { name: 'Génie Logiciel' },
              { name: 'Big Data' },
              { name: 'Génie Électrique' },
              { name: 'Mécatronique' },
              { name: 'Génie Aéronautique' },
            ],
          },
        },
      },
    },
  });

  // --- Entreprise principale de démo ---
  const companyUser = await prisma.user.create({
    data: {
      email: 'entreprise@talentrix.demo',
      passwordHash,
      role: 'COMPANY',
      company: {
        create: {
          name: 'Groupe Al Omrane',
          sector: 'Immobilier / IT',
          description: "Division Systèmes d'Information",
        },
      },
    },
    include: { company: true },
  });

  // --- Entreprises partenaires (pour peupler les écrans de sélection) ---
  const createdCompanies = [];
  for (const c of DEMO_COMPANIES) {
    const u = await prisma.user.create({
      data: {
        email: c.email,
        passwordHash,
        role: 'COMPANY',
        company: { create: { name: c.name, sector: c.sector, description: c.description } },
      },
      include: { company: true },
    });
    createdCompanies.push(u.company);
  }

  // --- Étudiant ---
  const school = await prisma.school.findUnique({ where: { userId: schoolUser.id } });
  await prisma.user.create({
    data: {
      email: 'etudiant@talentrix.demo',
      passwordHash,
      role: 'STUDENT',
      student: {
        create: {
          firstName: 'Kawtar',
          lastName: 'Demo',
          filiere: 'Génie Informatique',
          niveau: '4ème Année',
          schoolId: school.id,
        },
      },
    },
  });

  // --- Offres de stage (plusieurs, pour des recommandations IA variées) ---
  await prisma.offer.create({
    data: {
      companyId: companyUser.company.id,
      title: 'Stage développeur Full-Stack (React/Node.js)',
      opportunityType: 'STAGE',
      description: "Participer au développement d'une plateforme interne de gestion documentaire.",
      requiredSkills: 'React, Node.js, MySQL, Git',
      location: 'Casablanca',
      workMode: 'Hybride',
      salary: '4 500 DH/mois',
      duration: '6 Mois',
      status: 'PUBLISHED',
    },
  });

  const [capgemini, cgi, orange] = createdCompanies;
  await prisma.offer.create({
    data: {
      companyId: capgemini.id,
      title: 'Développeur Full-Stack Stagiaire',
      opportunityType: 'STAGE',
      description: "Rejoignez l'équipe de transformation digitale Capgemini pour concevoir des applications web modernes.",
      requiredSkills: 'React, TypeScript, Node.js, Git',
      location: 'Casablanca',
      workMode: 'Hybride',
      salary: '4 500 DH/mois',
      duration: '6 Mois',
      status: 'PUBLISHED',
    },
  });
  await prisma.offer.create({
    data: {
      companyId: cgi.id,
      title: 'Data Science PFE',
      opportunityType: 'PFE',
      description: "Projet de fin d'études autour de l'analyse prédictive et du machine learning.",
      requiredSkills: 'Python, ML, TensorFlow, SQL',
      location: 'Casablanca',
      workMode: 'Présentiel',
      salary: '6 000 DH/mois',
      duration: '5 Mois',
      status: 'PUBLISHED',
    },
  });
  await prisma.offer.create({
    data: {
      companyId: orange.id,
      title: 'Mission Data Science',
      opportunityType: 'MISSION',
      description: "Analyse de données télécoms pour l'équipe analytics.",
      requiredSkills: 'Python, ML, SQL',
      location: 'Rabat',
      workMode: 'Télétravail',
      salary: '5 000 DH/mois',
      duration: '3 Mois',
      status: 'PUBLISHED',
    },
  });

  console.log('✅ Seed terminé. Comptes de démo (mot de passe: Password123!):');
  console.log('   - ecole:      ensa@talentrix.demo');
  console.log('   - entreprise: entreprise@talentrix.demo');
  console.log('   - etudiant:   etudiant@talentrix.demo');
  console.log(`   - + ${DEMO_COMPANIES.length} entreprises partenaires créées (Capgemini, CGI, Orange, OCP, IBM, Microsoft, Cisco, Leyton, DXC)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
