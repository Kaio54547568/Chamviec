import crypto from 'node:crypto';
import { authenticatedUser, checked, database, endpoint } from './database.ts';

interface ResolvedOwner {
  ownerKey: string;
  userId: string | null;
  kind: 'user' | 'guest';
}

interface CloudStateDeps {
  database: typeof database;
  authenticatedUser: typeof authenticatedUser;
}

const defaultDeps: CloudStateDeps = {
  database,
  authenticatedUser,
};

let activeDeps: CloudStateDeps = defaultDeps;

export function setCloudStateDepsForTest(overrides: Partial<CloudStateDeps> | null): void {
  activeDeps = overrides ? { ...defaultDeps, ...overrides } : defaultDeps;
}

function getHeader(req: any, name: string): string {
  const headers = req?.headers || {};
  const direct = headers[name] ?? headers[name.toLowerCase()];
  if (typeof direct === 'string') return direct;
  if (Array.isArray(direct)) return String(direct[0] || '');
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) {
      return Array.isArray(v) ? String(v[0] || '') : String(v || '');
    }
  }
  return '';
}

function parseJsonBody(req: any): any {
  if (!req?.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export function hashGuestWorkspaceToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function validateGuestWorkspaceToken(token: string): boolean {
  return typeof token === 'string' && token.length >= 32 && token.length <= 128 && /^[A-Za-z0-9_-]+$/.test(token);
}

async function resolveOwner(req: any): Promise<ResolvedOwner> {
  const authHeader = getHeader(req, 'authorization').trim();
  if (authHeader.startsWith('Bearer ') && authHeader.length > 7) {
    const user = await activeDeps.authenticatedUser(req);
    return {
      ownerKey: `user:${user.id}`,
      userId: user.id,
      kind: 'user',
    };
  }
  const guestToken = getHeader(req, 'x-cloud-workspace-token').trim();
  if (!validateGuestWorkspaceToken(guestToken)) {
    throw Object.assign(
      new Error('Thiếu hoặc sai định dạng mã phiên cloud workspace (X-Cloud-Workspace-Token).'),
      { status: 400 },
    );
  }
  return {
    ownerKey: `guest:${hashGuestWorkspaceToken(guestToken)}`,
    userId: null,
    kind: 'guest',
  };
}

function mapLabRowToRecord(row: any) {
  return {
    labId: String(row.lab_id || ''),
    careerId: row.career_id ? String(row.career_id) : undefined,
    summary: String(row.summary || ''),
    reflection: row.reflection ? String(row.reflection) : undefined,
    metrics: row.metrics && typeof row.metrics === 'object' ? row.metrics : undefined,
    completedAt: String(row.completed_at || new Date().toISOString()),
    mode: '3d' as const,
  };
}

function mapRoleplayRowToRecord(row: any) {
  return {
    taskId: String(row.task_id || ''),
    careerId: String(row.career_id || ''),
    choices: row.choices && typeof row.choices === 'object' ? row.choices : {},
    score: Number.isFinite(Number(row.score)) ? Number(row.score) : 0,
    maxScore: Number.isFinite(Number(row.max_score)) ? Number(row.max_score) : 0,
    completedAt: String(row.completed_at || new Date().toISOString()),
  };
}

function sanitizeLabSessions(raw: any): any[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: any[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const labId = String(item.labId || '').trim();
    if (!labId || seen.has(labId)) continue;
    seen.add(labId);
    out.push({
      labId,
      careerId: item.careerId ? String(item.careerId) : undefined,
      summary: String(item.summary || ''),
      reflection: item.reflection ? String(item.reflection) : undefined,
      metrics: item.metrics && typeof item.metrics === 'object' ? item.metrics : {},
      completedAt: String(item.completedAt || new Date().toISOString()),
      mode: '3d' as const,
    });
  }
  return out;
}

function sanitizeRoleplayAttempts(raw: any): any[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: any[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const taskId = String(item.taskId || '').trim();
    if (!taskId || seen.has(taskId)) continue;
    seen.add(taskId);
    out.push({
      taskId,
      careerId: String(item.careerId || ''),
      choices: item.choices && typeof item.choices === 'object' ? item.choices : {},
      score: Number.isFinite(Number(item.score)) ? Math.round(Number(item.score)) : 0,
      maxScore: Number.isFinite(Number(item.max_score ?? item.maxScore))
        ? Math.round(Number(item.max_score ?? item.maxScore))
        : 0,
      completedAt: String(item.completedAt || new Date().toISOString()),
    });
  }
  return out;
}

export async function handleCloudStateRequest(req: any, res: any) {
  const owner = await resolveOwner(req);
  const db = activeDeps.database();

  if (req.method === 'GET') {
    const workspaceRow = checked(
      await db
        .from('cloud_workspaces')
        .select('state_json,preferences,ai_reports_draft,updated_at')
        .eq('owner_key', owner.ownerKey)
        .maybeSingle(),
    );
    const labRows = checked(
      await db
        .from('lab_completions')
        .select('lab_id,career_id,summary,reflection,metrics,completed_at')
        .eq('owner_key', owner.ownerKey)
        .order('completed_at', { ascending: false }),
    );
    const roleplayRows = checked(
      await db
        .from('roleplay_attempts')
        .select('task_id,career_id,choices,score,max_score,completed_at')
        .eq('owner_key', owner.ownerKey)
        .order('completed_at', { ascending: false }),
    );

    let profileRow: any = null;
    let latestAttempts: any[] = [];
    if (owner.kind === 'user' && owner.userId) {
      profileRow = checked(
        await db.from('profiles').select('data,answers,updated_at').eq('user_id', owner.userId).maybeSingle(),
      );
      latestAttempts = checked(
        await db
          .from('survey_attempts')
          .select('scores')
          .eq('user_id', owner.userId)
          .order('attempt_number', { ascending: false })
          .limit(1),
      );
    }

    const stateJson =
      workspaceRow?.state_json && typeof workspaceRow.state_json === 'object'
        ? workspaceRow.state_json
        : {};
    const baseProfile =
      stateJson.profile && typeof stateJson.profile === 'object'
        ? stateJson.profile
        : profileRow?.data && typeof profileRow.data === 'object'
          ? profileRow.data
          : null;

    const labSessions = Array.isArray(labRows) && labRows.length > 0
      ? labRows.map(mapLabRowToRecord)
      : sanitizeLabSessions(baseProfile?.labCompletions);

    const roleplayAttempts = Array.isArray(roleplayRows) && roleplayRows.length > 0
      ? roleplayRows.map(mapRoleplayRowToRecord)
      : sanitizeRoleplayAttempts(baseProfile?.roleplayAttempts);

    const hydratedProfile = baseProfile
      ? {
          ...baseProfile,
          ...(owner.userId
            ? {
                id: owner.userId,
                riasecScores:
                  latestAttempts?.[0]?.scores ||
                  baseProfile.riasecScores || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 },
                riasecAnswerCount: latestAttempts?.length ? 24 : baseProfile.riasecAnswerCount || 0,
              }
            : {}),
          labCompletions: labSessions,
          roleplayAttempts,
        }
      : null;

    const riasecAnswers =
      stateJson.riasecAnswers && typeof stateJson.riasecAnswers === 'object'
        ? stateJson.riasecAnswers
        : profileRow?.answers && typeof profileRow.answers === 'object'
          ? profileRow.answers
          : {};

    const preferences =
      workspaceRow?.preferences && typeof workspaceRow.preferences === 'object'
        ? workspaceRow.preferences
        : {};

    const aiReportsDraft = Array.isArray(workspaceRow?.ai_reports_draft)
      ? workspaceRow.ai_reports_draft
      : [];

    const hasCloudData = Boolean(
      workspaceRow ||
        profileRow ||
        labSessions.length > 0 ||
        roleplayAttempts.length > 0,
    );

    return res.json({
      success: true,
      ownerKind: owner.kind,
      hasCloudData,
      state: hasCloudData
        ? {
            workspaceId: owner.ownerKey,
            profile: hydratedProfile,
            riasecAnswers,
            preferences,
            roleplayAttempts,
            labSessions,
            aiReportsDraft,
            updatedAt:
              workspaceRow?.updated_at ||
              profileRow?.updated_at ||
              new Date().toISOString(),
          }
        : null,
    });
  }

  if (req.method === 'PUT') {
    const body = parseJsonBody(req);
    if (!body?.profile || typeof body.profile !== 'object') {
      return res.status(400).json({
        success: false,
        code: 'INVALID_CLOUD_STATE',
        message: 'Thiếu dữ liệu hồ sơ hợp lệ để lưu lên cloud.',
      });
    }

    const now = new Date().toISOString();
    const riasecAnswers =
      body.riasecAnswers && typeof body.riasecAnswers === 'object'
        ? body.riasecAnswers
        : {};
    const preferences =
      body.preferences && typeof body.preferences === 'object'
        ? body.preferences
        : {};
    const aiReportsDraft = Array.isArray(body.aiReportsDraft)
      ? body.aiReportsDraft.slice(0, 50)
      : [];

    const labSessions = sanitizeLabSessions(
      Array.isArray(body.labSessions) ? body.labSessions : body.profile.labCompletions,
    );
    const roleplayAttempts = sanitizeRoleplayAttempts(
      Array.isArray(body.roleplayAttempts)
        ? body.roleplayAttempts
        : body.profile.roleplayAttempts,
    );

    let safeProfile: Record<string, any> = {
      ...body.profile,
      preferences,
      labCompletions: labSessions,
      roleplayAttempts,
    };

    if (owner.kind === 'user' && owner.userId) {
      // Only accepted server-side attempts can authorize recommendation results.
      const latest = checked(
        await db
          .from('survey_attempts')
          .select('scores')
          .eq('user_id', owner.userId)
          .order('attempt_number', { ascending: false })
          .limit(1),
      );
      safeProfile = {
        ...safeProfile,
        id: owner.userId,
        riasecScores: latest?.[0]?.scores || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 },
        riasecAnswerCount: latest?.length ? 24 : 0,
      };
      checked(
        await db.from('profiles').upsert({
          user_id: owner.userId,
          data: safeProfile,
          answers: riasecAnswers,
          updated_at: now,
        }),
      );
    }

    const stateJson = {
      profile: safeProfile,
      riasecAnswers,
    };

    checked(
      await db.from('cloud_workspaces').upsert({
        owner_key: owner.ownerKey,
        user_id: owner.userId,
        workspace_kind: owner.kind,
        state_json: stateJson,
        preferences,
        ai_reports_draft: aiReportsDraft,
        updated_at: now,
      }),
    );

    if (labSessions.length > 0) {
      const labRows = labSessions.map((rec) => ({
        owner_key: owner.ownerKey,
        user_id: owner.userId,
        lab_id: rec.labId,
        career_id: rec.careerId || null,
        summary: rec.summary || '',
        reflection: rec.reflection || null,
        metrics: rec.metrics || {},
        completed_at: rec.completedAt || now,
        updated_at: now,
      }));
      checked(
        await db
          .from('lab_completions')
          .upsert(labRows, { onConflict: 'owner_key,lab_id' }),
      );
    }

    if (roleplayAttempts.length > 0) {
      const rpRows = roleplayAttempts.map((rec) => ({
        owner_key: owner.ownerKey,
        user_id: owner.userId,
        task_id: rec.taskId,
        career_id: rec.careerId || '',
        choices: rec.choices || {},
        score: rec.score,
        max_score: rec.maxScore,
        completed_at: rec.completedAt || now,
        updated_at: now,
      }));
      checked(
        await db
          .from('roleplay_attempts')
          .upsert(rpRows, { onConflict: 'owner_key,task_id' }),
      );
    }

    return res.json({
      success: true,
      ownerKind: owner.kind,
      updatedAt: now,
      state: {
        workspaceId: owner.ownerKey,
        profile: safeProfile,
        riasecAnswers,
        preferences,
        roleplayAttempts,
        labSessions,
        aiReportsDraft,
        updatedAt: now,
      },
    });
  }

  if (req.method === 'DELETE') {
    checked(await db.from('lab_completions').delete().eq('owner_key', owner.ownerKey));
    checked(await db.from('roleplay_attempts').delete().eq('owner_key', owner.ownerKey));
    checked(await db.from('cloud_workspaces').delete().eq('owner_key', owner.ownerKey));
    if (owner.kind === 'user' && owner.userId) {
      checked(await db.from('profiles').delete().eq('user_id', owner.userId));
    }
    return res.json({ success: true, ownerKind: owner.kind });
  }

  return res.status(405).json({ success: false, message: 'Method not allowed.' });
}

export default endpoint(handleCloudStateRequest);
