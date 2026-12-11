const GITHUB_GRAPHQL = 'https://api.github.com/graphql';

async function graphql(token, query, variables) {
  const res = await fetch(GITHUB_GRAPHQL, {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-widgets-script',
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(`GraphQL request failed: ${JSON.stringify(json.errors || json)}`);
  }
  return json.data;
}

export async function fetchUserMeta(token, login) {
  const data = await graphql(token, `
    query($login: String!) {
      user(login: $login) {
        createdAt
        pullRequests { totalCount }
        issues { totalCount }
      }
    }
  `, { login });
  return data.user;
}

export async function fetchRepoStats(token, login) {
  let cursor = null;
  let hasNextPage = true;
  let totalStars = 0;
  const langTotals = new Map();

  while (hasNextPage) {
    const data = await graphql(token, `
      query($login: String!, $cursor: String) {
        user(login: $login) {
          repositories(first: 100, after: $cursor, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
            pageInfo { hasNextPage endCursor }
            nodes {
              stargazerCount
              languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
                edges { size node { name color } }
              }
            }
          }
        }
      }
    `, { login, cursor });

    const repos = data.user.repositories;
    for (const repo of repos.nodes) {
      totalStars += repo.stargazerCount;
      for (const edge of repo.languages.edges) {
        const key = edge.node.name;
        const prev = langTotals.get(key) || { size: 0, color: edge.node.color || '#858585' };
        prev.size += edge.size;
        langTotals.set(key, prev);
      }
    }
    hasNextPage = repos.pageInfo.hasNextPage;
    cursor = repos.pageInfo.endCursor;
  }

  return { totalStars, langTotals };
}

export async function fetchContributionWindow(token, login, fromISO, toISO) {
  const data = await graphql(token, `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          totalCommitContributions
          totalRepositoriesWithContributedCommits
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays { date contributionCount }
            }
          }
        }
      }
    }
  `, { login, from: fromISO, to: toISO });
  return data.user.contributionsCollection;
}

// GitHub caps each contributionsCollection window at one year, so full
// history is built by walking one calendar year at a time from account
// creation to today.
export async function fetchAllContributionDays(token, login, createdAtISO) {
  const createdYear = new Date(createdAtISO).getUTCFullYear();
  const currentYear = new Date().getUTCFullYear();

  let totalCommits = 0;
  let contributedReposLastWindow = 0;
  const days = [];

  for (let year = createdYear; year <= currentYear; year++) {
    const from = new Date(Date.UTC(year, 0, 1)).toISOString();
    const to = (year === currentYear ? new Date() : new Date(Date.UTC(year + 1, 0, 1))).toISOString();
    const win = await fetchContributionWindow(token, login, from, to);

    totalCommits += win.totalCommitContributions;
    if (year === currentYear) contributedReposLastWindow = win.totalRepositoriesWithContributedCommits;

    for (const week of win.contributionCalendar.weeks) {
      for (const day of week.contributionDays) {
        days.push(day);
      }
    }
  }

  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  return { days, totalCommits, contributedReposLastWindow };
}
