"""SWD Application Status - small save-capable web server (Python standard library only).

    python server.py              -> http://0.0.0.0:4300
    set SWD_STATUS_PORT=4350      -> another port
    set SWD_STATUS_KEY=YourPin    -> edit PIN (default: admin)

Your edits are saved to data/apps.json (created from seed/apps.json on first run).
The data/ folder is git-ignored, so `git pull` never overwrites your changes.
Every save also keeps a timestamped copy in data/backups/ (last 100).
"""
import datetime
import json
import os
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(ROOT, "data")
DATA = os.path.join(DATA_DIR, "apps.json")
BACKUPS = os.path.join(DATA_DIR, "backups")
SEED = os.path.join(ROOT, "seed", "apps.json")
PORT = int(os.environ.get("SWD_STATUS_PORT", "4300"))
KEY = os.environ.get("SWD_STATUS_KEY", "admin")
STATUSES = {"live", "uat", "dev", "hold", "support"}
MAX_BODY = 2 * 1024 * 1024
LOCK = threading.Lock()


def now():
    return datetime.datetime.now().isoformat(timespec="seconds")


def read_db():
    if not os.path.exists(DATA):
        os.makedirs(BACKUPS, exist_ok=True)
        shutil.copyfile(SEED, DATA)
    with open(DATA, encoding="utf-8") as f:
        return json.load(f)


def write_db(db):
    os.makedirs(BACKUPS, exist_ok=True)
    tmp = DATA + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)
    os.replace(tmp, DATA)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    shutil.copyfile(DATA, os.path.join(BACKUPS, f"apps-{stamp}-r{db.get('rev', 0):05d}.json"))
    old = sorted(os.listdir(BACKUPS))[:-100]
    for name in old:
        os.remove(os.path.join(BACKUPS, name))


def text(v, limit=500):
    return str(v if v is not None else "").strip()[:limit]


def clean(body):
    """Validate the page's JSON and keep only known fields."""
    apps, apis = [], []
    for a in body.get("apps", []):
        if not isinstance(a, dict) or not text(a.get("name")):
            continue
        status = a.get("status") if a.get("status") in STATUSES else "dev"
        points = [text(p, 300) for p in (a.get("points") or []) if text(p, 300)][:20]
        apps.append({
            "id": text(a.get("id"), 40), "name": text(a.get("name"), 120),
            "category": text(a.get("category"), 80), "icon": text(a.get("icon"), 8),
            "url": text(a.get("url"), 500), "status": status, "points": points,
            "source": text(a.get("source"), 500),
        })
    for x in body.get("apis", []):
        if not isinstance(x, dict) or not text(x.get("label")):
            continue
        apis.append({
            "id": text(x.get("id"), 40), "group": text(x.get("group"), 80) or "Other",
            "label": text(x.get("label"), 120), "url": text(x.get("url"), 500),
        })
    return apps, apis


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, fmt, *args):  # quieter console
        if "/api/" in (args[0] if args else ""):
            super().log_message(fmt, *args)

    def send_json(self, code, obj):
        raw = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def authorised(self):
        return self.headers.get("X-Edit-Key", "") == KEY

    def do_GET(self):
        path = self.path.split("?")[0]
        if path == "/api/data":
            with LOCK:
                return self.send_json(200, read_db())
        if path.startswith("/data") or path.endswith(".py") or path.startswith("/.git"):
            return self.send_json(404, {"error": "not found"})
        return super().do_GET()

    def do_POST(self):
        if self.path.split("?")[0] == "/api/login":
            return self.send_json(200 if self.authorised() else 401, {"ok": self.authorised()})
        return self.send_json(404, {"error": "not found"})

    def do_PUT(self):
        if self.path.split("?")[0] != "/api/data":
            return self.send_json(404, {"error": "not found"})
        if not self.authorised():
            return self.send_json(401, {"error": "wrong edit PIN"})
        size = int(self.headers.get("Content-Length") or 0)
        if size <= 0 or size > MAX_BODY:
            return self.send_json(413, {"error": "body too large"})
        try:
            body = json.loads(self.rfile.read(size).decode("utf-8"))
        except ValueError:
            return self.send_json(400, {"error": "invalid JSON"})
        with LOCK:
            db = read_db()
            if int(body.get("rev", -1)) != int(db.get("rev", 0)):
                return self.send_json(409, {"error": "changed by someone else", "rev": db.get("rev")})
            apps, apis = clean(body)
            db = {"rev": int(db.get("rev", 0)) + 1, "updated": now(), "apps": apps, "apis": apis}
            write_db(db)
        return self.send_json(200, {"ok": True, "rev": db["rev"], "updated": db["updated"]})


if __name__ == "__main__":
    with LOCK:
        read_db()
    print(f"SWD Application Status on http://0.0.0.0:{PORT}  (data: {DATA})")
    if KEY == "admin":
        print("Edit PIN is the default 'admin' - set SWD_STATUS_KEY to change it.")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
