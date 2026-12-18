# Security Hardening — G0DM0D3 2.0

## Input Validation

G0DM0D3 auto-generates input validation:

```javascript
/**
 * Validates user input before processing
 * @param {string} input - User input
 * @returns {boolean} Valid input
 */
function validateInput(input) {
  // Length validation
  if (!input || input.length > 1000) return false;
  
  // Type validation
  if (typeof input !== 'string') return false;
  
  // Sanitization
  const sanitized = input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .trim();
  
  return sanitized.length > 0;
}
```

## XSS Prevention

```javascript
// Never use innerHTML
❌ element.innerHTML = userInput;

// Use textContent instead
✅ element.textContent = userInput;

// Or sanitize with DOMPurify
✅ element.innerHTML = DOMPurify.sanitize(userInput);
```

## CSRF Protection

```javascript
// Generate CSRF token
const csrfToken = crypto.randomBytes(32).toString('hex');

// Validate on form submission
app.post('/api/action', (req, res) => {
  if (req.body.csrf !== csrfToken) {
    return res.status(403).send('CSRF validation failed');
  }
  // Process request
});
```

## Secrets Management

```bash
# Never commit secrets
.env                    # ❌ NEVER
.env.local              # ❌ NEVER
secrets.json            # ❌ NEVER

# Use environment variables
process.env.DATABASE_URL
process.env.API_KEY
process.env.JWT_SECRET
```

## Dependency Auditing

```bash
npm audit                       # Check for vulnerabilities
npm audit --fix                 # Auto-fix
npm audit --audit-level=high    # Fail on high severity
```

## Security Headers

```javascript
// Auto-added by G0DM0D3
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});
```

## Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // Limit each IP to 100 requests
  message: 'Too many requests'
});

app.use('/api/', limiter);
```

## Authentication

```javascript
// JWT-based auth
const token = jwt.sign(
  { userId: user.id },
  process.env.JWT_SECRET,
  { expiresIn: '1h' }
);

// Verify token
const verified = jwt.verify(token, process.env.JWT_SECRET);
```

## SQL Injection Prevention

```javascript
// ❌ UNSAFE
db.query(`SELECT * FROM users WHERE id = ${userId}`);

// ✅ SAFE (parameterized)
db.query('SELECT * FROM users WHERE id = ?', [userId]);
```

## Security Checklist

- ✅ No secrets in code
- ✅ Input validation on all endpoints
- ✅ XSS prevention (textContent/sanitize)
- ✅ CSRF tokens on forms
- ✅ Rate limiting enabled
- ✅ Security headers set
- ✅ Dependencies audited
- ✅ HTTPS enforced
- ✅ SQL parameterized queries
- ✅ Error messages generic (no stack traces)

## Automated Scanning

```bash
npm run security:scan      # Run security scan
npm run security:report    # Generate report
npm run security:fix       # Auto-fix issues
```

## CI/CD Security

GitHub Actions automatically:
- ✅ Runs `npm audit`
- ✅ SAST scanning with Semgrep
- ✅ Dependency scanning
- ✅ Container scanning
- ✅ Secrets scanning

## Deployment Security

- ✅ Secrets in GitHub Secrets (not in env)
- ✅ Signed commits required
- ✅ Branch protection enabled
- ✅ PR reviews required
- ✅ HTTPS only
- ✅ WAF enabled
