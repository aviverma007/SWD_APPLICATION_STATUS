"""Live numbers for every application, read straight from each app's own tables / files.

What to read is configured in collectors.json (no passwords in it). For each app:
  "sql":  {"server", "database", "env_glob"}  - how to connect. If env_glob finds the app's own
          .env file (relative to the APPLICATIONS folder), its DB_SERVER / DB_DATABASE / DB_USER /
          DB_PASSWORD are used, so the numbers come from exactly the database the app uses.
          With no user/password the connection uses Windows authentication (your login on .28).
  "vars": {"S": "leasing"}            - replaced as {S} inside queries ("vars_from_env" reads them from the .env)
  "metrics": list of
     {"label", "sql"}                      one number                      (first column of first row)
     {"labels": [...], "sql"}              several numbers from one row    (extra column = note, e.g. last load time)
     {"label", "rows"}                     a breakdown                     (rows of: name, count)
     {"label", "json_glob", "path", "op"}  count from a JSON file          (op: count | count_where | group)
     {"label", "base_glob", "file", "as_on"}  dashboard tab: records in a data file + "as on" date
  Optional on any metric: "section", "format" ("inr" | "num" | "date"), "kind": "users".

Needs pyodbc for SQL (python -m pip install pyodbc). Without it, file-based numbers still work.
"""
import datetime
import glob
import json
import os
import re
import threading
import time

try:
    import pyodbc
except Exception:  # pragma: no cover - reported in the UI
    pyodbc = None

ROOT = os.path.dirname(os.path.abspath(__file__))
CONFIG = os.path.join(ROOT, "collectors.json")
CACHE = os.path.join(ROOT, "data", "live.json")
APPS_DIR = os.environ.get("SWD_APPS_DIR", os.path.dirname(ROOT))

STATE = {"updated": None, "running": False, "apps": {}, "error": None}
LOCK = threading.Lock()


# ---------------------------------------------------------------- helpers
def now_iso():
    return datetime.datetime.now().isoformat(timespec="seconds")


def find(pattern):
    """First file matching a glob relative to the APPLICATIONS folder (case-insensitive on Windows)."""
    if not pattern:
        return None
    for p in pattern if isinstance(pattern, list) else [pattern]:
        hits = sorted(glob.glob(os.path.join(APPS_DIR, p)))
        if hits:
            return hits[0]
    return None


def read_env(path):
    out = {}
    if not path or not os.path.isfile(path):
        return out
    with open(path, encoding="utf-8", errors="ignore") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            out[k.strip()] = v.split(" #")[0].strip().strip('"').strip("'")
    return out


def pick(env, *keys):
    for k in keys:
        if env.get(k):
            return env[k]
    return None


def to_text(v):
    if isinstance(v, (datetime.datetime, datetime.date)):
        return v.isoformat(sep=" ")[:16] if isinstance(v, datetime.datetime) else v.isoformat()
    if isinstance(v, (int, float)) or v is None:
        return v
    try:
        return float(v)  # Decimal
    except Exception:
        return str(v)


# ---------------------------------------------------------------- SQL
def driver():
    names = pyodbc.drivers()
    for want in ("ODBC Driver 18 for SQL Server", "ODBC Driver 17 for SQL Server",
                 "ODBC Driver 13 for SQL Server", "SQL Server Native Client 11.0", "SQL Server"):
        if want in names:
            return want
    raise RuntimeError("No SQL Server ODBC driver found (install 'ODBC Driver 17/18 for SQL Server')")


def connect(cfg, varsd):
    if pyodbc is None:
        raise RuntimeError("pyodbc not installed - run: python -m pip install pyodbc")
    env = read_env(find(cfg.get("env_glob")))
    for var, key in (cfg.get("vars_from_env") or {}).items():
        if env.get(key):
            varsd[var] = env[key]
    server = pick(env, "DB_SERVER", "SQL_SERVER", "DB_HOST") or cfg.get("server") or "localhost"
    port = pick(env, "DB_PORT", "SQL_PORT")
    if port and "," not in server and "\\" not in server and port != "1433":
        server = f"{server},{port}"
    database = cfg.get("database") if cfg.get("database_fixed") else (
        pick(env, "DB_DATABASE", "DB_NAME", "SQL_DATABASE") or cfg.get("database") or "master")
    user = pick(env, "DB_USER", "SQL_USER") or os.environ.get("SWD_SQL_USER")
    pwd = pick(env, "DB_PASSWORD", "DB_PASS", "SQL_PASSWORD") or os.environ.get("SWD_SQL_PASSWORD")
    cs = f"DRIVER={{{driver()}}};SERVER={server};DATABASE={database};Encrypt=no;TrustServerCertificate=yes;"
    cs += f"UID={user};PWD={{{pwd}}};" if user and pwd else "Trusted_Connection=yes;"
    try:
        conn = pyodbc.connect(cs, timeout=8, autocommit=True)
    except pyodbc.Error as e:
        msg = str(e)
        if "18456" in msg or "4060" in msg:  # login failed: often the database simply isn't on this server
            try:
                chk = pyodbc.connect(cs.replace(f"DATABASE={database};", "DATABASE=master;"), timeout=8, autocommit=True)
                exists = chk.cursor().execute("SELECT DB_ID(?)", database).fetchone()[0]
                chk.close()
                if exists is None:
                    raise RuntimeError(f"database {database} not found on {server}")
                raise RuntimeError(f"login has no access to {database} on {server}")
            except pyodbc.Error:
                pass
        if "08001" in msg or "Login timeout" in msg:
            raise RuntimeError(f"can't reach SQL Server {server} from this machine")
        raise
    conn.timeout = 30
    return conn, f"{server}/{database}"


def run_sql(conn, query):
    cur = conn.cursor()
    cur.execute(query)
    while cur.description is None and cur.nextset():  # skip SET NOCOUNT etc.
        pass
    rows = cur.fetchall() if cur.description else []
    cur.close()
    return rows


# ---------------------------------------------------------------- files
def largest_list(d):
    if isinstance(d, list):
        return len(d)
    if isinstance(d, dict):
        return max([len(v) for v in d.values() if isinstance(v, list)] or [0])
    return 0


def dig(d, path):
    for part in (path or "").split("."):
        if not part:
            continue
        d = d.get(part) if isinstance(d, dict) else None
    return d


def ts_const(base, name):
    f = os.path.join(base, "src", "config", "dataInfo.ts")
    if not os.path.isfile(f):
        return None
    m = re.search(rf'export const {name}\s*=\s*"([^"]*)"', open(f, encoding="utf-8").read())
    return m.group(1) if m else None


def file_metric(m):
    base = find(m["base_glob"])
    if not base:
        raise RuntimeError(f"folder not found: {m['base_glob']} (in {APPS_DIR})")
    value, note = None, None
    if m.get("file"):
        f = os.path.join(base, m["file"])
        if not os.path.isfile(f):
            raise RuntimeError(f"file not found: {m['file']}")
        mod = datetime.datetime.fromtimestamp(os.path.getmtime(f)).strftime("%d %b %Y")
        with open(f, encoding="utf-8") as fh:
            data = json.load(fh)
        value = len(dig(data, m["list"]) or []) if m.get("list") else largest_list(data)
        note = f"file updated {mod}"
    as_on = m.get("as_on")
    if as_on:
        if as_on.startswith("ts:"):
            txt = ts_const(base, as_on[3:])
        else:
            txt = dig(data, as_on) if m.get("file") else None
        if txt:
            note = f"as on {txt}"
    if value is None:
        value = "—"
    return value, note


def files_metric(m):
    hits = sorted(glob.glob(os.path.join(APPS_DIR, m["files_glob"])))
    if not hits:
        raise RuntimeError(f"no files: {m['files_glob']} (in {APPS_DIR})")
    rows = []
    for f in hits:
        try:
            with open(f, encoding="utf-8") as fh:
                rows.append([os.path.splitext(os.path.basename(f))[0], largest_list(json.load(fh))])
        except Exception:
            continue
    return sorted(rows, key=lambda r: -r[1])


def json_metric(m):
    f = find(m["json_glob"])
    if not f:
        raise RuntimeError(f"file not found: {m['json_glob']} (in {APPS_DIR})")
    with open(f, encoding="utf-8") as fh:
        items = dig(json.load(fh), m.get("path")) or []
    op = m.get("op", "count")
    w = m.get("where") or {}

    def ok(x):
        v = x.get(w.get("field")) if isinstance(x, dict) else None
        if "eq" in w:
            return v == w["eq"]
        if "in" in w:
            return v in w["in"]
        if "not_in" in w:
            return v not in w["not_in"]
        return True
    if op == "group":
        counts = {}
        for x in items:
            k = str(x.get(m["field"])) if isinstance(x, dict) else "?"
            counts[k] = counts.get(k, 0) + 1
        return sorted(counts.items(), key=lambda kv: -kv[1])
    return sum(1 for x in items if ok(x)) if op == "count_where" else len(items)


# ---------------------------------------------------------------- collect
def collect_app(c):
    out, conn, where = [], None, None
    varsd = dict(c.get("vars") or {})
    sql_err = None
    if c.get("sql"):
        try:
            conn, where = connect(c["sql"], varsd)
        except Exception as e:
            sql_err = str(e).split("\n")[0][:220]

    def fill(q):
        for k, v in varsd.items():
            q = q.replace("{" + k + "}", v)
        return q

    for m in c.get("metrics", []):
        base = {"section": m.get("section", ""), "kind": m.get("kind", ""), "format": m.get("format", ""),
                "icon": m.get("icon", ""), "unit": m.get("unit", "")}
        labels = m.get("labels") or [m.get("label", "")]
        try:
            if "sql" in m or "rows" in m:
                if conn is None:
                    raise RuntimeError(sql_err or "no SQL connection configured")
                if "rows" in m:
                    rows = run_sql(conn, fill(m["rows"]))
                    out.append({**base, "label": labels[0],
                                "rows": [[str(r[0]), to_text(r[1])] + ([to_text(r[2])] if len(r) > 2 else []) for r in rows]})
                    continue
                rows = run_sql(conn, fill(m["sql"]))
                row = rows[0] if rows else [None] * (len(labels) + 1)
                note = to_text(row[len(labels)]) if len(row) > len(labels) else None
                fmts = m.get("formats") or [m.get("format", "")] * len(labels)
                for i, lab in enumerate(labels):
                    out.append({**base, "label": lab, "value": to_text(row[i]) if row[i] is not None else 0,
                                "format": fmts[i] if i < len(fmts) else "", "note": note})
            elif "json_glob" in m:
                r = json_metric(m)
                out.append({**base, "label": labels[0], **({"rows": [[k, v] for k, v in r]} if isinstance(r, list) else {"value": r})})
            elif "files_glob" in m:
                out.append({**base, "label": labels[0], "rows": files_metric(m)})
            elif "base_glob" in m:
                v, note = file_metric(m)
                out.append({**base, "label": labels[0], "value": v, "note": note})
        except Exception as e:
            for lab in labels:
                out.append({**base, "label": lab, "error": str(e).split("\n")[0][:200]})
    if conn is not None:
        conn.close()
    ok = sum(1 for x in out if "error" not in x)
    return {"metrics": out, "source": where, "ok": ok, "total": len(out),
            "error": sql_err if (sql_err and ok == 0) else None, "at": now_iso()}


def load_config():
    with open(CONFIG, encoding="utf-8") as f:
        return json.load(f)


def refresh():
    with LOCK:
        if STATE["running"]:
            return False
        STATE["running"] = True
    try:
        cfg = load_config()
        apps = {}
        for c in cfg.get("apps", []):
            apps[c["key"]] = {"names": c.get("apps", []), **collect_app(c)}
        STATE.update(apps=apps, updated=now_iso(), error=None)
        os.makedirs(os.path.dirname(CACHE), exist_ok=True)
        with open(CACHE, "w", encoding="utf-8") as f:
            json.dump({k: v for k, v in STATE.items() if k != "running"}, f, ensure_ascii=False, indent=1)
    except Exception as e:
        STATE["error"] = str(e)
    finally:
        STATE["running"] = False
    return True


def snapshot():
    return {"updated": STATE["updated"], "running": STATE["running"], "error": STATE["error"],
            "pyodbc": pyodbc is not None, "apps": STATE["apps"]}


def start_background():
    if os.path.isfile(CACHE):  # show last numbers immediately after a restart
        try:
            with open(CACHE, encoding="utf-8") as f:
                STATE.update(json.load(f))
        except Exception:
            pass
    try:
        minutes = float(load_config().get("refresh_minutes", 10))
    except Exception:
        minutes = 10

    def loop():
        while True:
            refresh()
            time.sleep(max(1.0, minutes) * 60)
    threading.Thread(target=loop, daemon=True).start()
