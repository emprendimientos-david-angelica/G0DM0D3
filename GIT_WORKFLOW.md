# Git Workflow — G0DM0D3 2.0

## Semantic Commits (Conventional Commits)

G0DM0D3 now generates **semantic commits** following [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): subject

body

BREAKING CHANGE: description
```

### Commit Types

| Type | Semver | Use Case |
|------|--------|----------|
| **feat** | MINOR | New feature |
| **fix** | PATCH | Bug fix |
| **docs** | — | Documentation changes |
| **refactor** | — | Code restructuring |
| **perf** | PATCH | Performance improvement |
| **test** | — | Tests added/modified |
| **chore** | — | Maintenance tasks |
| **ci** | — | CI/CD changes |
| **breaking!** | MAJOR | Breaking API change |

### Examples

**New Feature:**
```
feat(calculator): add memory button

Implements persistent memory storage for calculator.
Stores last result in localStorage.
```

**Bug Fix:**
```
fix(todo): handle empty input validation

Prevents adding empty tasks to list.
Shows error message in DOM instead of alert().
```

**Breaking Change:**
```
feat!: redesign API endpoints

BREAKING CHANGE: /api/v1 is deprecated, use /api/v2
All endpoints now require authentication token.
```

---

## Automatic Versioning (Semantic Versioning)

G0DM0D3 auto-calculates version bumps:

- **Major** (1.0.0 → 2.0.0): Breaking changes
- **Minor** (1.0.0 → 1.1.0): New features
- **Patch** (1.0.0 → 1.0.1): Bug fixes

```
Current: 1.0.0
Commits: feat(x), feat(y), fix(z)
↓
Next version: 1.2.1
```

---

## Automatic Changelog

G0DM0D3 generates `CHANGELOG.md`:

```markdown
## [1.2.1] - 2026-12-18

### Features
- add memory button
- add keyboard shortcut support

### Bug Fixes
- handle empty input validation
- fix display formatting

### Documentation
- update README with examples

### Performance
- optimize render performance
```

---

## Git Workflow with G0DM0D3

### 1. Generate Code + Tests
```bash
/generate_code_with_tests "make todo app"
```

G0DM0D3 returns:
- Code (src/index.js)
- Tests (src/__tests__/index.test.js)
- Suggested commit: `feat: add todo app`

### 2. Stage Changes
```bash
git add .
```

### 3. Create Semantic Commit
```bash
git commit -m "feat: add todo app

Auto-generated complete web UI with:
- localStorage persistence
- Responsive design
- Full test coverage (80%+)
- Zero manual edits"
```

### 4. Auto-Generate Changelog
```bash
node scripts/update-changelog.js
```

Output:
- `CHANGELOG.md` created/updated
- `package.json` version bumped
- Ready to tag

### 5. Tag Release
```bash
git tag v1.1.0
git push origin main --tags
```

---

## G0DM0D3 Git Integration

### Automatic Commit Message Parsing
G0DM0D3 reads your commit history and:
- Tracks what changed
- Counts features vs fixes
- Detects breaking changes
- Suggests next version

### Commit Analysis
```javascript
const commits = [
  { type: 'feat', subject: 'add calculator' },      // → MINOR
  { type: 'fix', subject: 'handle division by zero' },// → PATCH
  { type: 'feat', subject: 'add memory button' },    // → MINOR
];

nextVersion = getNextVersion('1.0.0', commits);
// Result: 1.2.0
```

### Scope (Optional)
```
feat(calculator): add memory button
     ^^^^^^^^^
     Scope: component/module
```

Scopes help organize commits:
- `feat(ui)`: UI changes
- `feat(api)`: API changes
- `feat(database)`: Database schema
- `fix(performance)`: Performance bugs

---

## Changelog Generation

### Manual Update
```bash
node scripts/update-changelog.js
```

### Automatic (Recommended)
G0DM0D3 suggests changelog entries after each commit:

```
Current version: 1.0.0
Recent commits: feat + fix

Suggested actions:
1. Run: npm run changelog
2. Version bumped to 1.1.1
3. CHANGELOG.md updated
4. Ready to: git push origin main --tags
```

---

## Commands Reference

```bash
# View semantic commits
git log --oneline
# Output: a3b2c1 feat(calculator): add memory button
#         d4e5f6 fix(ui): handle empty input
#         g7h8i9 docs: update README

# Generate changelog
node scripts/update-changelog.js

# View current version
cat package.json | grep version

# Tag release
git tag v$(cat package.json | grep version | cut -d'"' -f4)
git push origin main --tags

# View changelog
cat CHANGELOG.md
```

---

## Best Practices

✅ **DO:**
- Use lowercase for type: `feat`, not `Feat`
- Be specific in subject: `add memory button`, not `update code`
- Keep subject under 50 chars
- Use scope for large projects
- Link to issues: `fix(#123): handle edge case`

❌ **DON'T:**
- Skip the type: `update calculator` → `feat: update calculator`
- Use vague subjects: `fix stuff`, `add thing`
- Mix multiple types: One commit = one change
- Skip breaking change notes: Use `feat!:` or `BREAKING CHANGE:`

---

## Automation Script

Create `scripts/update-changelog.js`:

```javascript
const git = require('./git-helpers.js');
const fs = require('fs');
const { execSync } = require('child_process');

// Get current version
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const currentVersion = pkg.version;

// Get commits since last tag
const commits = execSync('git log --oneline --reverse')
  .toString()
  .split('\n')
  .filter(line => line.trim())
  .map(line => ({
    hash: line.split(' ')[0],
    message: line.slice(8),
    ...git.parseCommit(line.slice(8)),
  }));

// Calculate next version
const nextVersion = git.getNextVersion(currentVersion, commits);

// Generate changelog
const changelog = git.generateChangelog(commits, nextVersion);

// Update files
git.updatePackageVersion(nextVersion);
git.updateChangelogFile(changelog, nextVersion);

console.log(`✅ Updated to v${nextVersion}`);
console.log(`📝 CHANGELOG.md generated`);
console.log(`📦 package.json updated`);
```

---

## Integration with Deployment

After commit + changelog:

```bash
# 1. Generate changelog
npm run changelog

# 2. Push to main
git push origin main

# 3. Tag and push tags
git tag v$(cat package.json | grep version | cut -d'"' -f4)
git push origin main --tags

# 4. Deploy
npm run deploy

# 5. Create GitHub Release (auto from tag)
# GitHub Actions creates release from git tag
```

---

**Next Steps:**
- Run: `node git-helpers.js --test`
- Review: See examples in `examples/git-workflow.md`
- Integrate: Add to CI/CD pipeline
