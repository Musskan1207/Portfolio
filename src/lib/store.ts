import { hashPassword, verifyPassword } from "./auth";
import { getPrismaClient, isPostgresConfigured } from "./prisma";
import {
  DEFAULT_VISIBLE_SECTIONS,
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_INBOX_MESSAGES,
  SEED_LEADERSHIP,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_SKILLS,
  SEED_THEME,
} from "./seed-data";
import { getLocalSqliteDb, newId } from "./sqlite-fallback";
import type {
  CardStyle,
  CertificationData,
  EducationData,
  ExperienceData,
  FontPairing,
  GithubSyncConfigData,
  GithubSyncLogData,
  InboxMessageData,
  InboxStatus,
  LeadershipData,
  PortfolioSnapshot,
  ProfileData,
  ProjectData,
  SkillCategoryData,
  ThemePresetId,
  ThemeSettingsData,
  VisibleSections,
} from "./types";

function safeParseArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function safeParseVisibleSections(raw: unknown): VisibleSections {
  if (typeof raw === "object" && raw !== null) {
    return { ...DEFAULT_VISIBLE_SECTIONS, ...(raw as Partial<VisibleSections>) };
  }
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw) as Partial<VisibleSections>;
      return { ...DEFAULT_VISIBLE_SECTIONS, ...parsed };
    } catch {
      return DEFAULT_VISIBLE_SECTIONS;
    }
  }
  return DEFAULT_VISIBLE_SECTIONS;
}

function toIso(val: unknown): string {
  if (val instanceof Date) return val.toISOString();
  if (typeof val === "string") return val;
  return new Date().toISOString();
}

function toOptionalIso(val: unknown): string | null {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === "string") return val;
  return null;
}

function mapProject(row: Record<string, unknown>): ProjectData {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    year: String(row.year),
    category: String(row.category),
    summary: String(row.summary),
    highlights: safeParseArray(row.highlights),
    techStack: safeParseArray(row.techStack),
    githubUrl: row.githubUrl ? String(row.githubUrl) : null,
    demoUrl: row.demoUrl ? String(row.demoUrl) : null,
    screenshotUrl: row.screenshotUrl ? String(row.screenshotUrl) : null,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sortOrder: Number(row.sortOrder ?? 0),
    source: row.source === "github" ? "github" : "manual",
    githubRepoId: row.githubRepoId !== null && row.githubRepoId !== undefined ? Number(row.githubRepoId) : null,
    githubFullName: row.githubFullName ? String(row.githubFullName) : null,
    githubStars: Number(row.githubStars ?? 0),
    githubForks: Number(row.githubForks ?? 0),
    githubLanguage: row.githubLanguage ? String(row.githubLanguage) : null,
    githubUpdatedAt: toOptionalIso(row.githubUpdatedAt),
    isFork: Boolean(row.isFork),
    customTitleOverride: row.customTitleOverride ? String(row.customTitleOverride) : null,
    customSummaryOverride: row.customSummaryOverride ? String(row.customSummaryOverride) : null,
    lastSyncedAt: toOptionalIso(row.lastSyncedAt),
    createdAt: toIso(row.createdAt),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapTheme(row: Record<string, unknown>): ThemeSettingsData {
  return {
    id: String(row.id),
    preset: (String(row.preset) as ThemePresetId) || "light",
    primaryAccent: String(row.primaryAccent),
    secondaryAccent: String(row.secondaryAccent),
    backgroundSurface: String(row.backgroundSurface),
    cardSurface: String(row.cardSurface),
    textPrimary: String(row.textPrimary),
    cardStyle: (String(row.cardStyle) as CardStyle) || "bordered",
    fontPairing: (String(row.fontPairing) as FontPairing) || "editorial",
    visibleSections: safeParseVisibleSections(row.visibleSections),
    updatedAt: toIso(row.updatedAt),
  };
}

function mapProfile(row: Record<string, unknown>): ProfileData {
  return {
    id: String(row.id),
    name: String(row.name),
    headline: String(row.headline),
    roleBadge: String(row.roleBadge),
    location: String(row.location),
    email: String(row.email),
    phone: String(row.phone),
    summary: String(row.summary),
    githubUrl: String(row.githubUrl),
    linkedinUrl: String(row.linkedinUrl),
    resumeUrl: String(row.resumeUrl),
    avatarUrl: String(row.avatarUrl ?? ""),
    availabilityText: String(row.availabilityText ?? ""),
    updatedAt: toIso(row.updatedAt),
  };
}

let pgEnsurePromise: Promise<void> | null = null;

async function ensurePostgresSeeded(): Promise<void> {
  if (pgEnsurePromise) return pgEnsurePromise;
  pgEnsurePromise = (async () => {
    const prisma = getPrismaClient();
    const existing = await prisma.profile.findUnique({ where: { id: "primary" } });
    if (existing) return;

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
        lastSyncMessage: "Ready to sync with GitHub API",
      },
    });
    for (const p of SEED_PROJECTS) {
      await prisma.project.upsert({
        where: { slug: p.slug },
        update: {},
        create: {
          ...p,
          highlights: JSON.stringify(p.highlights),
          techStack: JSON.stringify(p.techStack),
        },
      });
    }
    if ((await prisma.experience.count()) === 0) {
      for (const exp of SEED_EXPERIENCES) {
        await prisma.experience.create({
          data: { ...exp, highlights: JSON.stringify(exp.highlights) },
        });
      }
    }
    if ((await prisma.education.count()) === 0) {
      for (const edu of SEED_EDUCATION) {
        await prisma.education.create({ data: edu });
      }
    }
    if ((await prisma.skillCategory.count()) === 0) {
      for (const s of SEED_SKILLS) {
        await prisma.skillCategory.create({
          data: { ...s, items: JSON.stringify(s.items) },
        });
      }
    }
    if ((await prisma.certification.count()) === 0) {
      for (const c of SEED_CERTIFICATIONS) {
        await prisma.certification.create({ data: c });
      }
    }
    if ((await prisma.leadership.count()) === 0) {
      for (const l of SEED_LEADERSHIP) {
        await prisma.leadership.create({ data: l });
      }
    }
    if ((await prisma.inboxMessage.count()) === 0) {
      for (const m of SEED_INBOX_MESSAGES) {
        await prisma.inboxMessage.create({ data: m });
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
  })().catch((err) => {
    pgEnsurePromise = null;
    throw err;
  });
  return pgEnsurePromise;
}

export async function getPortfolioSnapshot(options?: {
  includeUnpublished?: boolean;
}): Promise<PortfolioSnapshot> {
  const includeUnpublished = options?.includeUnpublished ?? false;

  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const [
      profile,
      theme,
      projects,
      experiences,
      education,
      skills,
      certifications,
      leadership,
      githubConfig,
    ] = await Promise.all([
      prisma.profile.findUniqueOrThrow({ where: { id: "primary" } }),
      prisma.themeSettings.findUniqueOrThrow({ where: { id: "primary" } }),
      prisma.project.findMany({
        where: includeUnpublished ? undefined : { published: true },
        orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.experience.findMany({
        where: includeUnpublished ? undefined : { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.education.findMany({
        where: includeUnpublished ? undefined : { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.skillCategory.findMany({
        where: includeUnpublished ? undefined : { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.certification.findMany({
        where: includeUnpublished ? undefined : { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.leadership.findMany({
        where: includeUnpublished ? undefined : { published: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
      prisma.githubSyncConfig.findUniqueOrThrow({ where: { id: "primary" } }),
    ]);

    return {
      profile: mapProfile(profile as unknown as Record<string, unknown>),
      theme: mapTheme(theme as unknown as Record<string, unknown>),
      projects: projects.map((p) => mapProject(p as unknown as Record<string, unknown>)),
      experiences: experiences.map((e) => ({
        id: e.id,
        role: e.role,
        organization: e.organization,
        location: e.location,
        period: e.period,
        description: e.description,
        highlights: safeParseArray(e.highlights),
        sortOrder: e.sortOrder,
        published: e.published,
      })),
      education: education.map((ed) => ({
        id: ed.id,
        degree: ed.degree,
        institution: ed.institution,
        location: ed.location,
        period: ed.period,
        scoreOrDetails: ed.scoreOrDetails,
        sortOrder: ed.sortOrder,
        published: ed.published,
      })),
      skills: skills.map((s) => ({
        id: s.id,
        category: s.category,
        items: safeParseArray(s.items),
        sortOrder: s.sortOrder,
        published: s.published,
      })),
      certifications: certifications.map((c) => ({
        id: c.id,
        title: c.title,
        issuer: c.issuer,
        year: c.year,
        credentialUrl: c.credentialUrl,
        badgeLabel: c.badgeLabel,
        sortOrder: c.sortOrder,
        published: c.published,
      })),
      leadership: leadership.map((l) => ({
        id: l.id,
        role: l.role,
        organization: l.organization,
        period: l.period,
        description: l.description,
        sortOrder: l.sortOrder,
        published: l.published,
      })),
      githubConfig: {
        id: githubConfig.id,
        githubUsername: githubConfig.githubUsername,
        autoSyncEnabled: githubConfig.autoSyncEnabled,
        syncIntervalMinutes: githubConfig.syncIntervalMinutes,
        includeForks: githubConfig.includeForks,
        excludedRepos: safeParseArray(githubConfig.excludedRepos),
        totalPublicRepos: githubConfig.totalPublicRepos,
        totalStars: githubConfig.totalStars,
        followers: githubConfig.followers,
        lastSyncAt: toOptionalIso(githubConfig.lastSyncAt),
        lastSyncStatus: githubConfig.lastSyncStatus,
        lastSyncMessage: githubConfig.lastSyncMessage,
      },
      storageDriver: "postgres",
    };
  }

  const db = getLocalSqliteDb();
  const profileRow = db.prepare("SELECT * FROM Profile WHERE id = 'primary'").get()!;
  const themeRow = db.prepare("SELECT * FROM ThemeSettings WHERE id = 'primary'").get()!;
  const ghRow = db.prepare("SELECT * FROM GithubSyncConfig WHERE id = 'primary'").get()!;
  const pubFilter = includeUnpublished ? "" : "WHERE published = 1";

  const projectRows = db
    .prepare(`SELECT * FROM Project ${pubFilter} ORDER BY featured DESC, sortOrder ASC, createdAt DESC`)
    .all();
  const expRows = db
    .prepare(`SELECT * FROM Experience ${pubFilter} ORDER BY sortOrder ASC, createdAt DESC`)
    .all();
  const eduRows = db
    .prepare(`SELECT * FROM Education ${pubFilter} ORDER BY sortOrder ASC, createdAt DESC`)
    .all();
  const skillRows = db
    .prepare(`SELECT * FROM SkillCategory ${pubFilter} ORDER BY sortOrder ASC, createdAt DESC`)
    .all();
  const certRows = db
    .prepare(`SELECT * FROM Certification ${pubFilter} ORDER BY sortOrder ASC, createdAt DESC`)
    .all();
  const leadRows = db
    .prepare(`SELECT * FROM Leadership ${pubFilter} ORDER BY sortOrder ASC, createdAt DESC`)
    .all();

  return {
    profile: mapProfile(profileRow),
    theme: mapTheme(themeRow),
    projects: projectRows.map(mapProject),
    experiences: expRows.map((e) => ({
      id: String(e.id),
      role: String(e.role),
      organization: String(e.organization),
      location: String(e.location ?? ""),
      period: String(e.period),
      description: String(e.description ?? ""),
      highlights: safeParseArray(e.highlights),
      sortOrder: Number(e.sortOrder ?? 0),
      published: Boolean(e.published),
    })),
    education: eduRows.map((ed) => ({
      id: String(ed.id),
      degree: String(ed.degree),
      institution: String(ed.institution),
      location: String(ed.location ?? ""),
      period: String(ed.period),
      scoreOrDetails: String(ed.scoreOrDetails ?? ""),
      sortOrder: Number(ed.sortOrder ?? 0),
      published: Boolean(ed.published),
    })),
    skills: skillRows.map((s) => ({
      id: String(s.id),
      category: String(s.category),
      items: safeParseArray(s.items),
      sortOrder: Number(s.sortOrder ?? 0),
      published: Boolean(s.published),
    })),
    certifications: certRows.map((c) => ({
      id: String(c.id),
      title: String(c.title),
      issuer: String(c.issuer),
      year: String(c.year),
      credentialUrl: c.credentialUrl ? String(c.credentialUrl) : null,
      badgeLabel: String(c.badgeLabel ?? "Verified"),
      sortOrder: Number(c.sortOrder ?? 0),
      published: Boolean(c.published),
    })),
    leadership: leadRows.map((l) => ({
      id: String(l.id),
      role: String(l.role),
      organization: String(l.organization),
      period: String(l.period),
      description: String(l.description ?? ""),
      sortOrder: Number(l.sortOrder ?? 0),
      published: Boolean(l.published),
    })),
    githubConfig: {
      id: String(ghRow.id),
      githubUsername: String(ghRow.githubUsername),
      autoSyncEnabled: Boolean(ghRow.autoSyncEnabled),
      syncIntervalMinutes: Number(ghRow.syncIntervalMinutes ?? 60),
      includeForks: Boolean(ghRow.includeForks),
      excludedRepos: safeParseArray(ghRow.excludedRepos),
      totalPublicRepos: Number(ghRow.totalPublicRepos ?? 0),
      totalStars: Number(ghRow.totalStars ?? 0),
      followers: Number(ghRow.followers ?? 0),
      lastSyncAt: toOptionalIso(ghRow.lastSyncAt),
      lastSyncStatus: String(ghRow.lastSyncStatus ?? "never"),
      lastSyncMessage: String(ghRow.lastSyncMessage ?? ""),
    },
    storageDriver: "sqlite-local",
  };
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string
): Promise<{ email: string; name: string } | null> {
  const email = emailInput.trim().toLowerCase();

  // Always allow configured env credentials directly if ADMIN_EMAIL & ADMIN_PASSWORD match
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envEmail && envPassword && email === envEmail && passwordInput === envPassword) {
    return { email, name: SEED_PROFILE.name };
  }

  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const user = await prisma.adminUser.findUnique({ where: { email } });
    if (!user) return null;
    if (!verifyPassword(passwordInput, user.passwordHash)) return null;
    return { email: user.email, name: user.name };
  }

  const db = getLocalSqliteDb();
  const row = db.prepare("SELECT * FROM AdminUser WHERE email = ?").get(email);
  if (!row) return null;
  if (!verifyPassword(passwordInput, String(row.passwordHash))) return null;
  return { email: String(row.email), name: String(row.name) };
}

export async function updateProfile(
  data: Partial<Omit<ProfileData, "id" | "updatedAt">>
): Promise<ProfileData> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const updated = await prisma.profile.update({
      where: { id: "primary" },
      data,
    });
    return mapProfile(updated as unknown as Record<string, unknown>);
  }
  const db = getLocalSqliteDb();
  const current = mapProfile(db.prepare("SELECT * FROM Profile WHERE id = 'primary'").get()!);
  const next = { ...current, ...data, updatedAt: now };
  db.prepare(
    `UPDATE Profile SET name=?, headline=?, roleBadge=?, location=?, email=?, phone=?, summary=?, githubUrl=?, linkedinUrl=?, resumeUrl=?, avatarUrl=?, availabilityText=?, updatedAt=? WHERE id='primary'`
  ).run(
    next.name,
    next.headline,
    next.roleBadge,
    next.location,
    next.email,
    next.phone,
    next.summary,
    next.githubUrl,
    next.linkedinUrl,
    next.resumeUrl,
    next.avatarUrl,
    next.availabilityText,
    now
  );
  return next;
}

export async function updateThemeSettings(
  data: Partial<Omit<ThemeSettingsData, "id" | "updatedAt">>
): Promise<ThemeSettingsData> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload: Record<string, unknown> = { ...data };
    if (data.visibleSections) {
      payload.visibleSections = JSON.stringify(data.visibleSections);
    }
    const updated = await prisma.themeSettings.update({
      where: { id: "primary" },
      data: payload,
    });
    return mapTheme(updated as unknown as Record<string, unknown>);
  }
  const db = getLocalSqliteDb();
  const current = mapTheme(db.prepare("SELECT * FROM ThemeSettings WHERE id = 'primary'").get()!);
  const next: ThemeSettingsData = {
    ...current,
    ...data,
    visibleSections: data.visibleSections
      ? { ...current.visibleSections, ...data.visibleSections }
      : current.visibleSections,
    updatedAt: now,
  };
  db.prepare(
    `UPDATE ThemeSettings SET preset=?, primaryAccent=?, secondaryAccent=?, backgroundSurface=?, cardSurface=?, textPrimary=?, cardStyle=?, fontPairing=?, visibleSections=?, updatedAt=? WHERE id='primary'`
  ).run(
    next.preset,
    next.primaryAccent,
    next.secondaryAccent,
    next.backgroundSurface,
    next.cardSurface,
    next.textPrimary,
    next.cardStyle,
    next.fontPairing,
    JSON.stringify(next.visibleSections),
    now
  );
  return next;
}

export async function createProject(
  input: Omit<
    ProjectData,
    | "id"
    | "createdAt"
    | "updatedAt"
    | "githubRepoId"
    | "githubFullName"
    | "githubStars"
    | "githubForks"
    | "githubLanguage"
    | "githubUpdatedAt"
    | "isFork"
    | "lastSyncedAt"
  >
): Promise<ProjectData> {
  const now = new Date().toISOString();
  const uniqueSlug = `${input.slug || input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${Math.random().toString(36).slice(2, 6)}`;

  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const created = await prisma.project.create({
      data: {
        slug: uniqueSlug,
        title: input.title,
        year: input.year,
        category: input.category,
        summary: input.summary,
        highlights: JSON.stringify(input.highlights),
        techStack: JSON.stringify(input.techStack),
        githubUrl: input.githubUrl,
        demoUrl: input.demoUrl,
        screenshotUrl: input.screenshotUrl,
        featured: input.featured,
        published: input.published,
        sortOrder: input.sortOrder,
        source: input.source,
        customTitleOverride: input.customTitleOverride,
        customSummaryOverride: input.customSummaryOverride,
      },
    });
    return mapProject(created as unknown as Record<string, unknown>);
  }

  const db = getLocalSqliteDb();
  const id = newId();
  db.prepare(
    `INSERT INTO Project (id, slug, title, year, category, summary, highlights, techStack, githubUrl, demoUrl, screenshotUrl, featured, published, sortOrder, source, customTitleOverride, customSummaryOverride, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    uniqueSlug,
    input.title,
    input.year,
    input.category,
    input.summary,
    JSON.stringify(input.highlights),
    JSON.stringify(input.techStack),
    input.githubUrl,
    input.demoUrl,
    input.screenshotUrl,
    input.featured ? 1 : 0,
    input.published ? 1 : 0,
    input.sortOrder,
    input.source,
    input.customTitleOverride,
    input.customSummaryOverride,
    now,
    now
  );
  return mapProject(db.prepare("SELECT * FROM Project WHERE id = ?").get(id)!);
}

export async function updateProject(
  id: string,
  data: Partial<Omit<ProjectData, "id" | "createdAt" | "updatedAt">>
): Promise<ProjectData> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload: Record<string, unknown> = { ...data };
    if (data.highlights) payload.highlights = JSON.stringify(data.highlights);
    if (data.techStack) payload.techStack = JSON.stringify(data.techStack);
    const updated = await prisma.project.update({ where: { id }, data: payload });
    return mapProject(updated as unknown as Record<string, unknown>);
  }

  const db = getLocalSqliteDb();
  const current = mapProject(db.prepare("SELECT * FROM Project WHERE id = ?").get(id)!);
  const next = { ...current, ...data, updatedAt: now };
  db.prepare(
    `UPDATE Project SET title=?, year=?, category=?, summary=?, highlights=?, techStack=?, githubUrl=?, demoUrl=?, screenshotUrl=?, featured=?, published=?, sortOrder=?, customTitleOverride=?, customSummaryOverride=?, updatedAt=? WHERE id=?`
  ).run(
    next.title,
    next.year,
    next.category,
    next.summary,
    JSON.stringify(next.highlights),
    JSON.stringify(next.techStack),
    next.githubUrl,
    next.demoUrl,
    next.screenshotUrl,
    next.featured ? 1 : 0,
    next.published ? 1 : 0,
    next.sortOrder,
    next.customTitleOverride,
    next.customSummaryOverride,
    now,
    id
  );
  return mapProject(db.prepare("SELECT * FROM Project WHERE id = ?").get(id)!);
}

export async function deleteProject(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    await getPrismaClient().project.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM Project WHERE id = ?").run(id);
}

// Generic CRUD helpers for CV sections (Experience, Education, Skills, Certifications, Leadership)
export async function upsertExperience(
  item: Partial<ExperienceData> & { id?: string }
): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload = {
      role: item.role ?? "",
      organization: item.organization ?? "",
      location: item.location ?? "",
      period: item.period ?? "",
      description: item.description ?? "",
      highlights: JSON.stringify(item.highlights ?? []),
      sortOrder: item.sortOrder ?? 0,
      published: item.published ?? true,
    };
    if (item.id) {
      await prisma.experience.update({ where: { id: item.id }, data: payload });
    } else {
      await prisma.experience.create({ data: payload });
    }
    return;
  }
  const db = getLocalSqliteDb();
  if (item.id) {
    db.prepare(
      `UPDATE Experience SET role=?, organization=?, location=?, period=?, description=?, highlights=?, sortOrder=?, published=?, updatedAt=? WHERE id=?`
    ).run(
      item.role ?? "",
      item.organization ?? "",
      item.location ?? "",
      item.period ?? "",
      item.description ?? "",
      JSON.stringify(item.highlights ?? []),
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      item.id
    );
  } else {
    db.prepare(
      `INSERT INTO Experience (id, role, organization, location, period, description, highlights, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      item.role ?? "",
      item.organization ?? "",
      item.location ?? "",
      item.period ?? "",
      item.description ?? "",
      JSON.stringify(item.highlights ?? []),
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      now
    );
  }
}

export async function deleteExperience(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await getPrismaClient().experience.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM Experience WHERE id = ?").run(id);
}

export async function upsertEducation(
  item: Partial<EducationData> & { id?: string }
): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload = {
      degree: item.degree ?? "",
      institution: item.institution ?? "",
      location: item.location ?? "",
      period: item.period ?? "",
      scoreOrDetails: item.scoreOrDetails ?? "",
      sortOrder: item.sortOrder ?? 0,
      published: item.published ?? true,
    };
    if (item.id) {
      await prisma.education.update({ where: { id: item.id }, data: payload });
    } else {
      await prisma.education.create({ data: payload });
    }
    return;
  }
  const db = getLocalSqliteDb();
  if (item.id) {
    db.prepare(
      `UPDATE Education SET degree=?, institution=?, location=?, period=?, scoreOrDetails=?, sortOrder=?, published=?, updatedAt=? WHERE id=?`
    ).run(
      item.degree ?? "",
      item.institution ?? "",
      item.location ?? "",
      item.period ?? "",
      item.scoreOrDetails ?? "",
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      item.id
    );
  } else {
    db.prepare(
      `INSERT INTO Education (id, degree, institution, location, period, scoreOrDetails, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      item.degree ?? "",
      item.institution ?? "",
      item.location ?? "",
      item.period ?? "",
      item.scoreOrDetails ?? "",
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      now
    );
  }
}

export async function deleteEducation(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await getPrismaClient().education.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM Education WHERE id = ?").run(id);
}

export async function upsertSkillCategory(
  item: Partial<SkillCategoryData> & { id?: string }
): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload = {
      category: item.category ?? "",
      items: JSON.stringify(item.items ?? []),
      sortOrder: item.sortOrder ?? 0,
      published: item.published ?? true,
    };
    if (item.id) {
      await prisma.skillCategory.update({ where: { id: item.id }, data: payload });
    } else {
      await prisma.skillCategory.create({ data: payload });
    }
    return;
  }
  const db = getLocalSqliteDb();
  if (item.id) {
    db.prepare(
      `UPDATE SkillCategory SET category=?, items=?, sortOrder=?, published=?, updatedAt=? WHERE id=?`
    ).run(
      item.category ?? "",
      JSON.stringify(item.items ?? []),
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      item.id
    );
  } else {
    db.prepare(
      `INSERT INTO SkillCategory (id, category, items, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      item.category ?? "",
      JSON.stringify(item.items ?? []),
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      now
    );
  }
}

export async function deleteSkillCategory(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await getPrismaClient().skillCategory.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM SkillCategory WHERE id = ?").run(id);
}

export async function upsertCertification(
  item: Partial<CertificationData> & { id?: string }
): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload = {
      title: item.title ?? "",
      issuer: item.issuer ?? "",
      year: item.year ?? "",
      credentialUrl: item.credentialUrl ?? null,
      badgeLabel: item.badgeLabel ?? "Verified",
      sortOrder: item.sortOrder ?? 0,
      published: item.published ?? true,
    };
    if (item.id) {
      await prisma.certification.update({ where: { id: item.id }, data: payload });
    } else {
      await prisma.certification.create({ data: payload });
    }
    return;
  }
  const db = getLocalSqliteDb();
  if (item.id) {
    db.prepare(
      `UPDATE Certification SET title=?, issuer=?, year=?, credentialUrl=?, badgeLabel=?, sortOrder=?, published=?, updatedAt=? WHERE id=?`
    ).run(
      item.title ?? "",
      item.issuer ?? "",
      item.year ?? "",
      item.credentialUrl ?? null,
      item.badgeLabel ?? "Verified",
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      item.id
    );
  } else {
    db.prepare(
      `INSERT INTO Certification (id, title, issuer, year, credentialUrl, badgeLabel, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      item.title ?? "",
      item.issuer ?? "",
      item.year ?? "",
      item.credentialUrl ?? null,
      item.badgeLabel ?? "Verified",
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      now
    );
  }
}

export async function deleteCertification(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await getPrismaClient().certification.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM Certification WHERE id = ?").run(id);
}

export async function upsertLeadership(
  item: Partial<LeadershipData> & { id?: string }
): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload = {
      role: item.role ?? "",
      organization: item.organization ?? "",
      period: item.period ?? "",
      description: item.description ?? "",
      sortOrder: item.sortOrder ?? 0,
      published: item.published ?? true,
    };
    if (item.id) {
      await prisma.leadership.update({ where: { id: item.id }, data: payload });
    } else {
      await prisma.leadership.create({ data: payload });
    }
    return;
  }
  const db = getLocalSqliteDb();
  if (item.id) {
    db.prepare(
      `UPDATE Leadership SET role=?, organization=?, period=?, description=?, sortOrder=?, published=?, updatedAt=? WHERE id=?`
    ).run(
      item.role ?? "",
      item.organization ?? "",
      item.period ?? "",
      item.description ?? "",
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      item.id
    );
  } else {
    db.prepare(
      `INSERT INTO Leadership (id, role, organization, period, description, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      item.role ?? "",
      item.organization ?? "",
      item.period ?? "",
      item.description ?? "",
      item.sortOrder ?? 0,
      item.published === false ? 0 : 1,
      now,
      now
    );
  }
}

export async function deleteLeadership(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await getPrismaClient().leadership.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM Leadership WHERE id = ?").run(id);
}

// Inbox Operations
export async function listInboxMessages(): Promise<InboxMessageData[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const rows = await getPrismaClient().inboxMessage.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      subject: r.subject,
      message: r.message,
      status: r.status as InboxStatus,
      starred: r.starred,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }
  const rows = getLocalSqliteDb()
    .prepare("SELECT * FROM InboxMessage ORDER BY createdAt DESC")
    .all();
  return rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    subject: String(r.subject),
    message: String(r.message),
    status: String(r.status) as InboxStatus,
    starred: Boolean(r.starred),
    createdAt: String(r.createdAt),
    updatedAt: String(r.updatedAt),
  }));
}

export async function createInboxMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<InboxMessageData> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const created = await getPrismaClient().inboxMessage.create({
      data: {
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        status: "unread",
        starred: false,
      },
    });
    return {
      ...created,
      status: created.status as InboxStatus,
      createdAt: created.createdAt.toISOString(),
      updatedAt: created.updatedAt.toISOString(),
    };
  }
  const id = newId();
  getLocalSqliteDb()
    .prepare(
      `INSERT INTO InboxMessage (id, name, email, subject, message, status, starred, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, 'unread', 0, ?, ?)`
    )
    .run(id, input.name, input.email, input.subject, input.message, now, now);
  return {
    id,
    name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
    status: "unread",
    starred: false,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateInboxMessage(
  id: string,
  data: { status?: InboxStatus; starred?: boolean }
): Promise<void> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    await getPrismaClient().inboxMessage.update({ where: { id }, data });
    return;
  }
  const db = getLocalSqliteDb();
  if (data.status !== undefined && data.starred !== undefined) {
    db.prepare(
      "UPDATE InboxMessage SET status=?, starred=?, updatedAt=? WHERE id=?"
    ).run(data.status, data.starred ? 1 : 0, now, id);
  } else if (data.status !== undefined) {
    db.prepare("UPDATE InboxMessage SET status=?, updatedAt=? WHERE id=?").run(
      data.status,
      now,
      id
    );
  } else if (data.starred !== undefined) {
    db.prepare("UPDATE InboxMessage SET starred=?, updatedAt=? WHERE id=?").run(
      data.starred ? 1 : 0,
      now,
      id
    );
  }
}

export async function deleteInboxMessage(id: string): Promise<void> {
  if (isPostgresConfigured()) {
    await getPrismaClient().inboxMessage.delete({ where: { id } });
    return;
  }
  getLocalSqliteDb().prepare("DELETE FROM InboxMessage WHERE id = ?").run(id);
}

// GitHub Sync Config & Logs
export async function updateGithubSyncConfig(
  data: Partial<Omit<GithubSyncConfigData, "id">>
): Promise<GithubSyncConfigData> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const payload: Record<string, unknown> = { ...data };
    if (data.excludedRepos) {
      payload.excludedRepos = JSON.stringify(data.excludedRepos);
    }
    if (data.lastSyncAt) {
      payload.lastSyncAt = new Date(data.lastSyncAt);
    }
    const updated = await prisma.githubSyncConfig.update({
      where: { id: "primary" },
      data: payload,
    });
    return {
      id: updated.id,
      githubUsername: updated.githubUsername,
      autoSyncEnabled: updated.autoSyncEnabled,
      syncIntervalMinutes: updated.syncIntervalMinutes,
      includeForks: updated.includeForks,
      excludedRepos: safeParseArray(updated.excludedRepos),
      totalPublicRepos: updated.totalPublicRepos,
      totalStars: updated.totalStars,
      followers: updated.followers,
      lastSyncAt: toOptionalIso(updated.lastSyncAt),
      lastSyncStatus: updated.lastSyncStatus,
      lastSyncMessage: updated.lastSyncMessage,
    };
  }

  const db = getLocalSqliteDb();
  const row = db
    .prepare("SELECT * FROM GithubSyncConfig WHERE id = 'primary'")
    .get()!;
  const current: GithubSyncConfigData = {
    id: String(row.id),
    githubUsername: String(row.githubUsername),
    autoSyncEnabled: Boolean(row.autoSyncEnabled),
    syncIntervalMinutes: Number(row.syncIntervalMinutes ?? 60),
    includeForks: Boolean(row.includeForks),
    excludedRepos: safeParseArray(row.excludedRepos),
    totalPublicRepos: Number(row.totalPublicRepos ?? 0),
    totalStars: Number(row.totalStars ?? 0),
    followers: Number(row.followers ?? 0),
    lastSyncAt: toOptionalIso(row.lastSyncAt),
    lastSyncStatus: String(row.lastSyncStatus ?? "never"),
    lastSyncMessage: String(row.lastSyncMessage ?? ""),
  };
  const next: GithubSyncConfigData = { ...current, ...data };
  db.prepare(
    `UPDATE GithubSyncConfig SET githubUsername=?, autoSyncEnabled=?, syncIntervalMinutes=?, includeForks=?, excludedRepos=?, totalPublicRepos=?, totalStars=?, followers=?, lastSyncAt=?, lastSyncStatus=?, lastSyncMessage=?, updatedAt=? WHERE id='primary'`
  ).run(
    next.githubUsername,
    next.autoSyncEnabled ? 1 : 0,
    next.syncIntervalMinutes,
    next.includeForks ? 1 : 0,
    JSON.stringify(next.excludedRepos),
    next.totalPublicRepos,
    next.totalStars,
    next.followers,
    next.lastSyncAt,
    next.lastSyncStatus,
    next.lastSyncMessage,
    now
  );
  return next;
}

export async function listGithubSyncLogs(limit = 12): Promise<GithubSyncLogData[]> {
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const rows = await getPrismaClient().githubSyncLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map((r) => ({
      id: r.id,
      status: r.status === "error" ? "error" : "success",
      addedCount: r.addedCount,
      updatedCount: r.updatedCount,
      unchangedCount: r.unchangedCount,
      message: r.message,
      details: safeParseArray(r.details),
      createdAt: r.createdAt.toISOString(),
    }));
  }
  const rows = getLocalSqliteDb()
    .prepare("SELECT * FROM GithubSyncLog ORDER BY createdAt DESC LIMIT ?")
    .all(limit);
  return rows.map((r) => ({
    id: String(r.id),
    status: r.status === "error" ? "error" : "success",
    addedCount: Number(r.addedCount ?? 0),
    updatedCount: Number(r.updatedCount ?? 0),
    unchangedCount: Number(r.unchangedCount ?? 0),
    message: String(r.message),
    details: safeParseArray(r.details),
    createdAt: String(r.createdAt),
  }));
}

export async function appendGithubSyncLog(
  log: Omit<GithubSyncLogData, "id" | "createdAt">
): Promise<GithubSyncLogData> {
  const now = new Date().toISOString();
  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const created = await getPrismaClient().githubSyncLog.create({
      data: {
        status: log.status,
        addedCount: log.addedCount,
        updatedCount: log.updatedCount,
        unchangedCount: log.unchangedCount,
        message: log.message,
        details: JSON.stringify(log.details),
      },
    });
    return {
      ...log,
      id: created.id,
      createdAt: created.createdAt.toISOString(),
    };
  }
  const id = newId();
  getLocalSqliteDb()
    .prepare(
      `INSERT INTO GithubSyncLog (id, status, addedCount, updatedCount, unchangedCount, message, details, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      log.status,
      log.addedCount,
      log.updatedCount,
      log.unchangedCount,
      log.message,
      JSON.stringify(log.details),
      now
    );
  return { ...log, id, createdAt: now };
}

export async function upsertGithubSyncedProject(repo: {
  githubRepoId: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  updatedAt: string;
  createdAt: string;
  isFork: boolean;
}): Promise<"added" | "updated" | "unchanged"> {
  const now = new Date().toISOString();
  const inferredYear = new Date(repo.updatedAt || repo.createdAt).getFullYear().toString();
  const techStack = Array.from(
    new Set([repo.language, ...repo.topics].filter((t): t is string => Boolean(t && t.trim())))
  ).slice(0, 8);
  const slug = `gh-${repo.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${repo.githubRepoId}`;

  const inferCategory = (): string => {
    const text = `${repo.name} ${repo.description || ""} ${repo.topics.join(" ")}`.toLowerCase();
    if (text.includes("rag") || text.includes("llm") || text.includes("rerank") || text.includes("ai")) {
      return "RAG & AI";
    }
    if (text.includes("health") || text.includes("diabet") || text.includes("med") || text.includes("clinic")) {
      return "Healthcare AI";
    }
    if (text.includes("guard") || text.includes("threat") || text.includes("sec") || text.includes("safety")) {
      return "Security";
    }
    return "GitHub Live Repos";
  };

  if (isPostgresConfigured()) {
    await ensurePostgresSeeded();
    const prisma = getPrismaClient();
    const existing = await prisma.project.findUnique({
      where: { githubRepoId: repo.githubRepoId },
    });

    if (!existing) {
      await prisma.project.create({
        data: {
          slug,
          title: repo.name,
          year: inferredYear,
          category: inferCategory(),
          summary: repo.description || `Open-source repository ${repo.fullName} synced from GitHub.`,
          highlights: JSON.stringify(
            repo.description ? [repo.description] : [`Synced live from ${repo.fullName}`]
          ),
          techStack: JSON.stringify(techStack.length > 0 ? techStack : ["GitHub"]),
          githubUrl: repo.htmlUrl,
          demoUrl: repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : null,
          featured: false,
          published: true,
          sortOrder: 50,
          source: "github",
          githubRepoId: repo.githubRepoId,
          githubFullName: repo.fullName,
          githubStars: repo.stars,
          githubForks: repo.forks,
          githubLanguage: repo.language,
          githubUpdatedAt: new Date(repo.updatedAt),
          isFork: repo.isFork,
          lastSyncedAt: new Date(now),
        },
      });
      return "added";
    }

    const changed =
      existing.githubStars !== repo.stars ||
      existing.githubForks !== repo.forks ||
      existing.githubLanguage !== repo.language ||
      existing.githubUpdatedAt?.toISOString() !== new Date(repo.updatedAt).toISOString();

    // Preserve admin custom overrides (customTitleOverride, customSummaryOverride, demoUrl, featured, published, highlights, sortOrder)
    await prisma.project.update({
      where: { id: existing.id },
      data: {
        title: existing.customTitleOverride || repo.name,
        summary:
          existing.customSummaryOverride ||
          repo.description ||
          existing.summary,
        githubUrl: repo.htmlUrl,
        demoUrl:
          existing.demoUrl ||
          (repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : null),
        githubFullName: repo.fullName,
        githubStars: repo.stars,
        githubForks: repo.forks,
        githubLanguage: repo.language,
        githubUpdatedAt: new Date(repo.updatedAt),
        isFork: repo.isFork,
        lastSyncedAt: new Date(now),
        ...(techStack.length > 0 && safeParseArray(existing.techStack).length === 0
          ? { techStack: JSON.stringify(techStack) }
          : {}),
      },
    });
    return changed ? "updated" : "unchanged";
  }

  const db = getLocalSqliteDb();
  const existingRow = db
    .prepare("SELECT * FROM Project WHERE githubRepoId = ?")
    .get(repo.githubRepoId);

  if (!existingRow) {
    db.prepare(
      `INSERT INTO Project (id, slug, title, year, category, summary, highlights, techStack, githubUrl, demoUrl, screenshotUrl, featured, published, sortOrder, source, githubRepoId, githubFullName, githubStars, githubForks, githubLanguage, githubUpdatedAt, isFork, lastSyncedAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, 1, 50, 'github', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      slug,
      repo.name,
      inferredYear,
      inferCategory(),
      repo.description || `Open-source repository ${repo.fullName} synced from GitHub.`,
      JSON.stringify(
        repo.description ? [repo.description] : [`Synced live from ${repo.fullName}`]
      ),
      JSON.stringify(techStack.length > 0 ? techStack : ["GitHub"]),
      repo.htmlUrl,
      repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : null,
      repo.githubRepoId,
      repo.fullName,
      repo.stars,
      repo.forks,
      repo.language,
      repo.updatedAt,
      repo.isFork ? 1 : 0,
      now,
      now,
      now
    );
    return "added";
  }

  const existing = mapProject(existingRow);
  const changed =
    existing.githubStars !== repo.stars ||
    existing.githubForks !== repo.forks ||
    existing.githubLanguage !== repo.language ||
    existing.githubUpdatedAt !== repo.updatedAt;

  db.prepare(
    `UPDATE Project SET title=?, summary=?, githubUrl=?, demoUrl=?, githubFullName=?, githubStars=?, githubForks=?, githubLanguage=?, githubUpdatedAt=?, isFork=?, lastSyncedAt=?, updatedAt=? WHERE id=?`
  ).run(
    existing.customTitleOverride || repo.name,
    existing.customSummaryOverride || repo.description || existing.summary,
    repo.htmlUrl,
    existing.demoUrl || (repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : null),
    repo.fullName,
    repo.stars,
    repo.forks,
    repo.language,
    repo.updatedAt,
    repo.isFork ? 1 : 0,
    now,
    now,
    existing.id
  );
  return changed ? "updated" : "unchanged";
}

export async function getAdminOverviewStats() {
  const snapshot = await getPortfolioSnapshot({ includeUnpublished: true });
  const messages = await listInboxMessages();
  const syncLogs = await listGithubSyncLogs(8);
  const unreadMessages = messages.filter((m) => m.status === "unread").length;
  const syncedRepos = snapshot.projects.filter((p) => p.source === "github").length;
  return {
    totalProjects: snapshot.projects.length,
    publishedProjects: snapshot.projects.filter((p) => p.published).length,
    syncedRepos,
    unreadMessages,
    totalMessages: messages.length,
    activeTheme: snapshot.theme.preset,
    lastSyncAt: snapshot.githubConfig.lastSyncAt,
    githubStats: {
      username: snapshot.githubConfig.githubUsername,
      publicRepos: snapshot.githubConfig.totalPublicRepos,
      totalStars: snapshot.githubConfig.totalStars,
      followers: snapshot.githubConfig.followers,
    },
    syncLogs,
    storageDriver: snapshot.storageDriver,
  };
}
