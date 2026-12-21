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
