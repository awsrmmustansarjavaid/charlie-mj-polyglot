# Security policy

- Remote websites are untrusted and never receive Node.js integration.
- Context isolation and sandboxing are enabled.
- IPC input is validated with Zod.
- Browser permissions are denied by default in this foundation.
- Only HTTPS destinations in the explicit allow-list are accepted.
- External links are opened only through a validated HTTPS handler.
- Passwords, cookies and authentication tokens are never collected by the application.
- Clipboard history is not monitored in this foundation.
- Online OCR/translation providers must require explicit user consent before transmission.
- Logs must not contain passwords, cookies, tokens or private message content.

Report vulnerabilities privately to the repository maintainer. Do not publish exploit details before a fix is available.
