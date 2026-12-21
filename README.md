# SWD Application Status

Editable board of all Smart World Developers applications: **Live · Go-live pending · Other applications · API's**.
Every app has an Open button, a live server dot, and status points you write yourself. Edits are saved on the server.

## Start (server .28)
```powershell
cd C:\Users\anirudh.verma\Desktop\APPLICATIONS\SWD_APPLICATION_STATUS
git pull
$env:SWD_STATUS_KEY = "YourPin"      # edit PIN (default: admin)
python server.py                     # http://192.168.66.28:4300
```
Run as a Windows service instead (survives reboot):
```powershell
nssm install SWDAppStatus "C:\path\to\python.exe" "server.py"
nssm set SWDAppStatus AppDirectory "C:\Users\anirudh.verma\Desktop\APPLICATIONS\SWD_APPLICATION_STATUS"
nssm set SWDAppStatus AppEnvironmentExtra SWD_STATUS_KEY=YourPin
nssm start SWDAppStatus
```

## Editing
Click **✎ Edit** and enter the PIN. Then:
- type status points under any app (one per line); they save when you click away
- drag a card to another column, or change the status dropdown
- ✎ edits name / link / icon / category, 🗑 deletes, **+ Add** creates apps or APIs

## Where data lives
- `data/apps.json`: live data (git-ignored, so `git pull` never overwrites your edits)
- `data/backups/`: a copy after every save (last 100)
- `seed/apps.json`: starting data, used only when `data/apps.json` doesn't exist yet

No installs needed: `server.py` uses only the Python standard library.

## Live numbers from every app
Each card shows a **Live from app** panel with counts read straight from that app's own tables.
For example: Leasing units, leases, invoices, outstanding amount and users; Dashboard records and "as on" date per tab; CNMS devices up or down.
The top card **Users across apps** adds up the user counts.

- **Install once on .28:** `python -m pip install pyodbc` (also needs "ODBC Driver 17/18 for SQL Server"; SSMS usually installs it).
- **What gets read:** everything is in `collectors.json`, one block per app with plain SQL queries. Edit it and press **↻ Refresh live data** in edit mode.
- **Logins:** each block finds the app's own `.env` (for example `Leasing*/backend/.env` inside the APPLICATIONS folder) and uses its DB server, database and login.
  With no `.env`, it uses your Windows login. For another server (for example MC Review on 2023-DT1), set `SWD_SQL_USER` / `SWD_SQL_PASSWORD`.
- **Refresh schedule:** numbers refresh every 10 minutes (`refresh_minutes`). The last result is kept in `data/live.json`.
- **When a number can't be read:** the card shows "—". Hover over it to see the reason (missing table, login failed, and so on).

## Showcase (slides)
Click **▶ Showcase** for full-screen animated slides: an intro with totals, one slide per app with its live numbers and status, and an integrations slide.
- **Keys:** ← → to move, Space to play or pause, F for full screen, Esc to close.
- **Dropdowns:** **Showing** picks one column; **Speed** sets the time per slide.
- **Office TV:** open `http://192.168.66.28:4300/apps.html?showcase` to start straight in the slides.
