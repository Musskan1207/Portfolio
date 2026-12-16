import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { hashPassword } from "./auth";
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
} from "./seed-data";

interface SqliteStatement {
  get(...params: unknown[]): Record<string, unknown> | undefined;
  all(...params: unknown[]): Record<string, unknown>[];
  run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
}

export interface SqliteDb {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
}

const globalForSqlite = globalThis as unknown as {
  __portfolioSqliteDb?: SqliteDb;
  __portfolioSqliteSeeded?: boolean;
};

function openSqliteDb(): SqliteDb {
  if (globalForSqlite.__portfolioSqliteDb) {
    return globalForSqlite.__portfolioSqliteDb;
  }

  const dbDir = path.join(process.cwd(), "prisma");
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  const dbPath = path.join(dbDir, "local-dev.db");

  // Load Node 22/24 built-in SQLite dynamically so Next.js bundler ignores the scheme
  const dynamicRequire = eval("require") as NodeRequire;
  const { DatabaseSync } = dynamicRequire("node:sqlite") as {
    DatabaseSync: new (path: string) => SqliteDb;
  };
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS Profile (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      headline TEXT NOT NULL,
      roleBadge TEXT NOT NULL,
      location TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      summary TEXT NOT NULL,
      githubUrl TEXT NOT NULL,
      linkedinUrl TEXT NOT NULL,
      resumeUrl TEXT NOT NULL,
      avatarUrl TEXT NOT NULL DEFAULT '',
      availabilityText TEXT NOT NULL DEFAULT '',
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS ThemeSettings (
      id TEXT PRIMARY KEY,
      preset TEXT NOT NULL DEFAULT 'light',
      primaryAccent TEXT NOT NULL DEFAULT '#2563EB',
      secondaryAccent TEXT NOT NULL DEFAULT '#0EA5E9',
      backgroundSurface TEXT NOT NULL DEFAULT '#FAFAFA',
      cardSurface TEXT NOT NULL DEFAULT '#FFFFFF',
      textPrimary TEXT NOT NULL DEFAULT '#0F172A',
      cardStyle TEXT NOT NULL DEFAULT 'bordered',
      fontPairing TEXT NOT NULL DEFAULT 'editorial',
      visibleSections TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS Project (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      year TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      highlights TEXT NOT NULL DEFAULT '[]',
      techStack TEXT NOT NULL DEFAULT '[]',
      githubUrl TEXT,
      demoUrl TEXT,
      screenshotUrl TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      sortOrder INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'manual',
      githubRepoId INTEGER UNIQUE,
      githubFullName TEXT,
      githubStars INTEGER NOT NULL DEFAULT 0,
      githubForks INTEGER NOT NULL DEFAULT 0,
      githubLanguage TEXT,
      githubUpdatedAt TEXT,
      isFork INTEGER NOT NULL DEFAULT 0,
      customTitleOverride TEXT,
      customSummaryOverride TEXT,
      lastSyncedAt TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS Experience (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      organization TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      period TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      highlights TEXT NOT NULL DEFAULT '[]',
      sortOrder INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS Education (
      id TEXT PRIMARY KEY,
      degree TEXT NOT NULL,
      institution TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      period TEXT NOT NULL,
      scoreOrDetails TEXT NOT NULL DEFAULT '',
      sortOrder INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS SkillCategory (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      items TEXT NOT NULL DEFAULT '[]',
      sortOrder INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS Certification (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      issuer TEXT NOT NULL,
      year TEXT NOT NULL,
      credentialUrl TEXT,
      badgeLabel TEXT NOT NULL DEFAULT 'Verified',
      sortOrder INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS Leadership (
      id TEXT PRIMARY KEY,
      role TEXT NOT NULL,
      organization TEXT NOT NULL,
      period TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      sortOrder INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS GithubSyncConfig (
      id TEXT PRIMARY KEY,
      githubUsername TEXT NOT NULL DEFAULT 'Musskan1207',
      autoSyncEnabled INTEGER NOT NULL DEFAULT 1,
      syncIntervalMinutes INTEGER NOT NULL DEFAULT 60,
      includeForks INTEGER NOT NULL DEFAULT 0,
      excludedRepos TEXT NOT NULL DEFAULT '[]',
      totalPublicRepos INTEGER NOT NULL DEFAULT 0,
      totalStars INTEGER NOT NULL DEFAULT 0,
      followers INTEGER NOT NULL DEFAULT 0,
      lastSyncAt TEXT,
      lastSyncStatus TEXT NOT NULL DEFAULT 'never',
      lastSyncMessage TEXT NOT NULL DEFAULT '',
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS GithubSyncLog (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      addedCount INTEGER NOT NULL DEFAULT 0,
      updatedCount INTEGER NOT NULL DEFAULT 0,
      unchangedCount INTEGER NOT NULL DEFAULT 0,
      message TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '[]',
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS InboxMessage (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      starred INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS AdminUser (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Muskan Kumari',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  globalForSqlite.__portfolioSqliteDb = db;
  return db;
}

export function newId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

export function getLocalSqliteDb(): SqliteDb {
  const db = openSqliteDb();
  if (!globalForSqlite.__portfolioSqliteSeeded) {
    seedSqliteIfEmpty(db);
    globalForSqlite.__portfolioSqliteSeeded = true;
  }
  return db;
}

function seedSqliteIfEmpty(db: SqliteDb): void {
  const now = new Date().toISOString();

  const existingProfile = db
    .prepare("SELECT id FROM Profile WHERE id = ?")
    .get("primary");

  if (!existingProfile) {
    db.prepare(
      `INSERT INTO Profile (id, name, headline, roleBadge, location, email, phone, summary, githubUrl, linkedinUrl, resumeUrl, avatarUrl, availabilityText, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      SEED_PROFILE.id,
      SEED_PROFILE.name,
      SEED_PROFILE.headline,
      SEED_PROFILE.roleBadge,
      SEED_PROFILE.location,
      SEED_PROFILE.email,
      SEED_PROFILE.phone,
      SEED_PROFILE.summary,
      SEED_PROFILE.githubUrl,
      SEED_PROFILE.linkedinUrl,
      SEED_PROFILE.resumeUrl,
      SEED_PROFILE.avatarUrl,
      SEED_PROFILE.availabilityText,
      now
    );
  }

  const existingTheme = db
    .prepare("SELECT id FROM ThemeSettings WHERE id = ?")
    .get("primary");
  if (!existingTheme) {
    db.prepare(
      `INSERT INTO ThemeSettings (id, preset, primaryAccent, secondaryAccent, backgroundSurface, cardSurface, textPrimary, cardStyle, fontPairing, visibleSections, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      SEED_THEME.id,
      SEED_THEME.preset,
      SEED_THEME.primaryAccent,
      SEED_THEME.secondaryAccent,
      SEED_THEME.backgroundSurface,
      SEED_THEME.cardSurface,
      SEED_THEME.textPrimary,
      SEED_THEME.cardStyle,
      SEED_THEME.fontPairing,
      JSON.stringify(SEED_THEME.visibleSections),
      now
    );
  }

  const existingGh = db
    .prepare("SELECT id FROM GithubSyncConfig WHERE id = ?")
    .get("primary");
  if (!existingGh) {
    db.prepare(
      `INSERT INTO GithubSyncConfig (id, githubUsername, autoSyncEnabled, syncIntervalMinutes, includeForks, excludedRepos, totalPublicRepos, totalStars, followers, lastSyncAt, lastSyncStatus, lastSyncMessage, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "primary",
      process.env.GITHUB_USERNAME || "Musskan1207",
      1,
      60,
      0,
      "[]",
      0,
      0,
      0,
      null,
      "never",
      "Ready to sync with GitHub API",
      now
    );
  }

  const projectCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM Project").get()?.c ?? 0
  );
  if (projectCount === 0) {
    const insertProject = db.prepare(
      `INSERT INTO Project (id, slug, title, year, category, summary, highlights, techStack, githubUrl, demoUrl, screenshotUrl, featured, published, sortOrder, source, githubRepoId, githubFullName, githubStars, githubForks, githubLanguage, githubUpdatedAt, isFork, customTitleOverride, customSummaryOverride, lastSyncedAt, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const p of SEED_PROJECTS) {
      insertProject.run(
        newId(),
        p.slug,
        p.title,
        p.year,
        p.category,
        p.summary,
        JSON.stringify(p.highlights),
        JSON.stringify(p.techStack),
        p.githubUrl,
        p.demoUrl,
        p.screenshotUrl,
        p.featured ? 1 : 0,
        p.published ? 1 : 0,
        p.sortOrder,
        p.source,
        null,
        null,
        0,
        0,
        null,
        null,
        0,
        null,
        null,
        null,
        now,
        now
      );
    }
  }

  const expCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM Experience").get()?.c ?? 0
  );
  if (expCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO Experience (id, role, organization, location, period, description, highlights, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const exp of SEED_EXPERIENCES) {
      stmt.run(
        newId(),
        exp.role,
        exp.organization,
        exp.location,
        exp.period,
        exp.description,
        JSON.stringify(exp.highlights),
        exp.sortOrder,
        exp.published ? 1 : 0,
        now,
        now
      );
    }
  }

  const eduCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM Education").get()?.c ?? 0
  );
  if (eduCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO Education (id, degree, institution, location, period, scoreOrDetails, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const edu of SEED_EDUCATION) {
      stmt.run(
        newId(),
        edu.degree,
        edu.institution,
        edu.location,
        edu.period,
        edu.scoreOrDetails,
        edu.sortOrder,
        edu.published ? 1 : 0,
        now,
        now
      );
    }
  }

  const skillCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM SkillCategory").get()?.c ?? 0
  );
  if (skillCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO SkillCategory (id, category, items, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    for (const s of SEED_SKILLS) {
      stmt.run(
        newId(),
        s.category,
        JSON.stringify(s.items),
        s.sortOrder,
        s.published ? 1 : 0,
        now,
        now
      );
    }
  }

  const certCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM Certification").get()?.c ?? 0
  );
  if (certCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO Certification (id, title, issuer, year, credentialUrl, badgeLabel, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const c of SEED_CERTIFICATIONS) {
      stmt.run(
        newId(),
        c.title,
        c.issuer,
        c.year,
        c.credentialUrl,
        c.badgeLabel,
        c.sortOrder,
        c.published ? 1 : 0,
        now,
        now
      );
    }
  }

  const leadCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM Leadership").get()?.c ?? 0
  );
  if (leadCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO Leadership (id, role, organization, period, description, sortOrder, published, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const l of SEED_LEADERSHIP) {
      stmt.run(
        newId(),
        l.role,
        l.organization,
        l.period,
        l.description,
        l.sortOrder,
        l.published ? 1 : 0,
        now,
        now
      );
    }
  }

  const msgCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM InboxMessage").get()?.c ?? 0
  );
  if (msgCount === 0) {
    const stmt = db.prepare(
      `INSERT INTO InboxMessage (id, name, email, subject, message, status, starred, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    for (const m of SEED_INBOX_MESSAGES) {
      stmt.run(
        newId(),
        m.name,
        m.email,
        m.subject,
        m.message,
        m.status,
        m.starred ? 1 : 0,
        now,
        now
      );
    }
  }

  const adminCount = Number(
    db.prepare("SELECT COUNT(*) as c FROM AdminUser").get()?.c ?? 0
  );
  if (adminCount === 0) {
    const adminEmail = (process.env.ADMIN_EMAIL || SEED_PROFILE.email).toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "MuskanAdmin@2026";
    db.prepare(
      `INSERT INTO AdminUser (id, email, passwordHash, name, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      newId(),
      adminEmail,
      hashPassword(adminPassword),
      SEED_PROFILE.name,
      now,
      now
    );
  }
}
