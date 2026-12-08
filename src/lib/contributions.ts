export type ContributionProvider = 'github' | 'gitlab';

export interface ContributionCalendarData {
  provider: ContributionProvider;
  username: string;
  total: number;
  byDate: Record<string, number>;
  sourceNote?: string;
}

export interface GridDayCell {
  date: string;
  count: number;
  githubCount: number;
  gitlabCount: number;
  level: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
}

export interface VerifyProviderResult {
  valid: boolean;
  username: string;
  error?: string;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function oneYearWindowBounds(): { start: Date; today: Date; startIso: string; todayIso: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364);
  return {
    start,
    today,
    startIso: toIsoDate(start),
    todayIso: toIsoDate(today),
  };
}

/** Verify a GitHub username via public REST API (with calendar API fallback if rate-limited). */
export async function verifyGithubAccount(username: string): Promise<VerifyProviderResult> {
  const clean = username.trim().replace(/^@+/, '');
  if (!clean) return { valid: false, username: '', error: 'Enter a GitHub username.' };

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`, {
      headers: { accept: 'application/vnd.github+json' },
    });
    if (res.ok) {
      const data = (await res.json()) as { login?: string };
      return { valid: true, username: data.login || clean };
    }
    if (res.status === 404) {
      return { valid: false, username: clean, error: `GitHub user "${clean}" was not found.` };
    }
  } catch {
    /* fallback below */
  }

  // Fallback check via GitHub contribution endpoint if api.github.com is rate-limited
  try {
    const cal = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(clean)}?y=last`
    );
    if (cal.ok) return { valid: true, username: clean };
    if (cal.status === 404) {
      return { valid: false, username: clean, error: `GitHub user "${clean}" was not found.` };
    }
  } catch {
    /* ignore */
  }

  return {
    valid: false,
    username: clean,
    error: 'Could not verify GitHub account right now. Please try again.',
  };
}

/** Verify a GitLab username via GitLab public v4 Users API. */
export async function verifyGitlabAccount(username: string): Promise<VerifyProviderResult> {
  const clean = username.trim().replace(/^@+/, '');
  if (!clean) return { valid: false, username: '', error: 'Enter a GitLab username.' };

  try {
    const res = await fetch(
      `https://gitlab.com/api/v4/users?username=${encodeURIComponent(clean)}`
    );
    if (!res.ok) {
      return {
        valid: false,
        username: clean,
        error: `GitLab API returned ${res.status}. Please try again.`,
      };
    }
    const users = (await res.json()) as Array<{ id: number; username: string }>;
    if (!Array.isArray(users) || users.length === 0) {
      return {
        valid: false,
        username: clean,
        error: `GitLab user "${clean}" was not found on gitlab.com.`,
      };
    }
    return { valid: true, username: users[0].username || clean };
  } catch {
    return {
      valid: false,
      username: clean,
      error: 'Could not reach GitLab right now. Please check your connection.',
    };
  }
}

/** Fetch last-year GitHub contributions (CORS JSON calendar -> public events fallback). */
export async function fetchGithubContributions(
  username: string
): Promise<ContributionCalendarData> {
  const clean = username.trim().replace(/^@+/, '');
  const { startIso, todayIso } = oneYearWindowBounds();

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(clean)}?y=last`
    );
    if (res.ok) {
      const json = (await res.json()) as {
        total?: { lastYear?: number };
        contributions?: Array<{ date: string; count: number }>;
      };
      const byDate: Record<string, number> = {};
      let computedTotal = 0;

      for (const item of json.contributions || []) {
        if (item.date >= startIso && item.date <= todayIso && item.count > 0) {
          byDate[item.date] = (byDate[item.date] || 0) + item.count;
          computedTotal += item.count;
        }
      }

      return {
        provider: 'github',
        username: clean,
        total: typeof json.total?.lastYear === 'number' ? json.total.lastYear : computedTotal,
        byDate,
      };
    }
  } catch {
    /* fallback below */
  }

  // Fallback to GitHub public events API (last 90 days)
  const evRes = await fetch(
    `https://api.github.com/users/${encodeURIComponent(clean)}/events/public?per_page=100`,
    { headers: { accept: 'application/vnd.github+json' } }
  );
  if (!evRes.ok) {
    throw new Error(`Could not load GitHub activity for @${clean} (${evRes.status}).`);
  }
  const events = (await evRes.json()) as Array<{ created_at?: string }>;
  const byDate: Record<string, number> = {};
  let total = 0;
  for (const ev of events) {
    const day = ev.created_at?.slice(0, 10);
    if (!day) continue;
    byDate[day] = (byDate[day] || 0) + 1;
    total += 1;
  }

  return {
    provider: 'github',
    username: clean,
    total,
    byDate,
    sourceNote: 'Recent public GitHub events',
  };
}

/** Fetch last-year GitLab contributions (`/api/gitlab-calendar` proxy -> REST v4 events fallback). */
export async function fetchGitlabContributions(
  username: string
): Promise<ContributionCalendarData> {
  const clean = username.trim().replace(/^@+/, '');
  const { startIso, todayIso } = oneYearWindowBounds();

  // 1. Try local Vite proxy / Vercel Edge Function pointing to gitlab.com/users/:u/calendar.json
  try {
    const res = await fetch(`/api/gitlab-calendar?username=${encodeURIComponent(clean)}`);
    const ctype = res.headers.get('content-type') || '';
    if (res.ok && ctype.includes('application/json')) {
      const json = (await res.json()) as Record<string, number> & { error?: string };
      if (json && !json.error) {
        const byDate: Record<string, number> = {};
        let total = 0;
        for (const [day, count] of Object.entries(json)) {
          if (day >= startIso && day <= todayIso && typeof count === 'number' && count > 0) {
            byDate[day] = count;
            total += count;
          }
        }
        return {
          provider: 'gitlab',
          username: clean,
          total,
          byDate,
        };
      }
    }
  } catch {
    /* fall back cleanly to CORS-enabled GitLab REST v4 API */
  }

  // 2. Direct CORS-enabled GitLab API fallback
  const userRes = await fetch(
    `https://gitlab.com/api/v4/users?username=${encodeURIComponent(clean)}`
  );
  if (!userRes.ok) {
    throw new Error(`Could not load GitLab user @${clean} (${userRes.status}).`);
  }
  const users = (await userRes.json()) as Array<{ id: number; username: string }>;
  if (!Array.isArray(users) || users.length === 0) {
    throw new Error(`GitLab user @${clean} was not found.`);
  }

  const userId = users[0].id;
  const byDate: Record<string, number> = {};
  let total = 0;

  for (let page = 1; page <= 3; page += 1) {
    const evRes = await fetch(
      `https://gitlab.com/api/v4/users/${userId}/events?after=${startIso}&per_page=100&page=${page}`
    );
    if (!evRes.ok) break;
    const events = (await evRes.json()) as Array<{ created_at?: string }>;
    if (!Array.isArray(events) || events.length === 0) break;

    for (const ev of events) {
      const day = ev.created_at?.slice(0, 10);
      if (day && day >= startIso && day <= todayIso) {
        byDate[day] = (byDate[day] || 0) + 1;
        total += 1;
      }
    }
    if (events.length < 100) break;
  }

  return {
    provider: 'gitlab',
    username: users[0].username || clean,
    total,
    byDate,
    sourceNote: 'Public GitLab REST events',
  };
}

function intensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Build a Sunday-aligned 53-week contribution matrix ending today. */
export function buildYearGrid(
  githubMap: Record<string, number> | null,
  gitlabMap: Record<string, number> | null,
  activeFilter: 'combined' | 'github' | 'gitlab'
): {
  columns: GridDayCell[][];
  monthLabels: Array<{ colIndex: number; label: string }>;
} {
  const { start, today, todayIso } = oneYearWindowBounds();

  // Align start back to Sunday so every column represents Sun..Sat
  const gridStart = new Date(start);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());

  const columns: GridDayCell[][] = [];
  const monthLabels: Array<{ colIndex: number; label: string }> = [];
  let lastLabeledMonth = -1;

  const cursor = new Date(gridStart);
  let colIndex = 0;

  while (cursor <= today || columns.length < 52) {
    const col: GridDayCell[] = [];
    const monthAtTop = cursor.getMonth();
    if (monthAtTop !== lastLabeledMonth && cursor <= today) {
      monthLabels.push({ colIndex, label: MONTHS[monthAtTop] });
      lastLabeledMonth = monthAtTop;
    }

    for (let row = 0; row < 7; row += 1) {
      const iso = toIsoDate(cursor);
      const isFuture = iso > todayIso;
      const gh = !isFuture && githubMap ? githubMap[iso] || 0 : 0;
      const gl = !isFuture && gitlabMap ? gitlabMap[iso] || 0 : 0;
      const count =
        activeFilter === 'github'
          ? gh
          : activeFilter === 'gitlab'
            ? gl
            : (githubMap ? gh : 0) + (gitlabMap ? gl : 0);

      col.push({
        date: iso,
        count,
        githubCount: gh,
        gitlabCount: gl,
        level: isFuture ? 0 : intensityLevel(count),
        isFuture,
      });
      cursor.setDate(cursor.getDate() + 1);
    }

    columns.push(col);
    colIndex += 1;
    if (colIndex >= 54) break;
  }

  return { columns, monthLabels };
}
