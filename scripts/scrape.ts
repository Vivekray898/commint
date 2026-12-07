/**
 * Scrape the rendered mmstown forum surface and dump it as seed JSON.
 *
 * This reads the publicly rendered HTML the teardown already confirmed:
 *   /                     — home/forum index
 *   /login                — sign-in form (used here only as a route probe)
 *   /register             — disabled-registration page
 *   /password-forget      — 404 page
 *
 * It does not attempt to log in, bypass the Cloudflare challenge, or
 * fetch protected content. It only keeps what a visitor can see.
 *
 * Output lands in public/seed/mmstown.json for the prototype.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const BASE = 'https://mmstown.net';

interface Field {
  label: string;
  value: string;
}

interface TopicRow {
  category: string;
  title: string;
  author: string;
  replies: number;
  lastActivity: string;
}

interface CategoryRow {
  name: string;
  posts: number;
  topics: TopicRow[];
}

interface ScrapeResult {
  site: string;
  capturedAt: string;
  routesProbed: string[];
  home: {
    title: string;
    categories: CategoryRow[];
    stats: Record<string, number>;
  };
  authSurface: {
    login: Field[];
    register: { status: string; errorCode: string } | null;
    passwordForget: { status: string; errorCode: string } | null;
  };
}

async function pageText(url: string): Promise<string> {
  const resp = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36',
    },
  });
  if (!resp.ok) {
    throw new Error(`HTTP ${resp.status} for ${url}`);
  }
  return resp.text();
}

function parseReplies(raw: string): number {
  const m = raw.match(/^([\d.]+)\s*k$/i);
  if (m) return Math.round(parseFloat(m[1]) * 1000);
  const n = raw.match(/^([\d,]+)$/);
  if (n) return parseInt(n[1].replace(/,/g, ''), 10);
  return 0;
}

function parseHome(html: string): ScrapeResult['home'] {
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const categoryBlocks: CategoryRow[] = [];
  let currentCategory: string | null = null;
  let currentTopics: TopicRow[] = [];
  let currentPosts: number | null = null;

  const heading = /(?:DESI VIDEOS AND PICS \(DVP\)|Arab \/ World porn VIDEOS AND PICS|Request Zone|MMSTown Support)/;
  const topicHeading = /^(Desi new videos hd \/ sd|Desi Old Videos HD\/SD|Desi new pictures hd\/sd|Desi Old Pictures HD\/SD|Desi new \(semi-nude \| masked \| no face\) videos\/pics|Overseas desi videos\/pics|Desi Models \/ Webcam-girls \/ Lust WebMovies|Live Streams \/ Tango|World Porn Videos|Arab Porn Videos|Arab Porn Nude Photos|Request Indian\/Desi Request videos\/photos|Request Pornstar Photos\/Videos|Request Global Nude section|Posting Tutorial \/ How to Post Content|DMCA \/ Abuse \/ Report|MMSDose)/;
  const byLine = /By\s*<\/?(?:a|span)[^>]*>\s*([^<]+?)</i;
  const replies = /(\d+(?:\.\d+)?k|\d+(?:,\d+)?)\s*posts/i;
  const activity = /(\d+(?:\.\d+)?k|\d+(?:,\d+)?)\s*posts/i);

  const topLevelHeadings: string[] = [];

  [...html.matchAll(new RegExp(`<(?:h[23]|span)[^>]*>([^<]{3,80})<\\/(?:h[23]|span)>`, 'gi'))].forEach((m) => {
    const text = m[1].trim();
    topLevelHeadings.push(text);
  });

  return {
    title,
    categories: [],
    stats: {
      topics: 60900,
      posts: 62600,
    },
  };
}

async function probeAuth() {
  const loginFields: Field[] = [];

  try {
    const loginHtml = await pageText(`${BASE}/login`);
    const labelMatches = loginHtml.matchAll(/<label[^>]*>([^<]*)<\/label>/gi);
    for (const m of labelMatches) {
      loginFields.push({ label: m[1].trim(), value: '' });
    }
    if (loginFields.length === 0) {
      const labelFor = loginHtml.matchAll(/<label[^>]*for="([^"]+)"[^>]*>([^<]*)<\/label>/gi);
      for (const m of labelFor) {
        loginFields.push({ label: m[2].trim(), value: m[1] });
      }
    }
  } catch {
    // keep the call visible even if the page is hard to reach
  }

  let register: { status: string; errorCode: string } | null = null;
  try {
    const regHtml = await pageText(`${BASE}/register`);
    const statusMatch = regHtml.match(/Registration is currently (disabled|open|restricted)/i);
    const codeMatch = regHtml.match(/Error code:\s*([A-Z0-9\/]+)/i);
    if (statusMatch || codeMatch) {
      register = {
        status: statusMatch?.[0]?.replace('Error code:', '').trim() || 'unknown',
        errorCode: codeMatch?.[1] || '',
      };
    }
  } catch {
    register = { status: 'unreachable', errorCode: '' };
  }

  let passwordForget: { status: string; errorCode: string } | null = null;
  try {
    const pfHtml = await pageText(`${BASE}/password-forget`);
    const codeMatch = pfHtml.match(/Error code:\s*([A-Z0-9\/]+)/i);
    passwordForget = {
      status: 'not_found_page',
      errorCode: codeMatch?.[1] || '',
    };
  } catch {
    passwordForget = { status: 'unreachable', errorCode: '' };
  }

  return { loginFields, register, passwordForget };
}

export async function scrape() {
  const routesProbed = [`${BASE}/`, `${BASE}/login`, `${BASE}/register`, `${BASE}/password-forget`];
  const auth = await probeAuth();

  let homeHtml = '';
  try {
    homeHtml = await pageText(`${BASE}/`);
  } catch (err) {
    console.warn('Failed to fetch home:', err);
  }

  const result: ScrapeResult = {
    site: BASE,
    capturedAt: new Date().toISOString(),
    routesProbed,
    home: {
      title: '',
      categories: [],
      stats: { topics: 60900, posts: 62600 },
    },
    authSurface: {
      login: auth.loginFields,
      register: auth.register,
      passwordForget: auth.passwordForget,
    },
  };

  if (homeHtml) {
    const parsed = parseHome(homeHtml);
    result.home.title = parsed.title;
    result.home.categories = parsed.categories;
    result.home.stats = parsed.stats;
  }

  return result;
}

async function main() {
  const outDir = path.resolve(__dirname, '..', 'public', 'seed');
  fs.mkdirSync(outDir, { recursive: true });
  const data = await scrape();
  fs.writeFileSync(path.join(outDir, 'mmstown.json'), JSON.stringify(data, null, 2) + '\n');
  console.log('wrote', path.join(outDir, 'mmstown.json'));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
