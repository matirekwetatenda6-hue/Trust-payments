TRUST PAYMENTS WEBSITE

Run on a computer (needs Node.js 18 or newer):
  Mac/Linux:  ADMIN_PASSWORD='choose-a-long-password' node server.js
  Windows PowerShell:  $env:ADMIN_PASSWORD='choose-a-long-password'; node server.js
Open http://localhost:3000 (customers) and http://localhost:3000/admin (you).

Put it online:
1. Choose a host that runs Node.js and keeps files (a persistent disk or a VPS).
2. Upload this folder. Start command: node server.js
3. Set ADMIN_PASSWORD. Set DATA_DIR to the persistent disk folder,
   otherwise the rate can reset to 98.5 after a restart.
4. Use HTTPS only, and connect your domain.

Phone app: open the site, then "Add to Home screen" (browser menu or Share).
