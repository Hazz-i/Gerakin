import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import { z } from 'zod';
import {
  pool,
  hashSessionToken,
  runMigrations,
  seedDatabase,
} from './db.ts';
import { encryptUserApiKey, decryptUserApiKey } from './crypto.ts';
import {
  createGatewayQris,
  checkGatewayPayment,
  cancelGatewayQris,
  isLiveQrisConfigured,
} from './qris.ts';
import {
  buildIdeaPrompt,
  buildNarrationPrompt,
  buildAnimationPrompt,
  buildVoiceText,
  buildRepairPrompt,
} from '../src/prompts/builders.ts';
import { BUILTIN_STYLES } from '../src/lib/stylesCatalog.ts';
import { hasPermission, normalizeRole, type Permission } from '../src/lib/rbac.ts';
import {
  applyDecodedGerakinPacket,
  buildMcpStatusPayload,
  ensureMcpConnection,
  ensureMcpConnectionsTable,
  handleMcpRequest,
  rotateMcpToken,
} from './mcp.ts';
import type { ProjectData, SceneItem, StyleCard } from '../src/types/gerakin.ts';

const PORT = Number(process.env.PORT || 4318);
const APP_TYPE = (process.env.APP_TYPE || 'development').trim().toLowerCase();
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wasm': 'application/wasm',
};

function tryServeSpa(res: http.ServerResponse, pathname: string, method: string): boolean {
  if (pathname.startsWith('/api/') || (method !== 'GET' && method !== 'HEAD')) {
    return false;
  }
  const indexHtml = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtml)) {
    return false;
  }

  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    decoded = pathname;
  }

  if (decoded !== '/' && decoded !== '') {
    const candidate = path.resolve(DIST_DIR, `.${decoded.startsWith('/') ? decoded : `/${decoded}`}`);
    if (candidate.startsWith(DIST_DIR) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      const ext = path.extname(candidate).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const cacheControl = decoded.startsWith('/assets/')
        ? 'public, max-age=31536000, immutable'
        : 'public, max-age=300';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        fs.createReadStream(candidate).pipe(res);
      }
      return true;
    }

    // Do not fall back to index.html for missing static asset files under /assets/
    if (decoded.startsWith('/assets/')) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return true;
    }
  }

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  if (method === 'HEAD') {
    res.end();
  } else {
    fs.createReadStream(indexHtml).pipe(res);
  }
  return true;
}
const DEFAULT_ADMIN_EMAIL = 'wahidh697@gmail.com';
const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;
const PROMPT_RATE_LIMIT = 30;
const PROMPT_RATE_WINDOW_MS = 60 * 1000;
const PROMPT_TICKET_TTL_MS = 60 * 1000;

const PLAN_MAX_PROJECTS: Record<string, number> = {
  free: 3,
  trial: 3,
  daily: 10,
  weekly: 15,
  monthly: 30,
  lifetime: 50,
  credits: 10,
};
const ADMIN_MAX_PROJECTS = 100;

function requirePermission(res: http.ServerResponse, user: ProfileRow, perm: Permission): boolean {
  if (!hasPermission(user.role, perm)) {
    sendJson(res, 403, { error: 'Akses ditolak.' });
    return false;
  }
  return true;
}

const STYLE_BY_ID = new Map<string, StyleCard>(BUILTIN_STYLES.map((st) => [st.id, st]));

const promptRateBuckets = new Map<string, number[]>();

function checkPromptRateLimit(userId: string): boolean {
  const now = Date.now();
  const cutoff = now - PROMPT_RATE_WINDOW_MS;
  const recent = (promptRateBuckets.get(userId) || []).filter((ts) => ts > cutoff);
  if (recent.length >= PROMPT_RATE_LIMIT) {
    promptRateBuckets.set(userId, recent);
    return false;
  }
  recent.push(now);
  promptRateBuckets.set(userId, recent);
  return true;
}

interface PromptTicketEntry {
  userId: string;
  prompt: string;
  kind: string;
  expiresAt: number;
}

const promptTickets = new Map<string, PromptTicketEntry>();

function pruneExpiredPromptTickets() {
  const now = Date.now();
  for (const [key, entry] of promptTickets.entries()) {
    if (entry.expiresAt <= now) {
      promptTickets.delete(key);
    }
  }
}

function makeWatermarkId(userId: string): string {
  return crypto.createHash('sha256').update(`grk-wm:${userId}`).digest('hex').slice(0, 8);
}

function applyPromptWatermark(prompt: string, userId: string): { prompt: string; watermarkId: string } {
  const watermarkId = makeWatermarkId(userId);
  const tag = `<!-- grk-uid:${watermarkId} -->`;
  const endMarker = '=== AKHIR PERINTAH ===';
  if (prompt.includes(endMarker)) {
    const idx = prompt.lastIndexOf(endMarker);
    const before = prompt.slice(0, idx).trimEnd();
    const after = prompt.slice(idx);
    return { prompt: `${before}\n\n${tag}\n\n${after}`, watermarkId };
  }
  return { prompt: `${prompt.trimEnd()}\n\n${tag}`, watermarkId };
}

type PromptBuildKind = 'ideas' | 'narration' | 'animation' | 'voice' | 'revision';

function buildServerPrompt(
  kind: PromptBuildKind,
  project: ProjectData,
  extra: Record<string, unknown> = {}
): string {
  const extraStyle = extra.style as StyleCard | undefined;
  const style: StyleCard =
    extraStyle && typeof extraStyle.id === 'string'
      ? extraStyle
      : STYLE_BY_ID.get(project.styleId) ?? BUILTIN_STYLES[0];
  const scenes = Array.isArray(extra.scenes) ? (extra.scenes as SceneItem[]) : project.scenes || [];
  const startIndex = Number.isFinite(Number(extra.startIndex)) ? Math.max(0, Number(extra.startIndex)) : 0;
  const revisionNote = typeof extra.revisionNote === 'string' ? extra.revisionNote : undefined;

  if (kind === 'ideas') return buildIdeaPrompt(project, style);
  if (kind === 'narration') return buildNarrationPrompt(project, style);
  if (kind === 'animation') {
    return buildAnimationPrompt({ project, style, scenes, startIndex, revisionNote });
  }
  if (kind === 'voice') return buildVoiceText(scenes);
  if (kind === 'revision') {
    const errorMsg = typeof extra.errorMsg === 'string' ? extra.errorMsg.trim() : '';
    const expectedFormat = typeof extra.expectedFormat === 'string' ? extra.expectedFormat.trim() : '';
    if (errorMsg && expectedFormat) {
      return buildRepairPrompt(errorMsg, expectedFormat);
    }
    return buildAnimationPrompt({
      project,
      style,
      scenes,
      startIndex,
      revisionNote: revisionNote || 'Perbaiki animasi agar lebih halus dan sesuai narasi.',
    });
  }
  return '';
}

function getEffectiveMaxProjects(profile: ProfileRow, planLimits?: PlanLimits): number {
  if (profile.role === 'admin') return ADMIN_MAX_PROJECTS;
  const planCap = PLAN_MAX_PROJECTS[profile.plan_slug] ?? planLimits?.max_projects ?? 3;
  const overrideCap = profile.limits_override?.max_projects;
  if (typeof overrideCap === 'number' && Number.isFinite(overrideCap) && overrideCap > 0) {
    return Math.min(Math.round(overrideCap), ADMIN_MAX_PROJECTS);
  }
  return Math.min(planCap, ADMIN_MAX_PROJECTS);
}

interface OAuthStateEntry {
  returnOrigin: string;
  offerCode: string | null;
  refCode: string | null;
  isTrialIntent: boolean;
  expiresAt: number;
}

const oauthStates = new Map<string, OAuthStateEntry>();

function pruneExpiredOAuthStates() {
  const now = Date.now();
  for (const [key, entry] of oauthStates.entries()) {
    if (entry.expiresAt <= now) {
      oauthStates.delete(key);
    }
  }
}

function getDefaultPublicOrigin(): string {
  return (process.env.PUBLIC_ORIGIN || 'http://localhost:5173').trim().replace(/\/+$/, '');
}

function resolveAllowedOrigin(rawOrigin: string | null): string {
  const fallback = getDefaultPublicOrigin();
  if (!rawOrigin) return fallback;
  try {
    const parsed = new URL(rawOrigin);
    if (parsed.origin === fallback) return parsed.origin;
    if (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')) {
      return parsed.origin;
    }
  } catch {
    // ignore invalid origin
  }
  return fallback;
}

function getGoogleOAuthConfig() {
  const clientId = (process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_OAUTH_CLIENT_SECRET || '').trim();
  const redirectUri = (
    process.env.GOOGLE_OAUTH_REDIRECT_URI || `http://127.0.0.1:${PORT}/api/auth/google/callback`
  ).trim();
  return { clientId, clientSecret, redirectUri };
}

function sendRedirect(res: http.ServerResponse, location: string) {
  res.writeHead(302, {
    Location: location,
    'Cache-Control': 'no-store',
  });
  res.end();
}

function redirectAuthError(res: http.ServerResponse, origin: string, message: string) {
  sendRedirect(res, `${origin}/login?auth_error=${encodeURIComponent(message)}`);
}

interface PlanLimits {
  max_projects: number;
  max_scenes: number;
  max_minutes: number;
  exports_month: number;
  export_credits: number;
  ai_day: number;
  tts_day: number;
  transcribe_min: number;
  max_custom_styles: number;
  automation: boolean;
  watermark: boolean;
}

interface ProfileRow {
  user_id: string;
  email: string;
  name: string;
  password_hash: string | null;
  plan_slug: string;
  status: 'active' | 'disabled';
  role: 'user' | 'admin';
  expires_at: string | null;
  credits: number;
  token_balance: number;
  ref_code: string | null;
  offer_code: string | null;
  limits_override: Partial<PlanLimits> | null;
  notes: string | null;
  last_login_ip: string | null;
}

interface PlanRow {
  slug: string;
  label: string;
  price_idr: number;
  strike_price_idr: number | null;
  duration_days: number | null;
  limits: PlanLimits;
  features: string[];
}

interface PaymentOrderRow {
  id: string;
  user_id: string;
  plan_slug: string;
  amount: number;
  base_amount: number;
  status: 'pending' | 'paid' | 'expired' | 'cancelled' | 'failed';
  provider: string;
  provider_qris_id: string;
  provider_transaction_ref: string;
  qr_code: string;
  qr_url: string;
  provider_transaction_id: string | null;
  ref_code: string | null;
  simulated: boolean;
  expires_at: string;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

function sendJson(res: http.ServerResponse, status: number, body: unknown) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  res.end(JSON.stringify(body));
}

function sendHtml(res: http.ServerResponse, status: number, html: string) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

async function readBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function getClientIp(req: http.IncomingMessage): string | null {
  const xff = req.headers['x-forwarded-for'];
  const raw =
    (Array.isArray(xff) ? xff[0] : typeof xff === 'string' ? xff.split(',')[0] : '')?.trim() ||
    req.socket?.remoteAddress?.trim() ||
    '';
  if (!raw) return null;
  let ip = raw.replace(/^::ffff:/i, '');
  if (ip === '::1') ip = '127.0.0.1';
  return ip || null;
}

async function issueSession(userId: string, clientIp?: string | null): Promise<string> {
  const token = `grk_${crypto.randomBytes(24).toString('hex')}`;
  const hash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  await pool.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)`,
    [hash, userId, expiresAt]
  );
  if (clientIp) {
    await pool.query(
      `UPDATE profiles SET last_login_ip = $2, updated_at = now() WHERE user_id = $1`,
      [userId, clientIp]
    );
  }
  return token;
}

async function getAuthUser(req: http.IncomingMessage): Promise<ProfileRow | null> {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const hash = hashSessionToken(token);
  const r = await pool.query<ProfileRow>(
    `SELECT p.* FROM sessions s
     JOIN profiles p ON p.user_id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()
     LIMIT 1`,
    [hash]
  );
  const user = r.rows[0] || null;
  if (user && !user.last_login_ip) {
    const ip = getClientIp(req);
    if (ip) {
      await pool.query(
        `UPDATE profiles SET last_login_ip = $2 WHERE user_id = $1 AND last_login_ip IS NULL`,
        [user.user_id, ip]
      );
      user.last_login_ip = ip;
    }
  }
  return user;
}

async function getUserUsageSummary(userId: string) {
  const r = await pool.query<{
    exports_month: string;
    ai_today: string;
    tts_today: string;
    transcribe_today: string;
  }>(
    `SELECT
       COALESCE(SUM(CASE WHEN kind = 'export' AND date_trunc('month', day) = date_trunc('month', CURRENT_DATE) THEN amount ELSE 0 END), 0) AS exports_month,
       COALESCE(SUM(CASE WHEN kind = 'ai' AND day = CURRENT_DATE THEN amount ELSE 0 END), 0) AS ai_today,
       COALESCE(SUM(CASE WHEN kind = 'tts' AND day = CURRENT_DATE THEN amount ELSE 0 END), 0) AS tts_today,
       COALESCE(SUM(CASE WHEN kind = 'transcribe' AND day = CURRENT_DATE THEN amount ELSE 0 END), 0) AS transcribe_today
     FROM usage_events WHERE user_id = $1`,
    [userId]
  );
  const row = r.rows[0];
  return {
    exportsMonth: Number(row?.exports_month || 0),
    aiToday: Number(row?.ai_today || 0),
    ttsToday: Number(row?.tts_today || 0),
    transcribeMinToday: Number(row?.transcribe_today || 0),
  };
}

async function getAccountPayload(profile: ProfileRow) {
  const [planRes, keysRes, settingsRes, usage] = await Promise.all([
    pool.query<PlanRow>(`SELECT * FROM plans WHERE slug = $1 LIMIT 1`, [profile.plan_slug]),
    pool.query<{ provider: 'gemini' | 'claude' | 'elevenlabs'; last4: string; status: string }>(
      `SELECT provider, last4, status FROM user_keys WHERE user_id = $1`,
      [profile.user_id]
    ),
    pool.query<{ wa_admin: string }>(`SELECT wa_admin FROM app_settings WHERE id = 1`),
    getUserUsageSummary(profile.user_id),
  ]);

  const plan =
    planRes.rows[0] ||
    (await pool.query<PlanRow>(`SELECT * FROM plans WHERE slug = 'free' LIMIT 1`)).rows[0] ||
    (await pool.query<PlanRow>(`SELECT * FROM plans WHERE slug = 'trial' LIMIT 1`)).rows[0];
  const role = normalizeRole(profile.role);
  const isAdmin = role === 'admin';
  const maxProjects = getEffectiveMaxProjects(profile, plan?.limits);
  const effectiveLimits: PlanLimits = isAdmin
    ? {
        max_projects: ADMIN_MAX_PROJECTS,
        max_scenes: 9999,
        max_minutes: 600,
        exports_month: 999999,
        export_credits: 999999,
        ai_day: 999999,
        tts_day: 999999,
        transcribe_min: 999999,
        max_custom_styles: 9999,
        automation: true,
        watermark: false,
      }
    : { ...plan.limits, ...(profile.limits_override || {}), max_projects: maxProjects };
  const isExpired = isAdmin
    ? false
    : profile.expires_at
      ? new Date(profile.expires_at).getTime() <= Date.now()
      : false;

  return {
    user_id: profile.user_id,
    email: profile.email,
    name: profile.name,
    role,
    status: profile.status,
    plan_slug: isAdmin ? 'lifetime' : profile.plan_slug,
    plan_label: isAdmin ? 'Admin Unlimited' : plan.label,
    limits: effectiveLimits,
    expires_at: isAdmin ? null : profile.expires_at,
    expired: isExpired,
    credits: isAdmin ? 999999 : Number(profile.credits),
    token_balance: Number(profile.token_balance),
    ref_code: profile.ref_code,
    offer_code: profile.offer_code,
    usage,
    keys: keysRes.rows,
    wa_admin: settingsRes.rows[0]?.wa_admin || '6281234567890',
    lastLoginIp: profile.last_login_ip ?? null,
    last_login_ip: profile.last_login_ip ?? null,
  };
}

async function activateOrderForUser(orderId: string, txId: string): Promise<PaymentOrderRow> {
  const client: PoolClient = await pool.connect();
  try {
    await client.query('BEGIN');
    const claimed = await client.query<PaymentOrderRow>(
      `UPDATE payment_orders
       SET status = 'paid', provider_transaction_id = $2, paid_at = now(), updated_at = now()
       WHERE id = $1 AND status IN ('pending', 'expired')
       RETURNING *`,
      [orderId, txId]
    );

    if (claimed.rowCount && claimed.rows[0]) {
      const order = claimed.rows[0];
      const profRes = await client.query<ProfileRow>(
        `SELECT * FROM profiles WHERE user_id = $1 FOR UPDATE`,
        [order.user_id]
      );
      const profile = profRes.rows[0];

      if (profile) {
        const activeRef = order.ref_code || profile.ref_code;
        const hasRef = Boolean(activeRef);
        if (order.ref_code && !profile.ref_code) {
          await client.query(`UPDATE profiles SET ref_code = $2 WHERE user_id = $1`, [
            profile.user_id,
            order.ref_code,
          ]);
        }

        if (order.plan_slug.startsWith('credits_')) {
          const creditAmount = Number(order.plan_slug.split('_')[1] || 20);
          const bonus = hasRef ? 10 : 0;
          const nextPlan = profile.plan_slug === 'trial' ? 'credits' : profile.plan_slug;
          const nextExp = profile.plan_slug === 'trial' ? null : profile.expires_at;
          await client.query(
            `UPDATE profiles
             SET credits = credits + $2, plan_slug = $3, expires_at = $4, updated_at = now()
             WHERE user_id = $1`,
            [profile.user_id, creditAmount + bonus, nextPlan, nextExp]
          );
        } else {
          const planRes = await client.query<PlanRow>(
            `SELECT * FROM plans WHERE slug = $1`,
            [order.plan_slug]
          );
          const plan = planRes.rows[0];
          if (plan) {
            if (plan.duration_days === null) {
              const nextOverride =
                hasRef && plan.slug === 'lifetime'
                  ? {
                      ...(profile.limits_override || {}),
                      max_projects: Math.max(profile.limits_override?.max_projects || 0, 30),
                    }
                  : profile.limits_override;
              await client.query(
                `UPDATE profiles
                 SET plan_slug = $2, expires_at = NULL, limits_override = $3::jsonb, updated_at = now()
                 WHERE user_id = $1`,
                [profile.user_id, plan.slug, nextOverride ? JSON.stringify(nextOverride) : null]
              );
            } else {
              const bonusDays = hasRef && plan.slug === 'monthly' ? 7 : 0;
              const baseMs =
                profile.expires_at && new Date(profile.expires_at).getTime() > Date.now()
                  ? new Date(profile.expires_at).getTime()
                  : Date.now();
              const nextExp = new Date(
                baseMs + (plan.duration_days + bonusDays) * 86_400_000
              ).toISOString();
              await client.query(
                `UPDATE profiles
                 SET plan_slug = $2, expires_at = $3, updated_at = now()
                 WHERE user_id = $1`,
                [profile.user_id, plan.slug, nextExp]
              );
            }
          }
        }

        if (activeRef) {
          const affRes = await client.query<{ id: string; user_id: string }>(
            `SELECT id, user_id FROM affiliates
             WHERE UPPER(code) = UPPER($1) AND status = 'approved' AND user_id <> $2`,
            [activeRef, profile.user_id]
          );
          const aff = affRes.rows[0];
          if (aff) {
            const rate =
              order.plan_slug === 'lifetime'
                ? 0.3
                : order.plan_slug === 'monthly' || order.plan_slug === 'weekly'
                  ? 0.4
                  : 0;
            if (rate > 0) {
              await client.query(
                `INSERT INTO affiliate_sales (affiliate_id, order_id, buyer_email, product, amount_idr, commission_idr)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [
                  aff.id,
                  order.id,
                  profile.email,
                  order.plan_slug,
                  Number(order.base_amount),
                  Math.round(Number(order.base_amount) * rate),
                ]
              );
            }
          }
        }
      }
    }

    await client.query('COMMIT');
    const finalRes = await pool.query<PaymentOrderRow>(
      `SELECT * FROM payment_orders WHERE id = $1`,
      [orderId]
    );
    return finalRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

function serializeOrder(row: PaymentOrderRow) {
  return {
    ...row,
    amount: Number(row.amount),
    base_amount: Number(row.base_amount),
  };
}

const DEFAULT_MCP_PROMPT_TEMPLATE = [
  'Hubungkan dan integrasikan {{provider}} dengan platform Gerakin menggunakan server MCP berikut:',
  'URL MCP Gerakin: {{mcp_url}}',
  '',
  'Setelah terhubung, jalankan verifikasi singkat menggunakan tool gerakin_check_connection untuk memastikan koneksi aktif.',
].join('\n');

const McpSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  mcpUrl: z.string().trim().max(500).default(''),
  promptTemplate: z.string().trim().max(4000).default(''),
  providerUrls: z
    .object({
      claude: z.string().trim().max(500).default(''),
      chatgpt: z.string().trim().max(500).default(''),
      gemini: z.string().trim().max(500).default(''),
    })
    .default({ claude: '', chatgpt: '', gemini: '' }),
});

type McpSettingsData = z.infer<typeof McpSettingsSchema>;

function getEnvMcpDefaults(): McpSettingsData {
  return {
    enabled: true,
    mcpUrl: (process.env.VITE_GERAKIN_MCP_URL || '').trim(),
    promptTemplate: DEFAULT_MCP_PROMPT_TEMPLATE,
    providerUrls: {
      claude: (process.env.VITE_CLAUDE_SETUP_URL || '').trim(),
      chatgpt: (process.env.VITE_CHATGPT_SETUP_URL || '').trim(),
      gemini: (process.env.VITE_GEMINI_SETUP_URL || '').trim(),
    },
  };
}

async function readMcpConfigPayload() {
  const defaults = getEnvMcpDefaults();
  const res = await pool.query<{ flags: Record<string, unknown> | null }>(
    `SELECT flags FROM app_settings WHERE id = 1`
  );
  const rawMcp = res.rows[0]?.flags && typeof res.rows[0].flags === 'object' ? res.rows[0].flags.mcp : undefined;
  const parsed = McpSettingsSchema.safeParse(rawMcp ?? {});
  const stored: McpSettingsData = parsed.success
    ? parsed.data
    : {
        enabled: true,
        mcpUrl: '',
        promptTemplate: '',
        providerUrls: { claude: '', chatgpt: '', gemini: '' },
      };

  const effective: McpSettingsData = {
    enabled: stored.enabled,
    mcpUrl: stored.mcpUrl || defaults.mcpUrl,
    promptTemplate: stored.promptTemplate || defaults.promptTemplate,
    providerUrls: {
      claude: stored.providerUrls.claude || defaults.providerUrls.claude,
      chatgpt: stored.providerUrls.chatgpt || defaults.providerUrls.chatgpt,
      gemini: stored.providerUrls.gemini || defaults.providerUrls.gemini,
    },
  };

  return { settings: stored, defaults, effective };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;
    const method = req.method || 'GET';

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (pathname === '/mcp') {
      const handled = await handleMcpRequest(req, res, url, async () => {
        const { effective } = await readMcpConfigPayload();
        return effective;
      });
      if (handled) return;
    }

    if (method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (tryServeSpa(res, pathname, method)) {
      return;
    }

    if (pathname === '/api/health' && method === 'GET') {
      const [u, o] = await Promise.all([
        pool.query<{ c: string }>(`SELECT COUNT(*) AS c FROM profiles`),
        pool.query<{ c: string }>(`SELECT COUNT(*) AS c FROM payment_orders`),
      ]);
      return sendJson(res, 200, {
        ok: true,
        db: 'postgresql',
        qris_live: isLiveQrisConfigured(),
        users: Number(u.rows[0]?.c || 0),
        orders: Number(o.rows[0]?.c || 0),
      });
    }

    if (pathname === '/api/public/offer' && method === 'GET') {
      const code = (url.searchParams.get('code') || 'default').toLowerCase();
      const [offerRes, plansRes] = await Promise.all([
        pool.query(`SELECT * FROM price_offers WHERE LOWER(code) = $1 AND active = TRUE LIMIT 1`, [code]),
        pool.query(`SELECT * FROM plans ORDER BY price_idr ASC`),
      ]);
      const offer =
        offerRes.rows[0] ||
        (await pool.query(`SELECT * FROM price_offers WHERE code = 'default' LIMIT 1`)).rows[0];
      return sendJson(res, 200, {
        offer: offer
          ? {
              ...offer,
              lifetime_price: Number(offer.lifetime_price),
              lifetime_strike: Number(offer.lifetime_strike),
              monthly_price: Number(offer.monthly_price),
              weekly_price: Number(offer.weekly_price),
              daily_price: Number(offer.daily_price),
            }
          : null,
        plans: plansRes.rows.map((p) => ({
          ...p,
          price_idr: Number(p.price_idr),
          strike_price_idr: p.strike_price_idr ? Number(p.strike_price_idr) : null,
        })),
      });
    }

    if (pathname.startsWith('/api/p/') && method === 'GET') {
      const id = pathname.slice('/api/p/'.length);
      const r = await pool.query<{ prompt: string }>(
        `SELECT prompt FROM prompt_shares WHERE id = $1 AND expires_at > now() LIMIT 1`,
        [id]
      );
      if (!r.rows[0]) {
        return sendHtml(res, 404, '<h1>Prompt tidak ditemukan atau sudah kedaluwarsa.</h1>');
      }
      const escaped = r.rows[0].prompt
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return sendHtml(
        res,
        200,
        `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Prompt Gerakin</title></head><body><pre style="white-space:pre-wrap;font-family:monospace;padding:24px">${escaped}</pre></body></html>`
      );
    }

    if (pathname === '/api/auth/google/start' && method === 'GET') {
      if (APP_TYPE === 'development') {
        return sendJson(res, 403, {
          error: 'Login Google dinonaktifkan di mode development.',
        });
      }
      pruneExpiredOAuthStates();
      const returnOrigin = resolveAllowedOrigin(url.searchParams.get('origin'));
      const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig();
      if (!clientId || !clientSecret) {
        return redirectAuthError(res, returnOrigin, 'Google OAuth belum dikonfigurasi di server.');
      }

      const recaptchaSecret = (process.env.RECAPTCHA_SECRET_KEY || '').trim();
      if (recaptchaSecret) {
        const recaptchaToken = (url.searchParams.get('recaptcha_token') || '').trim();
        if (!recaptchaToken) {
          return redirectAuthError(res, returnOrigin, 'Verifikasi reCAPTCHA diperlukan. Silakan coba lagi.');
        }
        try {
          const verifyParams = new URLSearchParams({
            secret: recaptchaSecret,
            response: recaptchaToken,
          });
          const remoteIp =
            (typeof req.headers['x-forwarded-for'] === 'string'
              ? req.headers['x-forwarded-for'].split(',')[0]?.trim()
              : '') || req.socket.remoteAddress || '';
          if (remoteIp) verifyParams.set('remoteip', remoteIp);

          const verifyRes = await fetch('https://www.google.com/recaptcha/api/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: verifyParams,
          });
          const verifyData = (await verifyRes.json().catch(() => ({}))) as {
            success?: boolean;
            score?: number;
          };
          if (!verifyRes.ok || !verifyData.success || (typeof verifyData.score === 'number' && verifyData.score < 0.3)) {
            return redirectAuthError(
              res,
              returnOrigin,
              'Verifikasi reCAPTCHA gagal. Silakan muat ulang halaman dan coba lagi.'
            );
          }
        } catch (err) {
          console.error('[recaptcha verify error]', err);
          return redirectAuthError(
            res,
            returnOrigin,
            'Gagal memverifikasi reCAPTCHA. Silakan coba lagi.'
          );
        }
      }

      const rawOffer = url.searchParams.get('offer_code')?.trim().toLowerCase() || '';
      const rawRef = url.searchParams.get('ref_code')?.trim().toUpperCase().slice(0, 20) || '';
      const rawTrial = url.searchParams.get('trial');
      const isTrialIntent = rawTrial !== null && rawTrial !== '0' && rawTrial !== 'false';

      const state = crypto.randomBytes(24).toString('hex');
      oauthStates.set(state, {
        returnOrigin,
        offerCode: rawOffer || null,
        refCode: rawRef || null,
        isTrialIntent,
        expiresAt: Date.now() + OAUTH_STATE_TTL_MS,
      });

      const googleAuthUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      googleAuthUrl.searchParams.set('client_id', clientId);
      googleAuthUrl.searchParams.set('redirect_uri', redirectUri);
      googleAuthUrl.searchParams.set('response_type', 'code');
      googleAuthUrl.searchParams.set('scope', 'openid email profile');
      googleAuthUrl.searchParams.set('state', state);
      googleAuthUrl.searchParams.set('prompt', 'select_account');

      return sendRedirect(res, googleAuthUrl.toString());
    }

    if (pathname === '/api/auth/google/callback' && method === 'GET') {
      pruneExpiredOAuthStates();
      const state = url.searchParams.get('state') || '';
      const code = url.searchParams.get('code') || '';
      const oauthError = url.searchParams.get('error') || '';

      const stateEntry = state ? oauthStates.get(state) : undefined;
      if (state) oauthStates.delete(state);

      const returnOrigin = stateEntry?.returnOrigin || getDefaultPublicOrigin();

      if (oauthError) {
        const msg =
          oauthError === 'access_denied'
            ? 'Login Google dibatalkan.'
            : `Login Google gagal (${oauthError}).`;
        return redirectAuthError(res, returnOrigin, msg);
      }

      if (!stateEntry || stateEntry.expiresAt <= Date.now() || !code) {
        return redirectAuthError(
          res,
          returnOrigin,
          'Sesi login Google tidak valid atau sudah kedaluwarsa. Silakan coba lagi.'
        );
      }

      const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig();
      if (!clientId || !clientSecret) {
        return redirectAuthError(res, returnOrigin, 'Google OAuth belum dikonfigurasi di server.');
      }

      try {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
          }),
        });
        const tokenData = (await tokenRes.json().catch(() => ({}))) as {
          access_token?: string;
          error?: string;
        };
        if (!tokenRes.ok || !tokenData.access_token) {
          return redirectAuthError(res, returnOrigin, 'Gagal menukar kode autentikasi Google.');
        }

        const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });
        const userInfo = (await userInfoRes.json().catch(() => ({}))) as {
          email?: string;
          email_verified?: boolean;
          name?: string;
        };
        if (!userInfoRes.ok || !userInfo.email || userInfo.email_verified !== true) {
          return redirectAuthError(
            res,
            returnOrigin,
            'Akun Google tidak memiliki email terverifikasi.'
          );
        }

        const email = userInfo.email.trim().toLowerCase();
        const name = (userInfo.name || email.split('@')[0]).trim();
        const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
        const isAdmin = email === adminEmail;

        const existing = await pool.query<ProfileRow>(
          `SELECT * FROM profiles WHERE email = $1 LIMIT 1`,
          [email]
        );
        let profile = existing.rows[0];
        let isNewUser = false;

        if (!profile) {
          if (isAdmin) {
            const ins = await pool.query<ProfileRow>(
              `INSERT INTO profiles (email, name, plan_slug, status, role, expires_at, credits, token_balance, notes)
               VALUES ($1, $2, 'lifetime', 'active', 'admin', NULL, 999999, 9999999, '[admin] no limit')
               RETURNING *`,
              [email, name]
            );
            profile = ins.rows[0];
          } else {
            const ins = await pool.query<ProfileRow>(
              `INSERT INTO profiles (email, name, plan_slug, status, role, expires_at, credits, ref_code, offer_code)
               VALUES ($1, $2, 'free', 'active', 'user', NULL, 2, $3, $4)
               RETURNING *`,
              [email, name, stateEntry.refCode, stateEntry.offerCode]
            );
            profile = ins.rows[0];
            isNewUser = true;
          }
        } else if (isAdmin) {
          const upd = await pool.query<ProfileRow>(
            `UPDATE profiles
             SET name = COALESCE(NULLIF($2, ''), name),
                 role = 'admin',
                 plan_slug = 'lifetime',
                 status = 'active',
                 expires_at = NULL,
                 credits = GREATEST(credits, 999999),
                 token_balance = GREATEST(token_balance, 9999999),
                 updated_at = now()
             WHERE user_id = $1
             RETURNING *`,
            [profile.user_id, name]
          );
          profile = upd.rows[0] || profile;
        }

        const clientIp = getClientIp(req);
        const token = await issueSession(profile.user_id, clientIp);
        const queryParams = `oauth_token=${encodeURIComponent(token)}${isNewUser ? '&new_user=1' : ''}`;
        return sendRedirect(res, `${returnOrigin}/auth/dashboard?${queryParams}`);
      } catch (err) {
        console.error('[google oauth callback error]', err);
        return redirectAuthError(
          res,
          returnOrigin,
          'Terjadi gangguan saat verifikasi Google OAuth. Silakan coba lagi.'
        );
      }
    }

    if ((pathname === '/api/auth/dev-admin' || pathname === '/api/auth/login') && method === 'POST') {
      if (APP_TYPE !== 'development') {
        return sendJson(res, 403, {
          error: 'Login username/password hanya tersedia di mode development.',
        });
      }
      const body = await readBody(req);
      const adminEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
      const adminPass = process.env.ADMIN_PASS || 'admin123';
      const adminPrefix = adminEmail.split('@')[0];

      const hasCredentials =
        pathname === '/api/auth/login' ||
        body.username !== undefined ||
        body.email !== undefined ||
        body.password !== undefined;

      if (hasCredentials) {
        const identifier = String(body.username ?? body.email ?? '').trim().toLowerCase();
        const password = String(body.password ?? '');
        const validUser =
          identifier === adminEmail || identifier === 'admin' || identifier === adminPrefix;
        if (!validUser || password !== adminPass) {
          return sendJson(res, 401, { error: 'Username/email atau password salah.' });
        }
      }

      const upsert = await pool.query<ProfileRow>(
        `INSERT INTO profiles (email, name, plan_slug, status, role, expires_at, credits, token_balance, notes)
         VALUES ($1, 'Admin Pemilik', 'lifetime', 'active', 'admin', NULL, 999999, 9999999, '[admin] no limit')
         ON CONFLICT (email) DO UPDATE SET
           role = 'admin',
           plan_slug = 'lifetime',
           status = 'active',
           expires_at = NULL,
           credits = GREATEST(profiles.credits, 999999),
           token_balance = GREATEST(profiles.token_balance, 9999999),
           updated_at = now()
         RETURNING *`,
        [adminEmail]
      );
      const profile = upsert.rows[0];
      const clientIp = getClientIp(req);
      const token = await issueSession(profile.user_id, clientIp);
      if (clientIp) profile.last_login_ip = clientIp;
      const accountPayload = await getAccountPayload(profile);
      return sendJson(res, 200, {
        token,
        user: accountPayload,
        account: accountPayload,
      });
    }

    const user = await getAuthUser(req);
    if (!user) {
      return sendJson(res, 401, { error: 'Sesi login tidak ditemukan. Silakan masuk kembali.' });
    }

    if ((pathname === '/api/account/me' || pathname === '/api/auth/me') && method === 'GET') {
      const plansRes = await pool.query(`SELECT * FROM plans ORDER BY price_idr ASC`);
      return sendJson(res, 200, {
        account: await getAccountPayload(user),
        plans: plansRes.rows,
      });
    }

    if (pathname === '/api/account/claim' && method === 'POST') {
      const body = await readBody(req);
      const what = String(body.what || '');
      const code = String(body.code || '').trim();
      if (what === 'ref' && code && !user.ref_code) {
        const aff = await pool.query<{ code: string }>(
          `SELECT code FROM affiliates WHERE UPPER(code) = UPPER($1) AND status = 'approved' AND user_id <> $2 LIMIT 1`,
          [code, user.user_id]
        );
        if (aff.rows[0]) {
          await pool.query(`UPDATE profiles SET ref_code = $2, updated_at = now() WHERE user_id = $1`, [
            user.user_id,
            aff.rows[0].code,
          ]);
          user.ref_code = aff.rows[0].code;
        }
      } else if (what === 'offer' && code) {
        await pool.query(`UPDATE profiles SET offer_code = $2, updated_at = now() WHERE user_id = $1`, [
          user.user_id,
          code.toLowerCase(),
        ]);
        user.offer_code = code.toLowerCase();
      }
      return sendJson(res, 200, { account: await getAccountPayload(user) });
    }

    if (pathname === '/api/account/delete' && method === 'POST') {
      await pool.query(`DELETE FROM profiles WHERE user_id = $1`, [user.user_id]);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/quota/reserve' && method === 'POST') {
      const body = await readBody(req);
      const kind = (body.kind as 'export' | 'ai' | 'tts' | 'transcribe') || 'export';
      const resolution = String(body.resolution || '720p');
      const creditCost = resolution === '4k' ? 6 : resolution === '1080p' ? 3 : 2;
      const account = await getAccountPayload(user);

      if (user.role !== 'admin') {
        if (user.status !== 'active') {
          return sendJson(res, 403, { error: 'Akun dinonaktifkan. Hubungi admin.' });
        }
        if (user.expires_at && new Date(user.expires_at).getTime() <= Date.now()) {
          return sendJson(res, 403, { error: 'Masa aktif paketmu habis. Proyekmu aman.' });
        }
        if (kind === 'export') {
          const heldRes = await pool.query<{ held: string }>(
            `SELECT COALESCE(SUM(amount), 0) AS held
             FROM quota_reservations
             WHERE user_id = $1 AND kind = 'export' AND status = 'held' AND expires_at > now()`,
            [user.user_id]
          );
          const heldCount = Number(heldRes.rows[0]?.held || 0);
          if (user.plan_slug === 'credits') {
            if (account.credits - heldCount < creditCost) {
              return sendJson(res, 402, {
                error: `Kreditmu kurang buat export. Sisa kreditmu ${account.credits}, sekali export butuh ${creditCost} kredit.`,
                reason: 'export',
              });
            }
          } else if (account.usage.exportsMonth + heldCount >= account.limits.exports_month) {
            return sendJson(res, 402, {
              error: 'Jatah export paketmu sudah habis. Upgrade untuk lanjut export.',
              reason: 'export',
            });
          }
        }
      }

      const amount = user.plan_slug === 'credits' && kind === 'export' ? creditCost : 1;
      const ins = await pool.query<{ id: string }>(
        `INSERT INTO quota_reservations (user_id, kind, amount, status, expires_at)
         VALUES ($1, $2, $3, 'held', now() + interval '30 minutes')
         RETURNING id`,
        [user.user_id, kind, amount]
      );
      return sendJson(res, 200, { reservation_id: ins.rows[0].id, cost: creditCost });
    }

    if (pathname === '/api/quota/commit' && method === 'POST') {
      const body = await readBody(req);
      const reservationId = String(body.reservation_id || '');
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const upd = await client.query<{ id: string; kind: string; amount: number }>(
          `UPDATE quota_reservations SET status = 'committed'
           WHERE id = $1 AND user_id = $2 AND status = 'held'
           RETURNING id, kind, amount`,
          [reservationId, user.user_id]
        );
        if (upd.rows[0]) {
          const r = upd.rows[0];
          if (user.plan_slug === 'credits' && r.kind === 'export' && user.role !== 'admin') {
            await client.query(
              `UPDATE profiles SET credits = GREATEST(0, credits - $2), updated_at = now() WHERE user_id = $1`,
              [user.user_id, r.amount]
            );
          }
          await client.query(
            `INSERT INTO usage_events (user_id, kind, amount) VALUES ($1, $2, 1)`,
            [user.user_id, r.kind]
          );
        }
        await client.query('COMMIT');
      } catch (e) {
        await client.query('ROLLBACK').catch(() => {});
        throw e;
      } finally {
        client.release();
      }
      const fresh = (await pool.query<ProfileRow>(`SELECT * FROM profiles WHERE user_id = $1`, [user.user_id])).rows[0] || user;
      return sendJson(res, 200, { ok: true, account: await getAccountPayload(fresh) });
    }

    if (pathname === '/api/quota/release' && method === 'POST') {
      const body = await readBody(req);
      const reservationId = String(body.reservation_id || '');
      await pool.query(
        `UPDATE quota_reservations SET status = 'released'
         WHERE id = $1 AND user_id = $2 AND status = 'held'`,
        [reservationId, user.user_id]
      );
      return sendJson(res, 200, { ok: true });
    }

    // QRIS GoPay Checkout (pola SnapClips / YourClip)
    if (pathname === '/api/billing/qris' && method === 'POST') {
      const body = await readBody(req);
      const planSlug = String(body.plan_slug || 'lifetime');
      const refCode = body.ref_code ? String(body.ref_code).trim().toUpperCase() : null;

      let baseAmount = 149000;
      if (planSlug === 'credits_20') baseAmount = 10000;
      else if (planSlug === 'credits_50') baseAmount = 20000;
      else if (planSlug === 'credits_150') baseAmount = 50000;
      else {
        const planRes = await pool.query<{ price_idr: string }>(
          `SELECT price_idr FROM plans WHERE slug = $1`,
          [planSlug]
        );
        const price = Number(planRes.rows[0]?.price_idr || 0);
        if (!price) return sendJson(res, 400, { error: 'Paket yang dipilih tidak valid.' });
        baseAmount = price;
      }

      const existing = await pool.query<PaymentOrderRow>(
        `SELECT * FROM payment_orders
         WHERE user_id = $1 AND plan_slug = $2 AND status = 'pending' AND expires_at > now()
         ORDER BY created_at DESC LIMIT 1`,
        [user.user_id, planSlug]
      );
      if (existing.rows[0]) {
        return sendJson(res, 200, { order: serializeOrder(existing.rows[0]) });
      }

      const gw = await createGatewayQris(baseAmount);
      const ins = await pool.query<PaymentOrderRow>(
        `INSERT INTO payment_orders
           (user_id, plan_slug, amount, base_amount, status, provider, provider_qris_id, provider_transaction_ref, qr_code, qr_url, ref_code, simulated, expires_at)
         VALUES ($1, $2, $3, $4, 'pending', 'gopay_qris', $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          user.user_id,
          planSlug,
          gw.amount,
          gw.baseAmount,
          gw.providerQrisId,
          gw.providerTransactionRef,
          gw.qrCode,
          gw.qrUrl,
          refCode,
          Boolean(gw.simulated),
          gw.expiresAt,
        ]
      );
      return sendJson(res, 200, { order: serializeOrder(ins.rows[0]) });
    }

    if (pathname.startsWith('/api/billing/qris/') && pathname.endsWith('/cancel') && method === 'POST') {
      const orderId = pathname.slice('/api/billing/qris/'.length, -'/cancel'.length);
      const ordRes = await pool.query<PaymentOrderRow>(
        `SELECT * FROM payment_orders WHERE id = $1 AND user_id = $2`,
        [orderId, user.user_id]
      );
      const order = ordRes.rows[0];
      if (!order) return sendJson(res, 404, { error: 'Order QRIS tidak ditemukan.' });
      if (order.status === 'pending') {
        await cancelGatewayQris(order.provider_qris_id).catch(() => {});
        const upd = await pool.query<PaymentOrderRow>(
          `UPDATE payment_orders SET status = 'cancelled', updated_at = now() WHERE id = $1 RETURNING *`,
          [order.id]
        );
        return sendJson(res, 200, { order: serializeOrder(upd.rows[0]) });
      }
      return sendJson(res, 200, { order: serializeOrder(order) });
    }

    if (pathname.startsWith('/api/billing/qris/') && pathname.endsWith('/simulate-paid') && method === 'POST') {
      if (isLiveQrisConfigured() && user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Simulasi hanya tersedia di mode dev lokal.' });
      }
      const orderId = pathname.slice('/api/billing/qris/'.length, -'/simulate-paid'.length);
      const ordRes = await pool.query<PaymentOrderRow>(
        `SELECT * FROM payment_orders WHERE id = $1 AND (user_id = $2 OR $3 = 'admin')`,
        [orderId, user.user_id, user.role]
      );
      const order = ordRes.rows[0];
      if (!order) return sendJson(res, 404, { error: 'Order QRIS tidak ditemukan.' });
      const updated = await activateOrderForUser(order.id, `SIM-${Date.now()}`);
      const fresh = (await pool.query<ProfileRow>(`SELECT * FROM profiles WHERE user_id = $1`, [order.user_id])).rows[0] || user;
      return sendJson(res, 200, {
        order: serializeOrder(updated),
        account: await getAccountPayload(fresh),
      });
    }

    if (pathname.startsWith('/api/billing/qris/') && method === 'GET') {
      const orderId = pathname.slice('/api/billing/qris/'.length);
      const ordRes = await pool.query<PaymentOrderRow>(
        `SELECT * FROM payment_orders WHERE id = $1 AND (user_id = $2 OR $3 = 'admin')`,
        [orderId, user.user_id, user.role]
      );
      let order = ordRes.rows[0];
      if (!order) return sendJson(res, 404, { error: 'Order QRIS tidak ditemukan.' });

      if (order.status === 'pending') {
        if (isLiveQrisConfigured()) {
          const check = await checkGatewayPayment(Number(order.amount), order.provider_transaction_ref);
          if (check.paid) {
            order = await activateOrderForUser(order.id, check.transactionId || order.provider_transaction_ref);
          } else if (new Date(order.expires_at).getTime() <= Date.now()) {
            order = (
              await pool.query<PaymentOrderRow>(
                `UPDATE payment_orders SET status = 'expired', updated_at = now() WHERE id = $1 RETURNING *`,
                [order.id]
              )
            ).rows[0];
          }
        } else if (new Date(order.expires_at).getTime() <= Date.now()) {
          order = (
            await pool.query<PaymentOrderRow>(
              `UPDATE payment_orders SET status = 'expired', updated_at = now() WHERE id = $1 RETURNING *`,
              [order.id]
            )
          ).rows[0];
        }
      }
      const fresh = (await pool.query<ProfileRow>(`SELECT * FROM profiles WHERE user_id = $1`, [user.user_id])).rows[0] || user;
      return sendJson(res, 200, {
        order: serializeOrder(order),
        account: await getAccountPayload(fresh),
      });
    }

    // BYOK Keys (AES-256-GCM terenkripsi)
    if (pathname === '/api/keys' && method === 'POST') {
      const body = await readBody(req);
      const provider = body.provider;
      if (provider !== 'gemini' && provider !== 'elevenlabs' && provider !== 'claude') return sendJson(res, 400, { error: 'Penyedia API tidak didukung.' });
      const apiKey = String(body.api_key || '').trim();
      if (apiKey.length < 8) return sendJson(res, 400, { error: 'API key tidak valid.' });
      const enc = encryptUserApiKey(user.user_id, apiKey);
      await pool.query(
        `INSERT INTO user_keys (user_id, provider, ciphertext, iv, auth_tag, last4, status, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'active', now())
         ON CONFLICT (user_id, provider) DO UPDATE SET
           ciphertext = EXCLUDED.ciphertext,
           iv = EXCLUDED.iv,
           auth_tag = EXCLUDED.auth_tag,
           last4 = EXCLUDED.last4,
           updated_at = now()`,
        [user.user_id, provider, enc.ciphertext, enc.iv, enc.authTag, enc.last4]
      );
      return sendJson(res, 200, { ok: true, provider, last4: enc.last4 });
    }

    if (pathname === '/api/keys' && method === 'DELETE') {
      const provider = url.searchParams.get('provider');
      if (!provider || !['gemini', 'elevenlabs', 'claude'].includes(provider)) return sendJson(res, 400, { error: 'Penyedia API tidak didukung.' });
      await pool.query(`DELETE FROM user_keys WHERE user_id = $1 AND provider = $2`, [
        user.user_id,
        provider,
      ]);
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/ai/ask' && method === 'POST') {
      const body = await readBody(req);
      const provider = body.provider === 'claude' ? 'claude' : 'gemini';
      const prompt = String(body.prompt || '');
      if (!prompt) return sendJson(res, 400, { error: 'Prompt kosong.' });

      const keyRes = await pool.query<{ ciphertext: string; iv: string; auth_tag: string }>(
        `SELECT ciphertext, iv, auth_tag FROM user_keys WHERE user_id = $1 AND provider = $2 LIMIT 1`,
        [user.user_id, provider]
      );
      const keyRec = keyRes.rows[0];
      if (!keyRec) {
        return sendJson(res, 400, {
          error: `Belum ada API key ${provider === 'claude' ? 'Claude' : 'Gemini'} tersimpan. Masukkan key dulu atau pakai mode Kirim ke AI manual.`,
        });
      }
      const apiKey = decryptUserApiKey(user.user_id, {
        ciphertext: keyRec.ciphertext,
        iv: keyRec.iv,
        authTag: keyRec.auth_tag,
      });

      if (provider === 'claude') {
        const aiRes = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: String(body.model || 'claude-3-5-sonnet-latest'),
            max_tokens: 4096,
            messages: [{ role: 'user', content: prompt }],
          }),
        });
        if (!aiRes.ok) {
          return sendJson(res, 502, { error: `Claude API error (${aiRes.status}). Coba cek key atau pakai mode manual.` });
        }
        const data = (await aiRes.json()) as { content?: Array<{ text?: string }> };
        return sendJson(res, 200, {
          text: data.content?.map((c) => c.text || '').join('') || '',
          provider: 'claude',
        });
      } else {
        const model = String(body.model || 'gemini-2.5-flash');
        const aiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          }
        );
        if (!aiRes.ok) {
          return sendJson(res, 502, { error: `Gemini API error (${aiRes.status}). Coba cek key atau pakai mode manual.` });
        }
        const data = (await aiRes.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        return sendJson(res, 200, {
          text: data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '',
          provider: 'gemini',
        });
      }
    }

    if (pathname === '/api/prompts/build' && method === 'POST') {
      if (!requirePermission(res, user, 'studio:use')) return;
      if (!checkPromptRateLimit(user.user_id)) {
        return sendJson(res, 429, {
          error: 'Terlalu banyak permintaan build prompt (maks 30/menit). Tunggu sebentar lalu coba lagi.',
        });
      }
      const body = await readBody(req);
      const kind = String(body.kind || '') as PromptBuildKind;
      if (!['ideas', 'narration', 'animation', 'voice', 'revision'].includes(kind)) {
        return sendJson(res, 400, { error: 'Jenis prompt tidak valid.' });
      }
      const project = body.project as ProjectData | undefined;
      if (!project || typeof project !== 'object') {
        return sendJson(res, 400, { error: 'Data proyek wajib disertakan.' });
      }
      const extra = (body.extra && typeof body.extra === 'object' ? body.extra : {}) as Record<string, unknown>;
      const rawPrompt = buildServerPrompt(kind, project, extra);
      if (!rawPrompt) {
        return sendJson(res, 400, { error: 'Prompt tidak dapat dibuat dari data yang diberikan.' });
      }
      const { prompt, watermarkId } = applyPromptWatermark(rawPrompt, user.user_id);
      return sendJson(res, 200, { prompt, kind, watermark_id: watermarkId });
    }

    if (pathname === '/api/prompts/ticket' && method === 'POST') {
      if (!requirePermission(res, user, 'studio:use')) return;
      if (!checkPromptRateLimit(user.user_id)) {
        return sendJson(res, 429, {
          error: 'Terlalu banyak permintaan tiket prompt (maks 30/menit). Tunggu sebentar lalu coba lagi.',
        });
      }
      pruneExpiredPromptTickets();
      const body = await readBody(req);
      const kind = String(body.kind || 'custom');
      let promptText = typeof body.prompt === 'string' ? body.prompt.trim() : '';

      if (!promptText && body.project && typeof body.project === 'object') {
        if (!['ideas', 'narration', 'animation', 'voice', 'revision'].includes(kind)) {
          return sendJson(res, 400, { error: 'Jenis prompt tidak valid.' });
        }
        const extra = (body.extra && typeof body.extra === 'object' ? body.extra : {}) as Record<string, unknown>;
        const rawPrompt = buildServerPrompt(kind as PromptBuildKind, body.project as ProjectData, extra);
        if (rawPrompt) {
          promptText = applyPromptWatermark(rawPrompt, user.user_id).prompt;
        }
      }

      if (!promptText) {
        return sendJson(res, 400, { error: 'Prompt tidak boleh kosong.' });
      }

      const ticket = crypto.randomBytes(24).toString('hex');
      promptTickets.set(ticket, {
        userId: user.user_id,
        prompt: promptText,
        kind,
        expiresAt: Date.now() + PROMPT_TICKET_TTL_MS,
      });
      return sendJson(res, 200, {
        ticket,
        ticket_url: `/api/prompts/ticket/${ticket}`,
        expires_in: Math.round(PROMPT_TICKET_TTL_MS / 1000),
      });
    }

    if (pathname.startsWith('/api/prompts/ticket/') && method === 'GET') {
      if (!requirePermission(res, user, 'studio:use')) return;
      pruneExpiredPromptTickets();
      const ticket = decodeURIComponent(pathname.slice('/api/prompts/ticket/'.length)).trim();
      const entry = ticket ? promptTickets.get(ticket) : undefined;
      if (ticket) promptTickets.delete(ticket);

      if (!entry || entry.expiresAt <= Date.now() || entry.userId !== user.user_id) {
        return sendJson(res, 404, {
          error: 'Tiket prompt tidak ditemukan atau sudah kedaluwarsa.',
        });
      }
      return sendJson(res, 200, { prompt: entry.prompt, kind: entry.kind });
    }

    if (pathname === '/api/prompt/share' && method === 'POST') {
      const body = await readBody(req);
      const prompt = String(body.prompt || '');
      if (!prompt) return sendJson(res, 400, { error: 'Prompt tidak boleh kosong.' });
      const id = crypto.randomBytes(5).toString('hex');
      await pool.query(
        `INSERT INTO prompt_shares (id, prompt, expires_at) VALUES ($1, $2, now() + interval '24 hours')`,
        [id, prompt]
      );
      return sendJson(res, 200, { id, url: `/api/p/${id}` });
    }

    if (pathname === '/api/sfx/pick' && method === 'POST') {
      const body = await readBody(req);
      const text = String(body.sceneText || '').toLowerCase();
      const picks: string[] = [];
      if (/ledak|boom|kaget|pukul|jatuh/.test(text)) picks.push('boom');
      if (/cepat|lari|terbang|geser|pindah/.test(text)) picks.push('whoosh');
      if (/uang|koin|beli|harga|diskon|promo/.test(text)) picks.push('coin');
      if (/berhasil|sukses|menang|selesai|centang/.test(text)) picks.push('chime');
      if (/jam|waktu|detik|tunggu|deadline/.test(text)) picks.push('tick');
      if (picks.length === 0) picks.push('pop');
      return sendJson(res, 200, { picks });
    }

    if (pathname === '/api/projects/list' && method === 'GET') {
      if (!requirePermission(res, user, 'projects:manage')) return;
      const r = await pool.query(
        `SELECT * FROM projects WHERE user_id = $1 ORDER BY updated_at DESC`,
        [user.user_id]
      );
      return sendJson(res, 200, { projects: r.rows });
    }

    if ((pathname === '/api/projects' && method === 'POST') || (pathname === '/api/projects/put' && method === 'PUT')) {
      if (!requirePermission(res, user, 'projects:manage')) return;
      const body = await readBody(req);
      const id = String(body.id || crypto.randomUUID());
      const name = String(body.name || 'Proyek Tanpa Judul');
      const data = JSON.stringify((body.data as Record<string, unknown>) || {});

      const r = await pool.query(
        `INSERT INTO projects (id, user_id, name, data, scene_count, duration_sec, updated_at)
         VALUES ($1, $2, $3, $4::jsonb, $5, $6, now())
         ON CONFLICT (id) DO UPDATE SET
           name = EXCLUDED.name,
           data = EXCLUDED.data,
           scene_count = EXCLUDED.scene_count,
           duration_sec = EXCLUDED.duration_sec,
           updated_at = now()
         WHERE projects.user_id = $2
         RETURNING *`,
        [id, user.user_id, name, data, Number(body.scene_count || 0), Number(body.duration_sec || 0)]
      );
      return sendJson(res, 200, { project: r.rows[0] });
    }

    // Affiliate
    if (pathname === '/api/affiliate/check' && method === 'GET') {
      const code = (url.searchParams.get('code') || '').trim();
      const r = await pool.query<{ code: string }>(
        `SELECT code FROM affiliates WHERE UPPER(code) = UPPER($1) AND status = 'approved' AND user_id <> $2 LIMIT 1`,
        [code, user.user_id]
      );
      return sendJson(res, 200, { valid: Boolean(r.rows[0]), code: r.rows[0]?.code || null });
    }

    if (pathname === '/api/affiliate/me' && method === 'GET') {
      const affRes = await pool.query(`SELECT * FROM affiliates WHERE user_id = $1 LIMIT 1`, [user.user_id]);
      const aff = affRes.rows[0] || null;
      if (!aff) {
        return sendJson(res, 200, {
          affiliate: null,
          stats: { clicks: 0, signups: 0, paid_count: 0, pending_commission: 0, paid_commission: 0 },
          sales: [],
        });
      }
      const [salesRes, signupsRes] = await Promise.all([
        pool.query(`SELECT * FROM affiliate_sales WHERE affiliate_id = $1 ORDER BY created_at DESC`, [aff.id]),
        pool.query<{ c: string }>(
          `SELECT COUNT(*) AS c FROM profiles WHERE UPPER(ref_code) = UPPER($1)`,
          [aff.code]
        ),
      ]);
      const sales = salesRes.rows;
      const pendingCommission = sales
        .filter((s) => s.status === 'pending')
        .reduce((acc, s) => acc + Number(s.commission_idr), 0);
      const paidCommission = sales
        .filter((s) => s.status === 'paid')
        .reduce((acc, s) => acc + Number(s.commission_idr), 0);
      return sendJson(res, 200, {
        affiliate: aff,
        stats: {
          clicks: Number(aff.clicks || 0),
          signups: Number(signupsRes.rows[0]?.c || 0),
          paid_count: sales.length,
          pending_commission: pendingCommission,
          paid_commission: paidCommission,
        },
        sales,
      });
    }

    if (pathname === '/api/affiliate-apply/submit' && method === 'POST') {
      if (!['lifetime', 'monthly'].includes(user.plan_slug) && user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Program affiliate khusus pengguna paket Bulanan atau Lifetime.' });
      }
      const body = await readBody(req);
      const wa = String(body.wa_number || '').trim();
      const bankName = String(body.bank_name || '').trim();
      const bankAccount = String(body.bank_account || '').trim();
      const ewallet = String(body.ewallet || '').trim();
      if (!wa) return sendJson(res, 400, { error: 'Nomor WhatsApp wajib diisi.' });

      const prefix = (user.name || 'GRK').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5) || 'GRK';
      const code = `${prefix}${Math.floor(100 + Math.random() * 899)}`;
      const status = user.role === 'admin' ? 'approved' : 'pending';
      const r = await pool.query(
        `INSERT INTO affiliates (user_id, code, wa_number, bank_name, bank_account, ewallet, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (user_id) DO UPDATE SET
           wa_number = EXCLUDED.wa_number,
           bank_name = EXCLUDED.bank_name,
           bank_account = EXCLUDED.bank_account,
           ewallet = EXCLUDED.ewallet,
           updated_at = now()
         RETURNING *`,
        [user.user_id, code, wa, bankName, bankAccount, ewallet, status]
      );
      return sendJson(res, 200, { affiliate: r.rows[0] });
    }

    if (pathname === '/api/updates/list' && method === 'GET') {
      const r = await pool.query(`SELECT * FROM updates ORDER BY published_at DESC`);
      return sendJson(res, 200, { updates: r.rows });
    }

    if (pathname === '/api/tutorials' && method === 'GET') {
      if (!requirePermission(res, user, 'tutorial:view')) return;
      const includeAll = hasPermission(user.role, 'admin:tutorials:manage') && url.searchParams.get('all') === '1';
      const r = await pool.query(
        includeAll
          ? `SELECT * FROM tutorials ORDER BY sort_order ASC, updated_at DESC`
          : `SELECT * FROM tutorials WHERE published = TRUE ORDER BY sort_order ASC, updated_at DESC`
      );
      return sendJson(res, 200, { tutorials: r.rows });
    }

    if (pathname === '/api/feedback/send' && method === 'POST') {
      const body = await readBody(req);
      const text = String(body.body || '').trim();
      if (!text) return sendJson(res, 400, { error: 'Pesan feedback tidak boleh kosong.' });
      const kind = ['saran', 'masalah', 'lainnya'].includes(String(body.kind))
        ? String(body.kind)
        : 'saran';
      const r = await pool.query(
        `INSERT INTO feedback (user_id, email, kind, body, page)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [user.user_id, user.email, kind, text, String(body.page || '/')]
      );
      return sendJson(res, 200, { feedback: r.rows[0] });
    }

    // Authenticated MCP config & status
    if (pathname === '/api/mcp-config' && method === 'GET') {
      const { effective } = await readMcpConfigPayload();
      return sendJson(res, 200, { config: effective });
    }

    if (pathname === '/api/mcp-status' && method === 'GET') {
      const [row, { effective }] = await Promise.all([
        ensureMcpConnection(user.user_id),
        readMcpConfigPayload(),
      ]);
      const fallbackBaseUrl = `${getDefaultPublicOrigin()}/mcp`;
      return sendJson(res, 200, buildMcpStatusPayload(row, effective, fallbackBaseUrl));
    }

    if (pathname === '/api/mcp-token/rotate' && method === 'POST') {
      const [row, { effective }] = await Promise.all([
        rotateMcpToken(user.user_id),
        readMcpConfigPayload(),
      ]);
      const fallbackBaseUrl = `${getDefaultPublicOrigin()}/mcp`;
      return sendJson(res, 200, buildMcpStatusPayload(row, effective, fallbackBaseUrl));
    }

    if (pathname === '/api/mcp-decode' && method === 'POST') {
      if (!requirePermission(res, user, 'studio:use')) return;
      const body = await readBody(req);
      const projectId = String(body.projectId || '').trim();
      const packet = String(body.packet || '').trim();
      if (!projectId) return sendJson(res, 400, { error: 'projectId wajib diisi.' });
      if (!packet) return sendJson(res, 400, { error: 'Paket GRK1 wajib diisi.' });
      try {
        const applied = await applyDecodedGerakinPacket(user.user_id, projectId, packet);
        return sendJson(res, 200, {
          ok: true,
          kind: applied.kind,
          projectId: applied.projectId,
          result: {
            saved: applied.result.saved,
            packet: applied.result.packet,
          },
          project: applied.result.project,
        });
      } catch (err) {
        return sendJson(res, 400, {
          error: err instanceof Error ? err.message : 'Paket GRK1 tidak valid.',
        });
      }
    }

    // Admin routes
    if (pathname.startsWith('/api/admin/')) {
      if (!requirePermission(res, user, 'admin:analytics')) return;

      if (pathname === '/api/admin/overview' && method === 'GET') {
        const [profiles, plans, offers, orders, affiliates, affSales, feedback, updates, usageCount] =
          await Promise.all([
            pool.query(`SELECT user_id, email, name, role, status, plan_slug, credits, expires_at, last_login_ip FROM profiles ORDER BY created_at DESC`),
            pool.query(`SELECT * FROM plans ORDER BY price_idr ASC`),
            pool.query(`SELECT * FROM price_offers`),
            pool.query(`SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT 100`),
            pool.query(`SELECT * FROM affiliates ORDER BY created_at DESC`),
            pool.query(`SELECT * FROM affiliate_sales ORDER BY created_at DESC`),
            pool.query(`SELECT * FROM feedback ORDER BY created_at DESC LIMIT 100`),
            pool.query(`SELECT * FROM updates ORDER BY published_at DESC`),
            pool.query<{ c: string }>(`SELECT COUNT(*) AS c FROM usage_events`),
          ]);
        const keys = await pool.query<{ user_id: string; provider: string; last4: string; status: string }>(
          `SELECT user_id, provider, last4, status FROM user_keys`
        );
        return sendJson(res, 200, {
          profiles: profiles.rows.map((p) => ({
            ...p,
            credits: Number(p.credits),
            lastLoginIp: p.last_login_ip ?? null,
            last_login_ip: p.last_login_ip ?? null,
            keys: keys.rows.filter((k) => k.user_id === p.user_id),
          })),
          plans: plans.rows,
          offers: offers.rows,
          orders: orders.rows.map((o) => serializeOrder(o as PaymentOrderRow)),
          affiliates: affiliates.rows,
          affiliate_sales: affSales.rows,
          feedback: feedback.rows,
          updates: updates.rows,
          usage_count: Number(usageCount.rows[0]?.c || 0),
        });
      }

      if (pathname === '/api/admin/users' && method === 'GET') {
        if (!requirePermission(res, user, 'admin:users:manage')) return;
        const [profiles, keys] = await Promise.all([
          pool.query(`SELECT user_id, email, name, role, status, plan_slug, credits, expires_at, last_login_ip FROM profiles ORDER BY created_at DESC`),
          pool.query<{ user_id: string; provider: string; last4: string; status: string }>(
            `SELECT user_id, provider, last4, status FROM user_keys`
          ),
        ]);
        return sendJson(res, 200, {
          users: profiles.rows.map((p) => ({
            ...p,
            credits: Number(p.credits),
            lastLoginIp: p.last_login_ip ?? null,
            last_login_ip: p.last_login_ip ?? null,
            keys: keys.rows.filter((k) => k.user_id === p.user_id),
          })),
        });
      }

      if (pathname === '/api/admin/user/update' && method === 'POST') {
        if (!requirePermission(res, user, 'admin:users:manage')) return;
        const body = await readBody(req);
        const uid = String(body.user_id || '');
        if (!uid) return sendJson(res, 400, { error: 'user_id wajib diisi.' });
        if (body.plan_slug) {
          await pool.query(`UPDATE profiles SET plan_slug = $2, updated_at = now() WHERE user_id = $1`, [uid, String(body.plan_slug)]);
        }
        if (body.status === 'active' || body.status === 'disabled') {
          await pool.query(`UPDATE profiles SET status = $2, updated_at = now() WHERE user_id = $1`, [uid, body.status]);
        }
        if (typeof body.credits === 'number') {
          await pool.query(`UPDATE profiles SET credits = $2, updated_at = now() WHERE user_id = $1`, [uid, body.credits]);
        }
        return sendJson(res, 200, { ok: true });
      }

      if (pathname === '/api/admin/affiliate/decide' && method === 'POST') {
        if (!requirePermission(res, user, 'admin:users:manage')) return;
        const body = await readBody(req);
        const status = body.status === 'approved' ? 'approved' : 'rejected';
        const r = await pool.query(
          `UPDATE affiliates SET status = $2, updated_at = now() WHERE id = $1 RETURNING *`,
          [String(body.affiliate_id), status]
        );
        if (!r.rows[0]) return sendJson(res, 404, { error: 'Affiliate tidak ditemukan.' });
        return sendJson(res, 200, { ok: true, affiliate: r.rows[0] });
      }

      if (pathname === '/api/admin/order/mark-paid' && method === 'POST') {
        if (!requirePermission(res, user, 'admin:pricing:manage')) return;
        const body = await readBody(req);
        const updated = await activateOrderForUser(String(body.order_id), `MANUAL-${Date.now()}`);
        if (!updated) return sendJson(res, 404, { error: 'Order tidak ditemukan.' });
        return sendJson(res, 200, { ok: true, order: serializeOrder(updated) });
      }

      if (pathname === '/api/admin/tutorials' && method === 'GET') {
        if (!requirePermission(res, user, 'admin:tutorials:manage')) return;
        const r = await pool.query(`SELECT * FROM tutorials ORDER BY sort_order ASC, updated_at DESC`);
        return sendJson(res, 200, { tutorials: r.rows });
      }

      if (pathname === '/api/admin/tutorials' && method === 'POST') {
        if (!requirePermission(res, user, 'admin:tutorials:manage')) return;
        const body = await readBody(req);
        const title = String(body.title || '').trim();
        if (!title) return sendJson(res, 400, { error: 'Judul tutorial wajib diisi.' });
        const id = String(body.id || '').trim() || `tut-${crypto.randomBytes(4).toString('hex')}`;
        const category = String(body.category || 'Dasar').trim() || 'Dasar';
        const summary = String(body.summary || '').trim();
        const content = String(body.content || '').trim();
        const videoUrl = String(body.video_url || '').trim();
        const sortOrder = Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0;
        const published = body.published === undefined ? true : Boolean(body.published);

        const r = await pool.query(
          `INSERT INTO tutorials (id, title, category, summary, content, video_url, sort_order, published, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())
           RETURNING *`,
          [id, title, category, summary, content, videoUrl, sortOrder, published]
        );
        return sendJson(res, 201, { tutorial: r.rows[0] });
      }

      if (pathname.startsWith('/api/admin/tutorials/') && method === 'PUT') {
        if (!requirePermission(res, user, 'admin:tutorials:manage')) return;
        const id = decodeURIComponent(pathname.slice('/api/admin/tutorials/'.length)).trim();
        if (!id) return sendJson(res, 400, { error: 'ID tutorial tidak valid.' });
        const existingRes = await pool.query(`SELECT * FROM tutorials WHERE id = $1 LIMIT 1`, [id]);
        const current = existingRes.rows[0];
        if (!current) return sendJson(res, 404, { error: 'Tutorial tidak ditemukan.' });

        const body = await readBody(req);
        const title = body.title !== undefined ? String(body.title).trim() : current.title;
        if (!title) return sendJson(res, 400, { error: 'Judul tutorial tidak boleh kosong.' });
        const category = body.category !== undefined ? String(body.category).trim() || 'Dasar' : current.category;
        const summary = body.summary !== undefined ? String(body.summary).trim() : current.summary;
        const content = body.content !== undefined ? String(body.content).trim() : current.content;
        const videoUrl = body.video_url !== undefined ? String(body.video_url).trim() : current.video_url;
        const sortOrder =
          body.sort_order !== undefined && Number.isFinite(Number(body.sort_order))
            ? Number(body.sort_order)
            : Number(current.sort_order || 0);
        const published = body.published !== undefined ? Boolean(body.published) : Boolean(current.published);

        const r = await pool.query(
          `UPDATE tutorials
           SET title = $2,
               category = $3,
               summary = $4,
               content = $5,
               video_url = $6,
               sort_order = $7,
               published = $8,
               updated_at = now()
           WHERE id = $1
           RETURNING *`,
          [id, title, category, summary, content, videoUrl, sortOrder, published]
        );
        return sendJson(res, 200, { tutorial: r.rows[0] });
      }

      if (pathname.startsWith('/api/admin/tutorials/') && method === 'DELETE') {
        if (!requirePermission(res, user, 'admin:tutorials:manage')) return;
        const id = decodeURIComponent(pathname.slice('/api/admin/tutorials/'.length)).trim();
        if (!id) return sendJson(res, 400, { error: 'ID tutorial tidak valid.' });
        const r = await pool.query(`DELETE FROM tutorials WHERE id = $1 RETURNING id`, [id]);
        if (!r.rows[0]) return sendJson(res, 404, { error: 'Tutorial tidak ditemukan.' });
        return sendJson(res, 200, { ok: true, id: r.rows[0].id });
      }

      if (pathname === '/api/admin/mcp-settings' && method === 'GET') {
        const payload = await readMcpConfigPayload();
        return sendJson(res, 200, payload);
      }

      if (pathname === '/api/admin/mcp-settings' && method === 'PUT') {
        const body = await readBody(req);
        if (body.reset === true) {
          await pool.query(
            `INSERT INTO app_settings (id, flags, updated_at)
             VALUES (1, '{}'::jsonb, now())
             ON CONFLICT (id) DO UPDATE
             SET flags = COALESCE(app_settings.flags, '{}'::jsonb) - 'mcp',
                 updated_at = now()`
          );
          const payload = await readMcpConfigPayload();
          return sendJson(res, 200, { ok: true, ...payload });
        }

        const parsed = McpSettingsSchema.safeParse(body);
        if (!parsed.success) {
          return sendJson(res, 400, {
            error: parsed.error.issues[0]?.message || 'Konfigurasi MCP tidak valid.',
          });
        }
        const savedJson = JSON.stringify(parsed.data);
        await pool.query(
          `INSERT INTO app_settings (id, flags, updated_at)
           VALUES (1, jsonb_build_object('mcp', $1::jsonb), now())
           ON CONFLICT (id) DO UPDATE
           SET flags = jsonb_set(COALESCE(app_settings.flags, '{}'::jsonb), '{mcp}', $1::jsonb, true),
               updated_at = now()`,
          [savedJson]
        );
        const payload = await readMcpConfigPayload();
        return sendJson(res, 200, { ok: true, ...payload });
      }
    }

    return sendJson(res, 404, { error: 'Endpoint tidak ditemukan.' });
  } catch (err) {
    console.error('[api error]', err);
    return sendJson(res, 500, {
      error: err instanceof Error ? err.message : 'Terjadi kesalahan server.',
    });
  }
});

async function boot() {
  await runMigrations();
  await pool.query(`ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_login_ip TEXT;`);
  await ensureMcpConnectionsTable();
  await seedDatabase();
  server.listen(PORT, '127.0.0.1', () => {
    console.log(
      `[Gerakin API] PostgreSQL ready at http://127.0.0.1:${PORT} (QRIS live: ${isLiveQrisConfigured()})`
    );
  });
}

boot().catch((err) => {
  console.error('[Gerakin API] Gagal memulai:', err);
  process.exit(1);
});
