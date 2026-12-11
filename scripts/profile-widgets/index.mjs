import { mkdir, writeFile } from 'node:fs/promises';
import { fetchUserMeta, fetchRepoStats, fetchAllContributionDays, fetchContributionWindow } from './github.mjs';
import { renderStats } from './stats.mjs';
import { renderTopLangs } from './toplangs.mjs';
import { renderStreak, computeStreaks } from './streak.mjs';
import { renderActivity } from './activity.mjs';
import { renderMonthlyLine } from './monthly-line.mjs';
import { renderSkills } from './skills.mjs';
import { skillCategories } from './skills-data.mjs';

const login = process.env.GITHUB_USERNAME;
const token = process.env.GH_TOKEN;

if (!login || !token) {
  throw new Error('GITHUB_USERNAME and GH_TOKEN environment variables are required');
}

async function main() {
  const [meta, repoStats] = await Promise.all([
    fetchUserMeta(token, login),
    fetchRepoStats(token, login),
  ]);

  const { days, totalCommits, contributedReposLastWindow } = await fetchAllContributionDays(token, login, meta.createdAt);
  const streaks = computeStreaks(days);

  const oneYearAgo = new Date();
  oneYearAgo.setUTCDate(oneYearAgo.getUTCDate() - 364);
  const lastYearWindow = await fetchContributionWindow(token, login, oneYearAgo.toISOString(), new Date().toISOString());

  await mkdir('dist', { recursive: true });

  await Promise.all([
    writeFile('dist/stats.svg', renderStats({
      login,
      totalStars: repoStats.totalStars,
      totalCommits,
      totalPRs: meta.pullRequests.totalCount,
      totalIssues: meta.issues.totalCount,
      contributedRepos: contributedReposLastWindow,
    })),
    writeFile('dist/top-langs.svg', renderTopLangs({ login, langTotals: repoStats.langTotals })),
    writeFile('dist/streak.svg', renderStreak({ login, firstDay: days[0]?.date, streaks })),
    writeFile('dist/activity-graph.svg', renderActivity({ login, weeks: lastYearWindow.contributionCalendar.weeks })),
    writeFile('dist/monthly-line.svg', renderMonthlyLine({ login, weeks: lastYearWindow.contributionCalendar.weeks })),
    writeFile('dist/skills.svg', renderSkills({ login, categories: skillCategories })),
  ]);

  console.log('Generated stats.svg, top-langs.svg, streak.svg, activity-graph.svg, monthly-line.svg, skills.svg');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
