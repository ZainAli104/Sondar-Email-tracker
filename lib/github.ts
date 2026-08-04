const REPO = "ZainAli104/Sondar-Email-tracker";

export interface Contributor {
  login: string;
  avatarUrl: string;
}

export interface GithubStats {
  stars: number;
  contributors: number;
  lastCommitAt: string | null;
  topContributors: Contributor[];
}

const FALLBACK: GithubStats = {
  stars: 0,
  contributors: 0,
  lastCommitAt: null,
  topContributors: [],
};

/**
 * Live repo stats for the landing page's Open Source section. Hits the public
 * GitHub REST API (no auth needed for a public repo, but GITHUB_TOKEN raises
 * the rate limit from 60/hr to 5000/hr if set). Revalidates hourly via
 * Next's fetch cache; falls back to zeroed stats on any failure so the
 * section still renders if GitHub is unreachable or the rate limit is hit.
 */
export async function getGithubStats(): Promise<GithubStats> {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    ...(process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {}),
  };
  const revalidate = { next: { revalidate: 3600 } };

  try {
    const [repoRes, contributorsCountRes, topContributorsRes, commitsRes] =
      await Promise.all([
        fetch(`https://api.github.com/repos/${REPO}`, { headers, ...revalidate }),
        // anon=true counts non-user commit authors too; we only need the page count.
        fetch(
          `https://api.github.com/repos/${REPO}/contributors?per_page=1&anon=true`,
          { headers, ...revalidate },
        ),
        fetch(`https://api.github.com/repos/${REPO}/contributors?per_page=5`, {
          headers,
          ...revalidate,
        }),
        fetch(`https://api.github.com/repos/${REPO}/commits?per_page=1`, {
          headers,
          ...revalidate,
        }),
      ]);

    if (!repoRes.ok) return FALLBACK;
    const repo = await repoRes.json();

    const contributors = contributorsCountRes.ok
      ? contributorCountFromResponse(contributorsCountRes)
      : 0;

    let topContributors: Contributor[] = [];
    if (topContributorsRes.ok) {
      const list = await topContributorsRes.json();
      topContributors = list.map((c: { login: string; avatar_url: string }) => ({
        login: c.login,
        avatarUrl: c.avatar_url,
      }));
    }

    let lastCommitAt: string | null = null;
    if (commitsRes.ok) {
      const commits = await commitsRes.json();
      lastCommitAt = commits[0]?.commit?.committer?.date ?? null;
    }

    return {
      stars: repo.stargazers_count ?? 0,
      contributors,
      lastCommitAt,
      topContributors,
    };
  } catch {
    return FALLBACK;
  }
}

/** GitHub paginates contributors; with per_page=1 the Link header's "last" rel gives the true count. */
function contributorCountFromResponse(res: Response): number {
  const link = res.headers.get("link");
  const match = link?.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return match ? parseInt(match[1], 10) : 1;
}

/**
 * Coarse "N units ago" label. Rounded to whole units, so it's stable enough
 * to render server-side without a hydration mismatch against the client.
 */
export function timeAgo(iso: string | null): string {
  if (!iso) return "unknown";
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  const units: [string, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [label, secs] of units) {
    const value = Math.floor(seconds / secs);
    if (value >= 1) return `${value} ${label}${value === 1 ? "" : "s"} ago`;
  }
  return "just now";
}
