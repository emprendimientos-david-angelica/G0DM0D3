// Git Helper Functions for G0DM0D3
// Generates semantic commits, changelogs, and version bumps

const fs = require('fs');
const path = require('path');

// Conventional Commit types
const COMMIT_TYPES = {
  feat: { title: 'Features', semver: 'minor' },
  fix: { title: 'Bug Fixes', semver: 'patch' },
  docs: { title: 'Documentation', semver: 'none' },
  style: { title: 'Styles', semver: 'none' },
  refactor: { title: 'Code Refactoring', semver: 'none' },
  perf: { title: 'Performance', semver: 'patch' },
  test: { title: 'Tests', semver: 'none' },
  chore: { title: 'Chores', semver: 'none' },
  ci: { title: 'CI/CD', semver: 'none' },
};

// Parse semantic version
function parseVersion(versionStr) {
  const match = versionStr.match(/(\d+)\.(\d+)\.(\d+)/);
  if (!match) throw new Error('Invalid version format');
  return {
    major: parseInt(match[1]),
    minor: parseInt(match[2]),
    patch: parseInt(match[3]),
  };
}

// Format semantic version
function formatVersion(major, minor, patch) {
  return `${major}.${minor}.${patch}`;
}

// Calculate next version based on commits
function getNextVersion(currentVersion, commits) {
  const current = parseVersion(currentVersion);
  let majorBump = false;
  let minorBump = false;

  commits.forEach((commit) => {
    if (commit.breaking) {
      majorBump = true;
    } else if (COMMIT_TYPES[commit.type]?.semver === 'minor') {
      minorBump = true;
    }
  });

  if (majorBump) {
    return formatVersion(current.major + 1, 0, 0);
  } else if (minorBump) {
    return formatVersion(current.major, current.minor + 1, 0);
  } else if (commits.length > 0) {
    return formatVersion(current.major, current.minor, current.patch + 1);
  }
  return currentVersion;
}

// Parse conventional commit message
function parseCommit(message) {
  const breakingRegex = /^(\w+)(\(.+\))?!:/;
  const standardRegex = /^(\w+)(\(.+?\))?:\s*(.+?)(?:\n\n(.*))?$/s;

  const isBreaking = breakingRegex.test(message);
  const match = message.match(standardRegex);

  if (!match) {
    return { type: 'chore', subject: message, body: '', breaking: false };
  }

  const [, type, scope, subject, body] = match;
  const hasBreakingNote = body?.includes('BREAKING CHANGE:');

  return {
    type: type.toLowerCase(),
    scope: scope ? scope.slice(1, -1) : null,
    subject: subject.trim(),
    body: body?.trim() || '',
    breaking: isBreaking || hasBreakingNote,
  };
}

// Generate changelog entry
function generateChangelog(commits, version, date = new Date()) {
  const dateStr = date.toISOString().split('T')[0];
  const grouped = {};

  commits.forEach((commit) => {
    const typeInfo = COMMIT_TYPES[commit.type];
    if (!typeInfo) return;

    if (!grouped[typeInfo.title]) {
      grouped[typeInfo.title] = [];
    }

    const entry = commit.scope
      ? `${commit.subject} (${commit.scope})`
      : commit.subject;

    grouped[typeInfo.title].push(`- ${entry}`);
  });

  let changelog = `## [${version}] - ${dateStr}\n`;

  Object.entries(COMMIT_TYPES).forEach(([, { title }]) => {
    if (grouped[title]) {
      changelog += `\n### ${title}\n${grouped[title].join('\n')}\n`;
    }
  });

  return changelog;
}

// Generate semantic commit message
function generateCommitMessage(type, subject, scope = null, breakingNote = null) {
  let message = `${type}`;

  if (scope) {
    message += `(${scope})`;
  }

  message += `: ${subject}`;

  if (breakingNote) {
    message += `\n\nBREAKING CHANGE: ${breakingNote}`;
  }

  return message;
}

// Analyze code changes to suggest commit type
function suggestCommitType(diff) {
  if (diff.includes('test') || diff.includes('spec')) return 'test';
  if (diff.includes('docs') || diff.match(/\.md$/m)) return 'docs';
  if (diff.includes('fix') || diff.includes('bug')) return 'fix';
  if (diff.includes('perf') || diff.includes('optim')) return 'perf';
  if (diff.includes('refactor')) return 'refactor';
  return 'feat';
}

// Update package.json version
function updatePackageVersion(newVersion) {
  const pkgPath = path.join(process.cwd(), 'package.json');

  if (!fs.existsSync(pkgPath)) {
    console.warn('package.json not found');
    return;
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  pkg.version = newVersion;
  fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
}

// Update CHANGELOG.md
function updateChangelogFile(newChangelog, version) {
  const changelogPath = path.join(process.cwd(), 'CHANGELOG.md');
  let content = newChangelog;

  if (fs.existsSync(changelogPath)) {
    const existing = fs.readFileSync(changelogPath, 'utf8');
    // Skip duplicate version
    if (!existing.includes(`## [${version}]`)) {
      content += '\n' + existing;
    }
  }

  fs.writeFileSync(changelogPath, content);
}

module.exports = {
  parseCommit,
  generateCommitMessage,
  generateChangelog,
  getNextVersion,
  updatePackageVersion,
  updateChangelogFile,
  suggestCommitType,
  COMMIT_TYPES,
};
