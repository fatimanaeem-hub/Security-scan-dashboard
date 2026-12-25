# Security Scan Dashboard

A web dashboard for reviewing penetration testing results in one place: DNS records, subdomains, SSL certificates, web services, open ports, and vulnerabilities.

I built the original during my Cybersecurity Internship at YottaByte (July to August 2025), to review results from initial reconnaissance. This version uses made-up sample data and contains no client information. The scanning itself is not part of this repo.

**Stack:** React, Tailwind CSS, Node.js, Express, MongoDB, JWT

![Scan overview](docs/overview.png)

## Features

- Overview of scans, open ports, and vulnerabilities by severity
- Separate views for DNS, subdomains, SSL certificates, web services, Nmap, and vulnerability results
- Warnings for expired certificates and those expiring within 30 days
- Search and filter routes in the API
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
