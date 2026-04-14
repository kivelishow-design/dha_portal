# DHA Portal Security Documentation

## Overview
This document outlines the security measures implemented in the DHA Career Portal.

## Security Stack

### API Security
- [x] JWT authentication with configurable expiry
- [x] Rate limiting on all endpoints
- [x] Helmet.js security headers
- [x] CORS configuration with whitelist
- [x] Input validation and sanitization
- [x] SQL injection prevention (parameterized queries)
- [x] XSS protection
- [x] Request ID tracking

### OWASP Top 10 Coverage
| OWASP Category | Implementation |
|----------------|----------------|
| A01 Broken Access Control | JWT validation, role-based endpoints |
| A02 Cryptographic Failures | bcrypt (12 rounds), HTTPS enforced |
| A03 Injection | Parameterized queries, input sanitization |
| A04 Insecure Design | Rate limiting, input validation |
| A05 Security Misconfiguration | Helmet, CORS, security headers |
| A06 Vulnerable Components | npm audit, dependency scanning |
| A07 Auth Failures | Password hashing, temp passwords with expiry |
| A08 Data Integrity | Database transactions, audit logging |
| A09 Logging Failures | Request IDs, structured logging |
| A10 SSRF | URL validation, allowlist patterns |

### Security Headers
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
Referrer-Policy: strict-origin-when-cross-origin
Cache-Control: no-store, no-cache, must-revalidate
```

## Security Configuration

### Rate Limits
| Endpoint | Limit | Window |
|----------|-------|--------|
| /api/auth/* | 10 requests | 15 minutes |
| /api/applications (POST) | 5 requests | 1 minute |
| /api/auth/forgot-password | 3 requests | 1 hour |
| /api/* (general) | 100 requests | 1 minute |
| /api/admin/* (CSV) | 10 requests | 1 minute |

### Password Policy
- Minimum 8 characters
- Maximum 128 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- Bcrypt hashing with 12 rounds

## SAST (Static Application Security Testing)

### Tools Configured
1. **ESLint Security Plugin**
   - Config: `server/.eslintrc.security.js`
   - Run: `npm run lint`

2. **Semgrep**
   - Rules: `.semgrep/rules.yaml`
   - Run: `semgrep --config=.semgrep/rules.yaml server/`

## DAST (Dynamic Application Security Testing)

### OWASP ZAP Configuration
- Config: `security/dast-config.yaml`
- Run: `docker-compose -f security/docker-compose.dast.yml up zap_baseline`

## CI/CD Security Pipeline

### GitHub Actions Workflows
1. **security.yml** - Continuous security scanning
2. **ci.yml** - Build and deployment pipeline

### Security Jobs
- Secret scanning (Gitleaks, TruffleHog)
- SAST linting (ESLint, Semgrep)
- Dependency audit (npm audit, Snyk)
- Container scanning (Trivy)
- DAST scanning (OWASP ZAP)

## Environment Variables

### Required Secrets
```bash
JWT_SECRET=your-secure-jwt-secret-min-32-chars
GRAPH_CLIENT_ID=your-azure-client-id
GRAPH_TENANT_ID=your-azure-tenant-id
GRAPH_CLIENT_SECRET=your-azure-client-secret
```

### Optional
```bash
JWT_EXPIRY=7d
BCRYPT_ROUNDS=12
```

## Microsoft Graph API Setup

1. Register application in Azure AD
2. Grant `Mail.Send` permission
3. Create client secret
4. Configure `.env` with credentials
5. Test connection: `GET /api/health`

## Security Checklist

### Pre-Deployment
- [ ] All HIGH/CRITICAL vulnerabilities resolved
- [ ] Secrets rotated
- [ ] Security scan passed
- [ ] Rate limits tested
- [ ] Input validation verified

### Regular Maintenance
- [ ] Weekly dependency updates
- [ ] Monthly security audits
- [ ] Quarterly secret rotation
- [ ] Annual penetration testing
