import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import {
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_INBOX_MESSAGES,
  SEED_LEADERSHIP,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILLS,
  SEED_THEME,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Muskan Kumari Portfolio PostgreSQL database...");

  await prisma.profile.upsert({
    where: { id: "primary" },
    update: {},
    create: SEED_PROFILE,
  });

  await prisma.themeSettings.upsert({
    where: { id: "primary" },
    update: {},
    create: {
      ...SEED_THEME,
      visibleSections: JSON.stringify(SEED_THEME.visibleSections),
    },
  });

  await prisma.githubSyncConfig.upsert({
    where: { id: "primary" },
    update: {},
    create: {
      id: "primary",
      githubUsername: process.env.GITHUB_USERNAME || "Musskan1207",
      autoSyncEnabled: true,
      syncIntervalMinutes: 60,
      includeForks: false,
      excludedRepos: "[]",
      lastSyncStatus: "never",
      lastSyncMessage: "Not synced yet",
    },
  });

  for (const project of SEED_PROJECTS) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: {
        ...project,
        highlights: JSON.stringify(project.highlights),
        techStack: JSON.stringify(project.techStack),
      },
    });
  }

  if ((await prisma.experience.count()) === 0) {
    for (const exp of SEED_EXPERIENCES) {
      await prisma.experience.create({
        data: {
          ...exp,
          highlights: JSON.stringify(exp.highlights),
        },
      });
    }
  }

  if ((await prisma.education.count()) === 0) {
    for (const edu of SEED_EDUCATION) {
      await prisma.education.create({ data: edu });
    }
  }

  if ((await prisma.skillCategory.count()) === 0) {
    for (const skill of SEED_SKILLS) {
      await prisma.skillCategory.create({
        data: {
          ...skill,
          items: JSON.stringify(skill.items),
        },
      });
    }
  }

  if ((await prisma.certification.count()) === 0) {
    for (const cert of SEED_CERTIFICATIONS) {
      await prisma.certification.create({ data: cert });
    }
  }

  if ((await prisma.leadership.count()) === 0) {
    for (const item of SEED_LEADERSHIP) {
      await prisma.leadership.create({ data: item });
    }
  }

  if ((await prisma.inboxMessage.count()) === 0) {
    for (const msg of SEED_INBOX_MESSAGES) {
      await prisma.inboxMessage.create({ data: msg });
    }
  }

  const adminEmail = (process.env.ADMIN_EMAIL || SEED_PROFILE.email).toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "MuskanAdmin@2026";
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: hashPassword(adminPassword),
      name: SEED_PROFILE.name,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
