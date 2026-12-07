# SWD Application Status

A single page listing all Smart World Developers internal applications, each with an **Open** button and a short status.

- `index.html`: the landing page. **Open Applications** opens the portal in a new tab.
- `apps.html`: quick-open links along the top, filter tiles (Live / Go-live pending / In development / On hold), and a card per app with its status points.
- `status-data.js`: **the only file you edit** to add apps or change links and status.
- `styles.css`: shared styling.

## Live server check
Every minute, `apps.html` pings each app URL from the viewer's browser and shows **Server online** or **Not reachable**.
This only works when the page is opened on the office network over plain `http://` (for example, served from the .28 server).

## Hosting on the .28 server
Copy the folder anywhere and serve it, e.g.:

```powershell
cd C:\Users\anirudh.verma\Desktop\APPLICATIONS\SWD_APPLICATION_STATUS
python -m http.server 4300
```

Then open `http://192.168.66.28:4300`. You can also open `index.html` directly from disk.
