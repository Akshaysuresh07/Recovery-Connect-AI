// ===========================================
// RecoveryConnect AI — Database Seeder
// ===========================================
// Creates default test users and active sessions for all roles:
// 1. INDIVIDUAL (Patient)
// 2. CAREGIVER
// 3. GUEST

import { PrismaClient, UserRole, PersonaType, SessionStatus, MessageRole, SafetyFlag } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seeder] Starting database seed for all user roles...');

  // 1. Patient / Individual User
  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@recoveryconnect.ai' },
    update: {},
    create: {
      email: 'patient@recoveryconnect.ai',
      role: UserRole.INDIVIDUAL,
      displayName: 'Alex - Individual Patient',
      consentGiven: true,
      consentDate: new Date(),
    },
  });
  console.log(`[Seeder] Created Patient User: ${patientUser.displayName} (${patientUser.id})`);

  // 2. Caregiver User
  const caregiverUser = await prisma.user.upsert({
    where: { email: 'caregiver@recoveryconnect.ai' },
    update: {},
    create: {
      email: 'caregiver@recoveryconnect.ai',
      role: UserRole.CAREGIVER,
      displayName: 'Sarah - Family Caregiver',
      consentGiven: true,
      consentDate: new Date(),
    },
  });
  console.log(`[Seeder] Created Caregiver User: ${caregiverUser.displayName} (${caregiverUser.id})`);

  // 3. Guest User
  const guestUser = await prisma.user.upsert({
    where: { email: 'guest@recoveryconnect.ai' },
    update: {},
    create: {
      email: 'guest@recoveryconnect.ai',
      role: UserRole.GUEST,
      displayName: 'Anonymous Guest User',
      consentGiven: true,
      consentDate: new Date(),
    },
  });
  console.log(`[Seeder] Created Guest User: ${guestUser.displayName} (${guestUser.id})`);

  // ---- Create Sample Initial Sessions ----

  // Patient Initial Session
  const patientSession = await prisma.session.create({
    data: {
      userId: patientUser.id,
      personaType: PersonaType.INDIVIDUAL,
      status: SessionStatus.ACTIVE,
      crisisLevel: 2,
      messages: {
        create: [
          {
            role: MessageRole.ASSISTANT,
            content: "Hello Alex, I am RecoveryConnect AI. I'm right here with you. Take a slow, quiet breath. How are you feeling right now?",
            safetyFlag: SafetyFlag.CLEAR,
            latencyMs: 14,
          },
        ],
      },
    },
  });
  console.log(`[Seeder] Created Sample Patient Session (${patientSession.id})`);

  // Caregiver Initial Session
  const caregiverSession = await prisma.session.create({
    data: {
      userId: caregiverUser.id,
      personaType: PersonaType.CAREGIVER,
      status: SessionStatus.ACTIVE,
      crisisLevel: 4,
      messages: {
        create: [
          {
            role: MessageRole.ASSISTANT,
            content: "I am your AI Caregiver Assistant. You don't have to figure this out alone. Speak naturally or select a scenario for exact scripts & safety steps.",
            safetyFlag: SafetyFlag.CLEAR,
            latencyMs: 12,
          },
        ],
      },
    },
  });
  console.log(`[Seeder] Created Sample Caregiver Session (${caregiverSession.id})`);

  console.log('[Seeder] Database seeding completed successfully for all roles!');
}

main()
  .catch((e) => {
    console.error('[Seeder] Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
