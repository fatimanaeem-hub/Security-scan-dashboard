# Security Scan Dashboard

An end-to-end security assessment project: automated reconnaissance scripts collect scan data, a Python pipeline converts it to JSON, MongoDB stores it, and a web dashboard makes it easy to review.

I built it during my Cybersecurity Internship at YottaByte (July to August 2025).

> **What is in this repo:** the backend API and the dashboard. The reconnaissance scripts and Python pipeline are described below, but their code is not included because it was on a virtual machine that no longer exists. All data here is made up and contains no client information.

**Stack:** Python, Nmap, Nuclei, Node.js, Express, MongoDB, JWT, React, Tailwind CSS

![Scan overview](docs/overview.png)

## How it works

```mermaid
flowchart LR
    A[Recon scripts<br/>DNS, SSL, Nmap, Nuclei] --> B[Python pipeline]
    B --> C[JSON results]
    B --> D[Reports]
    C --> E[(MongoDB)]
    E --> F[Express API]
    F --> G[React dashboard]
```

### 1. Automated reconnaissance

I wrote scripts to automate the first stage of an assessment:

| Check | What it collects |
|---|---|
| DNS | A, MX, TXT and NS records, and subdomains |
| SSL | Certificate subject, issuer and validity dates |
| Nmap | Open ports and protocols on each host |
| Nuclei | Known vulnerabilities and misconfigurations, with severity |

### 2. Python pipeline

The pipeline converted the raw scan results into structured JSON and generated reports from them. Each scan became one document, which looks like this:

```json
{
  "scan_id": "demo-001",
  "Domain": "example.com",
  "A_Records": ["192.0.2.10"],
  "Subdomains": ["api.example.com"],
  "SSL_Certificates": { "example.com": { "issuer": "Example CA", "notAfter": "2027-11-01" } },
  "Nmap_Results": { "192.0.2.10": { "hostname": "example.com", "ports": ["80/tcp", "443/tcp"] } },
  "Vulnerabilities": { "dev.example.com": [{ "template": "git-config-exposure", "severity": "medium" }] }
}
```

See [`backend/sample-data.json`](backend/sample-data.json) for full examples.

### 3. Storage

Results went into MongoDB, with one collection per target, so vulnerabilities could be tracked in one place. MongoDB Compass gave access to the data from both Linux and Windows.

### 4. Backend API

A Node.js and Express API reads the scans from MongoDB and prepares them for the dashboard. It counts findings by severity, flattens nested scan results into lists, and handles login, filtering and search.

| Route | Method | Purpose |
|---|---|---|
| `/api/login` | POST | Sign in and get a token |
| `/api/collections` | GET | List the scanned targets |
| `/api/summary` | GET | Totals and vulnerabilities by severity |
| `/api/scans/:collection/:field` | GET | One type of result, with an optional `?filter=` |
| `/api/scans/:collection/search?value=` | GET | Search everything in a target's scans |

Every route except login needs an `Authorization: Bearer <token>` header.

### 5. Dashboard

- Overview of scans, open ports, and vulnerabilities by severity
- Separate views for DNS, subdomains, SSL certificates, web services, Nmap, and vulnerability results
- Warnings for expired certificates and those expiring within 30 days
- Dark mode

## Security

- Every data route needs a valid JWT, which expires after 2 hours
- Login details and secrets come from environment variables
- The API returns only known scan fields from collections that exist
- Cross-origin requests are limited to the dashboard's address

## Try the demo

Needs Node.js 20 or later. No database required.

```bash
cd backend
npm install
npm run demo
```

This prints a demo login. In a second terminal:

```bash
cd frontend
npm install
npm start
```

Open http://localhost:3000 and sign in.

## Run with MongoDB

1. Copy `backend/.env.example` to `backend/.env` and fill in your own values.
2. Run `npm run seed` in `backend` to load the sample scans.
3. Run `npm start` in `backend`, then `npm start` in `frontend`.

## Project structure

```
backend/
  app.js             API routes, login and access checks
  server.js          startup, MongoDB connection and demo mode
  seed.js            loads the sample scans into MongoDB
  sample-data.json   made-up scan results
  test/              API tests
frontend/
  src/api.js         connects the dashboard to the API
  src/Components/    one component per dashboard screen
```

## Tests

```bash
cd backend
npm test
```

The tests cover login, blocked access without a valid token, counts, filtering, and search.

## Known limitations

- One admin account, with no limit on login attempts
- Every subdomain is shown as active, because the scan data has no status field

![Vulnerabilities](docs/vulnerabilities.png)
