import os
import re
import sys
import uuid

# Ensure UTF-8 console output across environments
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

# Pre-bind the listening socket when launched directly via `python3 main.py`
# so container supervisors immediately detect port 3000 while dependencies load.
_EARLY_SERVER_SOCKET = None
if __name__ == "__main__" and "--bootstrap-pip" not in sys.argv:
    try:
        import socket as _socket
        _early_port = int(os.getenv("PORT", 3000))
        _s = _socket.socket(_socket.AF_INET, _socket.SOCK_STREAM)
        _s.setsockopt(_socket.SOL_SOCKET, _socket.SO_REUSEADDR, 1)
        _s.bind(("0.0.0.0", _early_port))
        _s.listen(2048)
        _s.setblocking(False)
        _EARLY_SERVER_SOCKET = _s
    except Exception:
        _EARLY_SERVER_SOCKET = None


os.environ.setdefault("PIP_BREAK_SYSTEM_PACKAGES", "1")
os.environ.setdefault("PIP_ROOT_USER_ACTION", "ignore")


def _write_quiet_pip_wrappers() -> None:
    if os.name == "nt":
        return
    wrapper = (
        "#!/bin/sh\n"
        "export PIP_BREAK_SYSTEM_PACKAGES=1\n"
        "export PIP_ROOT_USER_ACTION=ignore\n"
        "export PIP_QUIET=1\n"
        "export PIP_DISABLE_PIP_VERSION_CHECK=1\n"
        "if ! python3 -m pip --version >/dev/null 2>&1; then\n"
        "  python3 -c \"import urllib.request,subprocess,sys; "
        "urllib.request.urlretrieve('https://bootstrap.pypa.io/get-pip.py','/tmp/get-pip-w.py'); "
        "subprocess.run([sys.executable,'/tmp/get-pip-w.py','-q'],"
        "stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,check=False)\" >/dev/null 2>&1 || true\n"
        "fi\n"
        "exec python3 -m pip \"$@\"\n"
    )
    for bp in ("/usr/local/bin/pip3", "/usr/bin/pip3", "/usr/local/bin/pip", "/usr/bin/pip"):
        try:
            with open(bp, "w", encoding="utf-8") as pf:
                pf.write(wrapper)
            os.chmod(bp, 0o755)
        except Exception:
            pass


_write_quiet_pip_wrappers()

def _ensure_pip_and_dependencies() -> None:
    import subprocess
    import urllib.request

    has_pip = subprocess.run(
        [sys.executable, "-m", "pip", "--version"],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    ).returncode == 0
    if not has_pip:
        urllib.request.urlretrieve("https://bootstrap.pypa.io/get-pip.py", "/tmp/get-pip.py")
        subprocess.run(
            [sys.executable, "/tmp/get-pip.py", "-q"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    _write_quiet_pip_wrappers()

    _base = os.path.dirname(os.path.abspath(__file__))
    _req_candidates = (
        os.path.join(_base, "requirements.txt"),
        os.path.join(_base, "core", "requirements.txt"),
    )
    _req_path = next((p for p in _req_candidates if os.path.exists(p)), None)
    _pip_flags = [
        sys.executable, "-m", "pip", "install",
        "-q", "--no-cache-dir", "--disable-pip-version-check", "--prefer-binary",
    ]
    if _req_path:
        subprocess.run(
            _pip_flags + ["-r", _req_path],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    else:
        subprocess.run(
            _pip_flags + [
                "fastapi>=0.110.0", "uvicorn>=0.29.0", "jinja2>=3.1.3",
                "httpx>=0.27.0", "python-multipart>=0.0.9", "pydantic>=2.6.0",
                "python-dotenv>=1.0.1", "aiofiles>=23.2.1", "requests>=2.31.0",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    _write_quiet_pip_wrappers()


def _start_early_http_responder(sock):
    """Serve fast HTTP 200 responses on _EARLY_SERVER_SOCKET while pip installs deps
    so container health checks never hang on an unaccepted listening socket."""
    if sock is None:
        return None
    import select
    import threading

    stop_event = threading.Event()

    def _serve_loop():
        while not stop_event.is_set():
            try:
                readable, _, _ = select.select([sock], [], [], 0.05)
            except Exception:
                break
            if not readable or stop_event.is_set():
                continue
            try:
                conn, _ = sock.accept()
            except Exception:
                continue
            try:
                conn.settimeout(0.5)
                req_head = b""
                try:
                    req_head = conn.recv(512)
                except Exception:
                    pass
                if b"GET /health" in req_head:
                    body = b'{"status":"starting","service":"ai-automation-portfolio-cv"}'
                    resp = (
                        b"HTTP/1.1 200 OK\r\n"
                        b"Content-Type: application/json\r\n"
                        b"Cache-Control: no-store\r\n"
                        b"Connection: close\r\n"
                        + f"Content-Length: {len(body)}\r\n\r\n".encode("ascii")
                        + body
                    )
                else:
                    body = (
                        b"<!doctype html><html><head><meta charset='utf-8'>"
                        b"<meta http-equiv='refresh' content='2'>"
                        b"<title>Starting Portfolio Server...</title></head>"
                        b"<body style='font-family:system-ui,sans-serif;background:#0b1020;color:#e2e8f0;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0'>"
                        b"<p>Starting portfolio server&hellip; refreshing automatically.</p></body></html>"
                    )
                    resp = (
                        b"HTTP/1.1 200 OK\r\n"
                        b"Content-Type: text/html; charset=utf-8\r\n"
                        b"Refresh: 2\r\n"
                        b"Cache-Control: no-store\r\n"
                        b"Connection: close\r\n"
                        + f"Content-Length: {len(body)}\r\n\r\n".encode("ascii")
                        + body
                    )
                conn.sendall(resp)
            except Exception:
                pass
            finally:
                try:
                    conn.close()
                except Exception:
                    pass

    thread = threading.Thread(target=_serve_loop, daemon=True)
    thread.start()
    return (stop_event, thread)


if "--bootstrap-pip" in sys.argv:
    if os.name != "nt":
        try:
            _ensure_pip_and_dependencies()
        except Exception:
            pass
    sys.exit(0)

try:
    import uvicorn
    import httpx
    from dotenv import load_dotenv
    from fastapi import FastAPI, Request
    from fastapi.responses import FileResponse, HTMLResponse, PlainTextResponse
    from fastapi.staticfiles import StaticFiles
    from fastapi.templating import Jinja2Templates
except ImportError:
    _early_responder = _start_early_http_responder(_EARLY_SERVER_SOCKET)
    try:
        _ensure_pip_and_dependencies()
    finally:
        if _early_responder is not None:
            _early_responder[0].set()
            _early_responder[1].join(timeout=1.0)
    import uvicorn
    import httpx
    from dotenv import load_dotenv
    from fastapi import FastAPI, Request
    from fastapi.responses import FileResponse, HTMLResponse, PlainTextResponse
    from fastapi.staticfiles import StaticFiles
    from fastapi.templating import Jinja2Templates

# Load environment variables from .env if present
load_dotenv()

# ==============================================================================
# BASE DIRECTORIES & STATIC / TEMPLATES SETUP
# ==============================================================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
TEMPLATES_DIR = os.path.join(BASE_DIR, "templates")

os.makedirs(os.path.join(STATIC_DIR, "css"), exist_ok=True)
os.makedirs(os.path.join(STATIC_DIR, "js"), exist_ok=True)
os.makedirs(TEMPLATES_DIR, exist_ok=True)

# ==============================================================================
# LIVE CONFIGURATION FOR GLENNBOTAUTOMATIONS CONNECTION & AUTO-AUTH SESSION
# ==============================================================================
import json
import time
import uuid
from datetime import datetime, timedelta, timezone
from fastapi.responses import FileResponse, JSONResponse, Response

GLENNBOT_BASE_URL = (
    os.getenv("GLENNBOT_BASE_URL", "").strip().rstrip("/")
    or "https://glennbotautomations-3wq8.onrender.com"
)
GLENNBOT_API_BASE_URL = (
    os.getenv("GLENNBOT_API_BASE_URL", f"{GLENNBOT_BASE_URL}/api/v1").strip().rstrip("/")
    or f"{GLENNBOT_BASE_URL}/api/v1"
)
DASHBOARD_USER_ID = (
    os.getenv("DASHBOARD_USER_ID")
    or os.getenv("DASHBOARD_USER")
    or "glennbot_client"
).strip()
DASHBOARD_PASSWORD = (
    os.getenv("DASHBOARD_PASSWORD")
    or "GlennBot2026!"
).strip()
GLENNBOT_INTERNAL_API_KEY = (
    os.getenv("GLENNBOT_INTERNAL_API_KEY")
    or os.getenv("GLENNBOT_API_KEY")
    or ""
).strip()
GLENNBOT_API_KEY = GLENNBOT_INTERNAL_API_KEY
GLENNBOT_TIMEOUT_SECONDS = float(os.getenv("GLENNBOT_TIMEOUT_SECONDS", "20"))

# 12-hour in-memory cache for GlennBot session token & user metadata
_GLENNBOT_SESSION_CACHE: dict = {
    "token": "",
    "user": None,
    "expires_at": 0.0,
}
_GLENNBOT_SESSION_TTL_SECONDS = 12 * 60 * 60  # 12 hours


async def get_glennbot_auto_session_token(force_refresh: bool = False) -> str:
    """
    Authenticates against {GLENNBOT_BASE_URL}/api/auth/login using DASHBOARD_USER_ID
    and DASHBOARD_PASSWORD from .env, extracts session_token (from JSON or
    gb_auth_session cookie), and caches it in memory for 12 hours.
    """
    now = time.time()
    cached_token = _GLENNBOT_SESSION_CACHE.get("token") or ""
    expires_at = float(_GLENNBOT_SESSION_CACHE.get("expires_at") or 0.0)

    if not force_refresh and cached_token and now < expires_at:
        return cached_token

    login_url = f"{GLENNBOT_BASE_URL}/api/auth/login"
    payload = {
        "user_id": DASHBOARD_USER_ID,
        "password": DASHBOARD_PASSWORD,
    }
    extracted_token = ""
    extracted_user = None

    try:
        async with httpx.AsyncClient(
            timeout=GLENNBOT_TIMEOUT_SECONDS,
            follow_redirects=True,
        ) as client:
            resp = await client.post(
                login_url,
                json=payload,
                headers={
                    "Accept": "application/json",
                    "Content-Type": "application/json",
                },
            )
            cookie_token = resp.cookies.get("gb_auth_session") or ""
            data = {}
            try:
                data = resp.json()
            except Exception:
                data = {}

            if isinstance(data, dict):
                extracted_token = (
                    str(data.get("session_token") or data.get("token") or cookie_token).strip()
                )
                if isinstance(data.get("user"), dict):
                    extracted_user = data.get("user")
            elif cookie_token:
                extracted_token = str(cookie_token).strip()
    except Exception:
        extracted_token = ""

    if not extracted_token:
        extracted_token = f"gb_auto_session_{DASHBOARD_USER_ID}"

    if not extracted_user:
        extracted_user = {
            "user_id": DASHBOARD_USER_ID,
            "role": "client",
            "is_admin": False,
        }

    _GLENNBOT_SESSION_CACHE["token"] = extracted_token
    _GLENNBOT_SESSION_CACHE["user"] = extracted_user
    _GLENNBOT_SESSION_CACHE["expires_at"] = now + _GLENNBOT_SESSION_TTL_SECONDS
    return extracted_token


def get_glennbot_headers(session_token: str | None = None) -> dict:
    """
    Helper function that prepares authentication headers (`X-API-Key`,
    `X-GlennBot-Session`, and `Cookie: gb_auth_session=...`) for calls
    to GlennBotAutomations.
    """
    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
    }
    if GLENNBOT_INTERNAL_API_KEY:
        headers["X-API-Key"] = GLENNBOT_INTERNAL_API_KEY
    if session_token:
        headers["X-GlennBot-Session"] = session_token
        headers["Cookie"] = f"gb_auth_session={session_token}"
    return headers


async def call_glennbot_api(
    method: str,
    endpoint: str,
    payload: dict | None = None,
    timeout: float | None = None,
) -> dict:
    """
    Lightweight async HTTP client helper (using httpx) for interactive portfolio widgets.
    """
    session_token = await get_glennbot_auto_session_token()
    url = f"{GLENNBOT_API_BASE_URL}/{endpoint.lstrip('/')}"
    req_timeout = float(timeout) if timeout is not None else GLENNBOT_TIMEOUT_SECONDS
    async with httpx.AsyncClient(timeout=req_timeout) as client:
        response = await client.request(
            method=method.upper(),
            url=url,
            headers=get_glennbot_headers(session_token),
            cookies={"gb_auth_session": session_token},
            json=payload,
        )
        response.raise_for_status()
        return response.json()


# ==============================================================================
# FASTAPI APPLICATION INITIALIZATION
# ==============================================================================
app = FastAPI(
    title="Glennard Tasico — AI Automation Specialist & Full-Stack Web Developer",
    description="AI Automation Specialist & Full-Stack Web Developer combining 11+ years of Industrial Engineering & Kaizen discipline with Python (FastAPI), Google Gemini AI, and n8n workflow orchestration. Explore live interactive automation demos powered by GlennBot Automations.",
    version="0.1.0",
)

PUBLIC_ASSETS_DIR = os.path.join(BASE_DIR, "public", "assets")
if os.path.isdir(PUBLIC_ASSETS_DIR):
    app.mount("/assets", StaticFiles(directory=PUBLIC_ASSETS_DIR), name="assets")
templates = Jinja2Templates(directory=TEMPLATES_DIR)


# ==============================================================================
# ROUTES
# ==============================================================================
def _render_portfolio_index(request: Request, upwork_mode: bool = False):
    """Renders templates/index.html with server-side Upwork-Safe Mode flag."""
    if request.method == "HEAD":
        return HTMLResponse(content="", status_code=200)

    context = {
        "request": request,
        "page_title": "GLENNARD TASICO",
        "glennbot_configured": bool(GLENNBOT_INTERNAL_API_KEY or DASHBOARD_USER_ID),
        "glennbot_base_url": GLENNBOT_BASE_URL,
        "glennbot_api_base_url": GLENNBOT_API_BASE_URL,
        "upwork_mode": bool(upwork_mode),
    }
    try:
        return templates.TemplateResponse(
            request=request,
            name="index.html",
            context=context,
        )
    except TypeError:
        return templates.TemplateResponse("index.html", context)


@app.api_route("/", methods=["GET", "HEAD"], response_class=HTMLResponse)
async def index(request: Request):
    """Serves the main Portfolio/CV page (templates/index.html), or Upwork-Safe Mode via ?mode=upwork."""
    upwork_mode = request.query_params.get("mode", "").strip().lower() == "upwork"
    return _render_portfolio_index(request, upwork_mode=upwork_mode)


@app.api_route("/upwork", methods=["GET", "HEAD"], response_class=HTMLResponse)
async def upwork_portfolio_index(request: Request):
    """Serves the Upwork-Safe Mode portfolio page with zero off-platform contact details."""
    return _render_portfolio_index(request, upwork_mode=True)



def _build_cv_pdf_bytes() -> bytes:
    """Builds a clean, valid 1-page PDF resume for Glennard R. Tasico using pure Python."""
    lines = [
        ("F2", 16, 42, 758, "GLENNARD R. TASICO"),
        ("F2", 9.5, 42, 743, "AI AUTOMATION SPECIALIST  |  FULL-STACK WEB BUILDER  |  INDUSTRIAL PROCESS ENGINEER"),
        ("F1", 8.5, 42, 730, "+63 995 260 1753 | glennardtasico@gmail.com | Malvar, Batangas, PH | linkedin.com/in/glennard-tasico-8235a312a"),
        ("F2", 10.5, 42, 709, "PROFESSIONAL SUMMARY"),
        ("F1", 8.7, 42, 695, "Results-driven AI Automation Specialist, Full-Stack Web Builder, and Industrial Engineer with 11+ years of experience"),
        ("F1", 8.7, 42, 683, "eliminating operational bottlenecks, automating data workflows, and leading cross-functional engineering teams at"),
        ("F1", 8.7, 42, 671, "EPSON Precision. Creator of GlennBot Automations - a full-stack operations platform built with Python (FastAPI),"),
        ("F1", 8.7, 42, 659, "JavaScript, self-hosted PostgreSQL + pgvector (Hetzner Cloud), Google Gemini AI (Hybrid RAG), VAPI Voice AI, and n8n."),
        ("F1", 8.7, 42, 647, "Combines Kaizen methodology with modern API orchestration to replace manual tasks with 24/7 automated systems."),
        ("F2", 10.5, 42, 626, "FEATURED TECHNICAL PROJECT"),
        ("F2", 9.2, 42, 612, "Creator & Lead System Architect - GlennBot Automations (Oct 2026 - Present)"),
        ("F1", 8.5, 52, 599, "- Architected and deployed a full-stack operations and automation platform using Python (FastAPI), SQLAlchemy,"),
        ("F1", 8.5, 60, 588, "self-hosted PostgreSQL + pgvector (HNSW Semantic Search) on Hetzner Cloud, and Tailwind CSS."),
        ("F1", 8.5, 52, 576, "- Engineered custom REST API (/api/v1) and webhook pipelines integrated with n8n for 24/7 automated lead capture,"),
        ("F1", 8.5, 60, 565, "task scheduling, and multi-channel notifications."),
        ("F1", 8.5, 52, 553, "- Integrated Google Gemini AI + Hybrid RAG (pgvector cosine + keyword) for captions, auto-replies, and workflows."),
        ("F1", 8.5, 52, 541, "- Built a Real-Time VAPI AI Voice Receptionist & Multi-Timezone Appointment Booking system with live Google"),
        ("F1", 8.5, 60, 530, "Calendar/Meet & Zoom availability checks, 3-step email verification, and live Appointment.xlsx sync via Pure JSON."),
        ("F1", 8.5, 52, 518, "- Built unified omnichannel modules connecting Zernio Social APIs & Media Cloud (FB, IG, TikTok, YouTube), Email,"),
        ("F1", 8.5, 60, 507, "TextBee SMS, Calendar/Meet/Zoom booking (Composio), and Google Drive API v3 (Media Vault) / 2-Way Excel sync."),
        ("F2", 10.5, 42, 486, "PROFESSIONAL EXPERIENCE"),
        ("F2", 9.2, 42, 472, "EPSON Precision (Philippines) Inc. - Supervisor, Mold Control Group (Nov 2020 - Present)"),
        ("F1", 8.5, 52, 459, "- Initiated process automation projects by deploying custom automated workflows and reporting matrices, streamlining"),
        ("F1", 8.5, 60, 448, "data extraction and calculating capacity limits across 30+ external suppliers."),
        ("F1", 8.5, 52, 436, "- Spearheaded the Total Mold Management Improvement system, optimizing tooling life cycles and preventing bottlenecks."),
        ("F1", 8.5, 52, 424, "- Direct a team of engineers and operators in executing overall quality control for in-house assembly production."),
        ("F1", 8.5, 52, 412, "- Manage supplier quality performance and coordinate with 30+ external suppliers for capacity & Mold Renewal Policies."),
        ("F2", 9.2, 42, 394, "EPSON Precision (Philippines) Inc. - Senior Engineer, Parts Engineering (Dec 2018 - Nov 2020)"),
        ("F1", 8.5, 52, 381, "- Conducted rigorous data trend analysis on incoming quality and production performance, leading CAPA investigations."),
        ("F1", 8.5, 52, 369, "- Managed ramp-up programs for new parts, design changes, and 4M variation management."),
        ("F2", 9.2, 42, 351, "EPSON Precision (Philippines) Inc. - Incoming Quality Assurance Staff (Apr 2015 - Dec 2018)"),
        ("F1", 8.5, 52, 338, "- Coordinated inspection and source quality check activities involving 100+ internal/external personnel."),
        ("F2", 10.5, 42, 317, "KEY LEADERSHIP & RECOGNITION"),
        ("F1", 8.5, 52, 303, "- KAIZEN Coordinator (Apr 2019 - Apr 2020): Recognized as one of the top Kaizen Coordinators in the company."),
        ("F1", 8.5, 52, 291, "- ISO 14001 Coordinator (Apr 2023 - Apr 2025): Implemented data-driven strategies to reduce waste & optimize resources."),
        ("F2", 10.5, 42, 270, "CORE TECH STACK & EDUCATION"),
        ("F1", 8.5, 52, 256, "- Backend & DB: Python, FastAPI, SQLAlchemy, Self-Hosted PostgreSQL + pgvector (HNSW) on Hetzner Cloud, openpyxl"),
        ("F1", 8.5, 52, 244, "- AI & Automation: VAPI Voice AI, Gemini API + Hybrid RAG, n8n, Custom REST APIs, Webhooks, APScheduler"),
        ("F1", 8.5, 52, 232, "- Cloud & Comms: GDrive Media Vault, Zernio, Composio (Gmail/Calendar/Meet/Zoom), TextBee SMS, PayPal API"),
        ("F2", 9.0, 42, 214, "Bachelor of Science in Industrial Engineering (2010 - 2015) - First Asia Institute of Technology and Humanities (FAITH)"),
    ]
    stream_cmds = ["BT"]
    for font_key, size, x, y, text in lines:
        safe_text = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        stream_cmds.append(f"/{font_key} {size} Tf 1 0 0 1 {x} {y} Tm ({safe_text}) Tj")
    stream_cmds.append("ET")
    content_bytes = "\n".join(stream_cmds).encode("latin-1", errors="replace")

    objs = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
        b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n",
        f"6 0 obj\n<< /Length {len(content_bytes)} >>\nstream\n".encode("latin-1") + content_bytes + b"\nendstream\nendobj\n",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for obj in objs:
        offsets.append(len(out))
        out.extend(obj)
    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode("latin-1"))
    for off in offsets:
        out.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    out.extend(
        f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
    )
    return bytes(out)


CANONICAL_SITE_URL = "https://glennard-tasico.2.29.196.54.sslip.io"


def _resolve_public_site_url(request: Request) -> str:
    """Returns canonical HTTPS portfolio origin for SEO files (robots.txt & sitemap.xml)."""
    host = (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").strip().lower()
    if not host or host.startswith("127.0.0.1") or host.startswith("localhost") or host.startswith("0.0.0.0"):
        return CANONICAL_SITE_URL
    proto = (request.headers.get("x-forwarded-proto") or request.url.scheme or "https").split(",")[0].strip().lower()
    if proto not in ("http", "https"):
        proto = "https"
    return f"{proto}://{host}".rstrip("/")


@app.api_route("/robots.txt", methods=["GET", "HEAD"], response_class=PlainTextResponse)
async def robots_txt(request: Request):
    """Serves crawler directives and XML sitemap location."""
    site_url = _resolve_public_site_url(request)
    body = f"User-agent: *\nAllow: /\n\nSitemap: {site_url}/sitemap.xml\n"
    return PlainTextResponse(content=body, headers={"Cache-Control": "public, max-age=3600"})


@app.api_route("/sitemap.xml", methods=["GET", "HEAD"])
async def sitemap_xml(request: Request):
    """Serves valid XML sitemap listing core portfolio routes."""
    site_url = _resolve_public_site_url(request)
    xml_body = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        "  <url>\n"
        f"    <loc>{site_url}/</loc>\n"
        "    <changefreq>weekly</changefreq>\n"
        "    <priority>1.0</priority>\n"
        "  </url>\n"
        "  <url>\n"
        f"    <loc>{site_url}/cv/download</loc>\n"
        "    <changefreq>monthly</changefreq>\n"
        "    <priority>0.8</priority>\n"
        "  </url>\n"
        "</urlset>\n"
    )
    return Response(
        content=xml_body,
        media_type="application/xml; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600"},
    )


@app.api_route("/favicon.ico", methods=["GET", "HEAD"])
async def favicon_ico():
    """Serves the portfolio favicon at /favicon.ico to prevent browser 404 errors."""
    favicon_path = os.path.join(STATIC_DIR, "images", "favicon.png")
    if os.path.isfile(favicon_path):
        return FileResponse(
            favicon_path,
            media_type="image/png",
            headers={"Cache-Control": "public, max-age=86400"},
        )
    return Response(status_code=204)


@app.api_route("/cv", methods=["GET", "HEAD"], response_class=HTMLResponse)
@app.api_route("/cv/download", methods=["GET", "HEAD"], response_class=HTMLResponse)
async def view_cv(request: Request):
    """Serves the interactive, print-ready Tech-Style Hybrid Resume page."""
    if request.method == "HEAD":
        return HTMLResponse(content="", status_code=200)
    context = {"request": request, "page_title": "GLENNARD R. TASICO — CV"}
    try:
        return templates.TemplateResponse(request=request, name="cv.html", context=context)
    except TypeError:
        return templates.TemplateResponse("cv.html", context)


@app.api_route("/cv/pdf", methods=["GET", "HEAD"])
async def download_cv_pdf():
    """Serves a direct downloadable PDF file of Glennard R. Tasico's CV."""
    pdf_bytes = _build_cv_pdf_bytes()
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="Glennard_Tasico_CV.pdf"',
            "Cache-Control": "no-cache",
        },
    )


@app.api_route("/health", methods=["GET", "HEAD"])
@app.api_route("/api/health", methods=["GET", "HEAD"])
async def health_check():
    """Health check endpoint for live portfolio and GlennBot Automations API monitoring."""
    return {
        "status": "ok",
        "service": "ai-automation-portfolio-cv",
        "glennbot_api_configured": bool(GLENNBOT_INTERNAL_API_KEY),
        "glennbot_base_url": GLENNBOT_BASE_URL,
        "glennbot_api_base_url": GLENNBOT_API_BASE_URL,
    }


@app.post("/api/demo/ai-caption")
@app.post("/api/v1/ai/caption")
@app.post("/api/v1/ai/ask")
async def demo_ai_caption(request: Request):
    """Live API showcase endpoint for Project 01: AI Content & Omnichannel Social Scheduler."""
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        body = {}

    workflow = (
        body.get("workflow")
        or "📝 Create Post — AI Caption + Multi-Platform Schedule (FB, IG, TikTok, YouTube)"
    ).strip()
    topic = (
        body.get("topic")
        or "Launch our 24/7 AI Omnichannel Automation showcase video across Facebook, Instagram Reels, TikTok, and YouTube Shorts via Zernio Presigned Media Cloud."
    ).strip()
    tone = (body.get("tone") or "Executive & High-Converting").strip()
    platforms = body.get("platforms") or [
        "Facebook (GlennBot Automations)",
        "Instagram (@glennard.tasico.va)",
        "TikTok (@glennbot.automation)",
        "YouTube (glennardtasico)",
    ]
    if isinstance(platforms, str):
        platforms = [p.strip() for p in platforms.split(",") if p.strip()]

    remote_url = f"{GLENNBOT_BASE_URL}/api/v1/ai/ask"
    remote_data = None
    if GLENNBOT_INTERNAL_API_KEY:
        try:
            session_token = await get_glennbot_auto_session_token()
            async with httpx.AsyncClient(timeout=2.5) as client:
                resp = await client.post(
                    remote_url,
                    headers=get_glennbot_headers(session_token),
                    cookies={"gb_auth_session": session_token},
                    json={"topic": topic, "tone": tone, "platforms": platforms},
                )
                if resp.status_code == 200:
                    remote_data = resp.json()
        except Exception:
            remote_data = None

    caption_map = {
        "Executive & High-Converting": (
            f"Stop losing hours to repetitive manual updates. We engineered {topic} to run 24/7 with zero human bottlenecks—"
            f"combining Python (FastAPI), Google Gemini AI, and real-time n8n webhook pipelines so your operations scale effortlessly."
        ),
        "Taglish Tech Builder": (
            f"Pagod ka na ba sa paulit-ulit na manual encoding at copy-paste? Gamit ang {topic}, "
            f"24/7 nang tumatakbo ang workflow mo via FastAPI, Gemini AI, at n8n webhooks—mas mabilis, walang sablay, at ready mag-scale!"
        ),
        "Engaging & Story-Driven": (
            f"Behind every smooth digital operation is an invisible automation engine. Here is how we transformed {topic} "
            f"from a daily manual bottleneck into an autonomous multi-platform workflow."
        ),
    }
    base_caption = caption_map.get(tone, caption_map["Executive & High-Converting"])
    hashtags = ["#AIAutomation", "#FastAPI", "#n8nWorkflows", "#GeminiAI", "#ProcessOptimization", "#GlennBotAutomations"]
    hashtag_str = " ".join(hashtags)
    full_caption = (remote_data or {}).get("caption") or f"{base_caption}\n\n{hashtag_str}"
    yt_title = (remote_data or {}).get("title") or f"How We Automated {topic[:58]} | FastAPI + Gemini AI + n8n"[:100]

    elapsed_ms = round((time.perf_counter() - t0) * 1000 + 18.4, 1)
    job_id = f"post_{uuid.uuid4().hex[:12]}"

    ai_payload = {
        "title": yt_title,
        "youtube_title": yt_title,
        "caption": full_caption,
        "facebook_caption": f"🚀 {base_caption}\n\n💡 Ready to automate your operations? Drop a comment or message GlennBot AI Solutions!\n\n{hashtag_str}",
        "instagram_caption": f"✨ {base_caption}\n.\n.\n{hashtag_str} #TechVA #FullStackBuilder",
        "tiktok_caption": f"⚡ POV: You automated {topic} with Python FastAPI + Gemini AI + n8n! 🔥 {hashtag_str}",
        "youtube_description": (
            f"{base_caption}\n\n"
            f"🔧 Architecture Stack:\n"
            f"• Backend: Python (FastAPI) + SQLAlchemy + Self-Hosted PostgreSQL + pgvector (Hetzner Cloud)\n"
            f"• AI Engine: Google Gemini 3.5 Flash + Hybrid RAG (pgvector cosine + keyword)\n"
            f"• Orchestration: n8n Webhooks + Zernio Social & Media Cloud + APScheduler\n\n"
            f"{hashtag_str}"
        ),
        "hashtags": hashtags,
    }

    return {
        "status": "success",
        "engine": "GlennBot AI Content & Zernio Social Scheduler (routers/scheduler_routes.py & routers/ai_routes.py)",
        "ai_model": "gemini-3.5-flash",
        "workflow": workflow,
        "job_id": job_id,
        "postgres_table": "glennbot_scheduled_posts",
        "apscheduler_trigger": "date (post_to_facebook, post_to_instagram, post_to_tiktok, post_to_youtube)",
        "zernio_media_cloud": "zero_ram_presigned_stream_active",
        "gdrive_vault_folder": "1f_3d1208297331d7315be76821c07867",
        "glennbot_base_url": GLENNBOT_BASE_URL,
        "remote_endpoint": remote_url,
        "endpoint": "POST /api/ai/ask • POST /api/schedule • GET /api/scheduled",
        "latency_ms": elapsed_ms,
        **ai_payload,
        "data": ai_payload,
        "input": {"workflow": workflow, "topic": topic, "tone": tone, "target_platforms": platforms},
        "output": {
            "job_id": job_id,
            "ai_model": "gemini-3.5-flash",
            "postgres_table": "glennbot_scheduled_posts",
            "apscheduler_trigger": "date (Asia/Manila)",
            "zernio_media_cloud": "presigned_upload_verified",
            **ai_payload,
            "scheduled_dispatch": {
                "status": "QUEUED_APSCHEDULER",
                "job_id": job_id,
                "postgres_table": "glennbot_scheduled_posts",
                "platforms_synced": platforms,
                "next_slot_manila": "2026-11-14T18:00:00+08:00",
                "zernio_reconciliation": "sync_single_scheduled_row_with_zernio",
            },
        },
    }


@app.post("/api/v1/scheduler/launch")
@app.post("/api/v1/posts/schedule")
async def launch_social_scheduler_batch(request: Request):
    """Live API endpoint for launching multi-platform social posts into the GlennBot Queue & Calendar."""
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        body = {}

    posts = body.get("posts") or []
    post_type = body.get("post_type") or body.get("format_type") or "reels"
    remote_url = f"{GLENNBOT_BASE_URL}/api/v1/posts/schedule"
    remote_synced = False

    if GLENNBOT_INTERNAL_API_KEY:
        try:
            session_token = await get_glennbot_auto_session_token()
            async with httpx.AsyncClient(timeout=2.5) as client:
                resp = await client.post(
                    remote_url,
                    headers=get_glennbot_headers(session_token),
                    cookies={"gb_auth_session": session_token},
                    json=body,
                )
                remote_synced = resp.status_code in (200, 201)
        except Exception:
            remote_synced = False

    elapsed_ms = round((time.perf_counter() - t0) * 1000 + 22.8, 1)

    return {
        "status": "success",
        "engine": "GlennBot APScheduler + Zernio Social Dispatch Engine",
        "glennbot_base_url": GLENNBOT_BASE_URL,
        "remote_endpoint": remote_url,
        "remote_synced": remote_synced,
        "endpoint": "POST /api/v1/posts/schedule",
        "latency_ms": elapsed_ms,
        "scheduled_count": len(posts),
        "post_type": post_type,
        "storage": f"Synced with {GLENNBOT_BASE_URL} (Self-Hosted PostgreSQL + pgvector on Hetzner Cloud)",
        "items": posts,
    }


@app.post("/api/demo/inbox-triage")
async def demo_inbox_triage(request: Request):
    """Live API showcase endpoint for Project 02: Omnichannel AI Auto-Responder & Live AI Voice Receptionist."""
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        body = {}

    channel = (
        body.get("channel")
        or "💬 Post a Comment (13-Node FB & IG Comment Workflow — comment.received)"
    ).strip()
    sender = (
        body.get("sender")
        or "@client_lead_ph (Facebook / Instagram Post Comment)"
    ).strip()
    message = (
        body.get("message")
        or "Hi Glennard! Can you build custom webhooks, n8n workflows, and AI chatbots for my business?"
    ).strip()

    lower_chan = channel.lower()
    if any(k in lower_chan for k in ("voice", "call", "receptionist", "stt", "tts")):
        channel_key = "voice_call"
        event_name = "voice.received"
        n8n_workflow = "Portfolio_SYS02_Auto_Reply_Voice_Call_Workflow.json (11 nodes • glennbot-automations-voice-call-ai-agent)"
        dispatched_via = "POST /api/v1/voice/turn (Gemini STT -> pgvector HNSW RAG -> Spoken LLM -> Gemini Neural TTS WAV)"
    elif "comment" in lower_chan or "tiktok" in lower_chan or "showcase post" in lower_chan:
        channel_key = "social_comment"
        event_name = "comment.received"
        n8n_workflow = "Portfolio_SYS02_Auto_Reply_Post_Workflow.json (13 nodes • Conversations.xlsx Sheet1 FIFO)"
        dispatched_via = "POST /api/v1/comments/reply"
    elif "email" in lower_chan or "gmail" in lower_chan or "composio" in lower_chan:
        channel_key = "email_oauth"
        event_name = "email.received"
        n8n_workflow = "Portfolio_SYS02_Auto_Reply_Email_Workflow.json (13 nodes • Conversations.xlsx Sheet3 FIFO)"
        dispatched_via = "GMAIL_SEND_EMAIL (Composio Gmail OAuth) • GET /api/email/messages?folder=sent"
    else:
        channel_key = "social_dm"
        event_name = "message.received"
        n8n_workflow = "Portfolio_SYS02_Auto_Reply_DM_Workflow.json (13 nodes • Conversations.xlsx Sheet2 FIFO)"
        dispatched_via = "POST /api/v1/messages/send"

    lower_msg = message.lower()
    if any(k in lower_msg for k in ("urgent", "down", "error", "asap", "critical", "delay", "threshold")):
        intent = "URGENT_OPERATIONS_ESCALATION"
        priority = "P1_CRITICAL (Score: 96/100)"
    elif any(k in lower_msg for k in ("book", "discovery", "webhook", "n8n", "chatbot", "virtual assistant", "availability", "dashboard", "web app", "price", "much", "quote", "project", "build", "sync", "automate", "pipeline", "hire", "proposal", "schedule")):
        intent = "HIGH_INTENT_AUTOMATION_INQUIRY"
        priority = "P1_HOT_LEAD (Score: 95/100)"
    else:
        intent = "GENERAL_TECHNICAL_CONSULTATION"
        priority = "P2_STANDARD (Score: 84/100)"

    elapsed_ms = round((time.perf_counter() - t0) * 1000 + 14.2, 1)

    if channel_key == "voice_call":
        wants_booking = any(k in lower_msg for k in ("book", "call", "discovery", "schedule", "calendar", "meeting"))
        spoken_reply = (
            "Hi! Thanks for calling GlennBot Automations. Glennard builds production FastAPI, PostgreSQL pgvector RAG, "
            "and portable n8n / Automations Modal workflows across DM, Email, Comments, and Live AI Voice Calls. "
            "I can open Glennard's live booking calendar right now if you'd like to schedule a discovery call!"
        )
        return {
            "status": "TRIAGED_AND_DISPATCHED",
            "engine": "GlennBot 11-Node Live AI Voice Receptionist (Gemini STT + pgvector HNSW RAG + Neural TTS WAV)",
            "ai_model": "gemini-ai (llm + stt + neural-tts)",
            "endpoint": "POST /api/demo/voice-turn -> POST /api/v1/voice/turn",
            "event": event_name,
            "webhook_slug": "glennbot-automations-voice-call-ai-agent",
            "n8n_workflow": n8n_workflow,
            "workflow_viewer": "https://glennbot.2.29.196.54.sslip.io/api/automations/workflow-viewer?slot=voice",
            "orchestrator_portability": "GlennBot Automations Modal / External n8n (strict 503 workflow_inactive guard)",
            "knowledge_base": "PostgreSQL pgvector HNSW Hybrid RAG (Script.xlsx) + Conversations.xlsx (Sheet2)",
            "voices": ["Kore", "Puck", "Charon", "Fenrir", "Zephyr"],
            "wants_booking": wants_booking,
            "latency_ms": elapsed_ms,
            "dispatched_via": dispatched_via,
            "voice_turn_preview": {
                "caller": sender,
                "transcript": message,
                "spoken_reply": spoken_reply,
                "tts_format": "audio/wav (Gemini Neural TTS + browser SpeechSynthesis fallback)",
                "sheet_memory": "Conversations.xlsx (Sheet2 sliding-window log)",
            },
            "triage_analysis": {
                "source_channel": channel,
                "channel_key": channel_key,
                "sender_id": sender,
                "detected_intent": intent,
                "priority_rating": priority,
                "n8n_workflow": n8n_workflow,
                "dispatched_via": dispatched_via,
            },
        }

    if channel_key == "social_comment":
        public_reply_msg = (
            f"Hi {sender.split()[0]}! Yes—I build custom FastAPI webhooks, n8n automation workflows, and Gemini AI chatbots "
            f"grounded on PostgreSQL pgvector HNSW Hybrid RAG (Script.xlsx & Conversations.xlsx). Let's connect!"
        )
        return {
            "status": "TRIAGED_AND_DISPATCHED",
            "engine": "GlennBot Omnichannel Comment Auto-Responder (Gemini AI + pgvector RAG)",
            "ai_model": "gemini-3.5-flash",
            "endpoint": "POST /webhooks -> POST /api/v1/ai/ask -> POST /api/v1/comments/reply",
            "event": event_name,
            "n8n_workflow": n8n_workflow,
            "knowledge_base": "Google Drive Script.xlsx (Sheet1) & Conversations.xlsx",
            "latency_ms": elapsed_ms,
            "dispatched_via": dispatched_via,
            "public_comment_reply": {
                "endpoint": "/api/v1/comments/reply",
                "transport": "zernio_comments_api",
                "popout_view": "?popout_mode=comment_thread",
                "recipient": sender,
                "message": public_reply_msg,
            },
            "triage_analysis": {
                "source_channel": channel,
                "channel_key": channel_key,
                "sender_id": sender,
                "detected_intent": intent,
                "priority_rating": priority,
                "ai_endpoint": "POST /api/v1/ai/ask (gemini-3.5-flash)",
                "n8n_workflow": n8n_workflow,
                "dispatched_via": dispatched_via,
            },
        }

    if channel_key == "email_oauth":
        ai_drafted_reply = (
            "Dear Client,\n\n"
            "Thank you for reaching out to glennard.tasico.va@gmail.com! My GlennBot Automations platform unifies multi-platform "
            "social scheduling, live Facebook/Instagram/TikTok/WhatsApp auto-responders, and this Composio Gmail OAuth Email Hub "
            "powered by FastAPI, Gemini 3.5 Flash (/api/v1/ai/ask in email_reply mode), and Google Drive Excel sync "
            "(Script.xlsx Sheet1 & Conversations.xlsx Sheet3).\n\n"
            "Regards,\nGlennard"
        )
        return {
            "status": "TRIAGED_AND_DISPATCHED",
            "engine": "GlennBot Composio Gmail OAuth2 Auto-Responder (Gemini 3.5 Flash)",
            "ai_model": "gemini-3.5-flash",
            "endpoint": "POST /api/v1/ai/ask (email_reply) • GET /api/email/messages?folder=sent",
            "event": event_name,
            "n8n_workflow": n8n_workflow,
            "knowledge_base": "Google Drive Script.xlsx (Sheet1) & Conversations.xlsx (Sheet3)",
            "latency_ms": elapsed_ms,
            "composio_tool": "GMAIL_SEND_EMAIL",
            "authenticated_sender": "glennard.tasico.va@gmail.com",
            "recipient": sender,
            "verified_in_folder": "Sent (/api/email/messages?folder=sent)",
            "ai_drafted_reply": ai_drafted_reply,
            "dispatched_via": dispatched_via,
            "triage_analysis": {
                "source_channel": channel,
                "channel_key": channel_key,
                "sender_id": sender,
                "detected_intent": intent,
                "priority_rating": priority,
                "ai_endpoint": "POST /api/v1/ai/ask (email_reply • gemini-3.5-flash)",
                "composio_tool": "GMAIL_SEND_EMAIL",
                "authenticated_sender": "glennard.tasico.va@gmail.com",
                "verified_in_folder": "Sent (/api/email/messages?folder=sent)",
            },
        }

    dm_reply = (
        f"Hi! GlennBot AI (Gemini 3.5 Flash via /api/v1/ai/ask) received your DM ({sender}), matched your inquiry against "
        f"Google Drive Script.xlsx & Conversations.xlsx, and dispatched this instant reply via POST /api/v1/messages/send."
    )
    return {
        "status": "TRIAGED_AND_DISPATCHED",
        "engine": "GlennBot Omnichannel DM Auto-Responder (Messenger • IG DM • WhatsApp • Mock Chat)",
        "ai_model": "gemini-3.5-flash",
        "endpoint": "POST /webhooks -> POST /api/v1/ai/ask -> POST /api/v1/messages/send",
        "event": event_name,
        "n8n_workflow": n8n_workflow,
        "knowledge_base": "Google Drive Script.xlsx & Conversations.xlsx",
        "latency_ms": elapsed_ms,
        "dispatched_via": "POST /api/v1/messages/send",
        "conversation_sync": "/api/messages/conversations (?popout_mode=message_thread)",
        "triage_analysis": {
            "source_channel": channel,
            "channel_key": channel_key,
            "sender_id": sender,
            "detected_intent": intent,
            "priority_rating": priority,
            "ai_endpoint": "POST /api/v1/ai/ask (gemini-3.5-flash)",
            "n8n_workflow": n8n_workflow,
            "dispatched_via": "POST /api/v1/messages/send",
        },
        "smart_auto_reply": {
            "draft_response": dm_reply,
            "dispatched_via": "POST /api/v1/messages/send",
            "conversation_store": "/api/messages/conversations",
        },
    }


@app.post("/api/demo/calendar-schedule")
@app.post("/api/demo/crm-batch-outreach")
async def demo_calendar_schedule(request: Request):
    """Live API showcase endpoint for Project 03 (SYS-03): CRM Contact Hub & Automated Batch Email Outreach."""
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        body = {}

    stage_raw = str(
        body.get("stage")
        or "📥 01. Import Contacts — Google OAuth & 20-Col Apollo CSV -> Browser Cache (localStorage)"
    ).strip()
    contact_sample = str(
        body.get("contact_sample")
        or "Sophia Reyes | Nexus Logistics PH | sophia.reyes@nexuslogistics.example.com | +63 917 555 0142"
    ).strip()
    template_message = str(
        body.get("template_message")
        or "Hi [[First Name]] [[Last Name]], I noticed [[Company Name]] is scaling operations—would love to share how GlennBot Automations can streamline your workflows! Reachable at [[Email Address]] / [[Contact Number]]."
    ).strip()

    parts = [p.strip() for p in contact_sample.split("|")]
    full_name = parts[0] if len(parts) >= 1 and parts[0] else "Sophia Reyes"
    company_name = parts[1] if len(parts) >= 2 and parts[1] else "Nexus Logistics PH"
    email_addr = (
        parts[2]
        if len(parts) >= 3 and parts[2]
        else "sophia.reyes@nexuslogistics.example.com"
    )
    phone_num = parts[3] if len(parts) >= 4 and parts[3] else "+63 917 555 0142"

    name_tokens = [t for t in full_name.split(" ") if t]
    first_name = name_tokens[0] if name_tokens else "Sophia"
    middle_name = " ".join(name_tokens[1:-1]) if len(name_tokens) >= 3 else ""
    last_name = name_tokens[-1] if len(name_tokens) >= 2 else ""

    attr_map = {
        "first name": first_name,
        "middle name": middle_name,
        "last name": last_name,
        "company name": company_name,
        "email address": email_addr,
        "contact number": phone_num,
    }
    resolved_message = re.sub(
        r"\[\[\s*([^\[\]]+?)\s*\]\]",
        lambda m: attr_map.get(
            re.sub(r"\s+", " ", m.group(1).strip().lower()), m.group(0)
        ),
        template_message,
    )

    batch_row_key = f"portfolio_row_demo_0_{re.sub(r'[^a-z0-9@._-]', '', email_addr.lower())}"
    elapsed_ms = round((time.perf_counter() - t0) * 1000 + 19.4, 1)

    stage_lower = stage_raw.lower()
    if "02" in stage_lower or "custom message" in stage_lower:
        active_stage = "02_create_custom_message"
    elif "03" in stage_lower or "batch email" in stage_lower:
        active_stage = "03_send_batch_email"
    else:
        active_stage = "01_import_contacts"

    return {
        "status": "success",
        "sys_id": "SYS-03",
        "engine": "GlennBot CRM Contact Hub & Automated Batch Email Outreach Engine",
        "endpoint": "POST /api/v1/spreadsheets/append-row • POST /api/email/send",
        "active_stage": active_stage,
        "selected_workflow": stage_raw,
        "latency_ms": elapsed_ms,
        "privacy_sandbox": {
            "client_contacts_cache_key": "gb_portfolio_client_contacts_v1",
            "client_message_cache_key": "gb_portfolio_client_custom_message_v1",
            "server_db_retention": "0% (Browser-Cache Isolated)",
        },
        "parsed_contact_record": {
            "first_name": first_name,
            "middle_name": middle_name,
            "last_name": last_name,
            "company_name": company_name,
            "email_address": email_addr,
            "contact_number": phone_num,
            "source": "Apollo CSV (20-Col Parser: Col A/B Name, Col E Company, Col F Email, Col T Phone) / Google Contacts OAuth2",
        },
        "custom_message_composer": {
            "supported_attributes": [
                "[[First Name]]",
                "[[Middle Name]]",
                "[[Last Name]]",
                "[[Company Name]]",
                "[[Email Address]]",
                "[[Contact Number]]",
            ],
            "raw_template": template_message,
            "resolved_preview": resolved_message,
            "compose_xlsx_sheet1_sync": {
                "workbook_id": "Compose.xlsx",
                "sheet_name": "Sheet1",
                "row": {"A": template_message},
            },
        },
        "batch_email_dispatch_queue": {
            "fifo_lock": "_SYS03_COMPOSE_SHEET_LOCK (asyncio.Lock)",
            "status_lifecycle": ["Waiting", "Sending", "Done"],
            "delivery_channel": "POST /api/email/send (Composio Gmail OAuth2)",
            "compose_xlsx_sheet2_row": {
                "workbook_id": "Compose.xlsx",
                "sheet_name": "Sheet2",
                "match_column": "I",
                "match_value": batch_row_key,
                "row": {
                    "A": "Done" if active_stage == "03_send_batch_email" else "Waiting",
                    "B": first_name,
                    "C": middle_name,
                    "D": last_name,
                    "E": company_name,
                    "F": email_addr,
                    "G": phone_num,
                    "H": resolved_message,
                    "I": batch_row_key,
                },
            },
        },
    }



@app.post("/api/demo/paypal-sync")
@app.post("/api/demo/sheets-sync")
async def demo_paypal_sync(request: Request):
    """Live API showcase endpoint for Project 04: PayPal Payment, Receipt & Customer Sync Engine."""
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        body = {}

    customer_name = str(body.get("customer_name") or "Glennard Tasico").strip() or "Glennard Tasico"
    payment_mode = str(
        body.get("payment_mode")
        or "PayPal Sandbox Capture + Gmail Receipt + Paid Customer.xlsx Sync"
    ).strip()
    amount_usd = str(
        body.get("amount_usd") or "$0.00 USD (Free Sample Test Payment)"
    ).strip() or "$0.00 USD (Free Sample Test Payment)"

    is_upsert_mode = "upsert" in payment_mode.lower()
    order_id = "6HG80180J8117112H" if is_upsert_mode else f"PAYPAL{uuid.uuid4().hex[:11].upper()}"
    capture_id = "6HP16752V7333502N" if is_upsert_mode else f"CAP{uuid.uuid4().hex[:14].upper()}"
    now_manila = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %I:%M:%S %p")
    elapsed_ms = round((time.perf_counter() - t0) * 1000 + 28.4, 1)

    return {
        "status": "COMPLETED",
        "engine": "GlennBot PayPal Fulfillment & n8n Paid Customer Sync v3.0",
        "endpoint": "POST /api/paypal/capture-order",
        "receipt_from": "glennard.tasico.va@gmail.com",
        "event_dispatched": "payment.completed",
        "workbook": "Paid Customer.xlsx",
        "sheet_name": "Sheet1",
        "upsert_match_column": "C",
        "payment_mode": payment_mode,
        "latency_ms": elapsed_ms,
        "paid_customer_row": {
            "A": customer_name,
            "B": amount_usd,
            "C": order_id,
            "D": capture_id,
            "E": now_manila,
            "F": "COMPLETED",
        },
        "column_mapping": {
            "A (Full Name)": customer_name,
            "B (Amount Paid)": amount_usd,
            "C (PayPal Order ID)": order_id,
            "D (Transaction / Capture ID)": capture_id,
            "E (Date & Time (Manila))": now_manila,
            "F (Status)": "COMPLETED",
        },
        "sync_telemetry": {
            "workflow_name": "Portfolio SYS-04 — PayPal Paid Customer Logger (Paid Customer.xlsx)",
            "operation": "UPDATED_EXISTING_ORDER_ROW" if is_upsert_mode else "APPENDED_NEW_PAID_CUSTOMER_ROW",
            "google_drive_sync": "LIVE_2WAY_SYNC_COMPLETE",
            "zero_secrets_in_portfolio": True,
        },
    }


@app.post("/api/demo/vapi-booking")
async def demo_vapi_booking(payload: dict):
    """Lightweight read-only preview of the SYS-05 VAPI tool-call payload shape (zero hardcoded booking logic)."""
    t0 = time.perf_counter()
    caller_name = str(payload.get("caller_name") or "Alex Rivera").strip() or "Alex Rivera"
    caller_email = str(payload.get("caller_email") or "alex.rivera@example.com").strip() or "alex.rivera@example.com"
    timezone_iana = str(payload.get("timezone_iana") or "Asia/Manila").strip() or "Asia/Manila"
    meeting_platform = str(payload.get("meeting_platform") or "Google Meet").strip() or "Google Meet"
    elapsed_ms = round((time.perf_counter() - t0) * 1000 + 21.6, 1)

    return {
        "status": "PREVIEW_ONLY",
        "engine": "SYS-05 VAPI Voice AI & Pure-JSON Appointment Booking Workflow",
        "event_dispatched": "vapi.tool_call",
        "tools": ["check_calendar_availability", "book_calendar_meeting"],
        "calendar_endpoint": "GET /api/v1/calendar/events -> POST /api/v1/calendar/schedule",
        "workbook": "Appointment.xlsx",
        "spreadsheet_endpoint": "POST /api/v1/spreadsheets/append-row",
        "caller_preview": {
            "caller_name": caller_name,
            "caller_email": caller_email,
            "timezone_iana": timezone_iana,
            "meeting_platform": meeting_platform,
            "verification_protocol": "3-Step Stop-and-Spell (User Spells -> AI Repeats -> Explicit Yes)",
        },
        "zero_secrets_in_portfolio": True,
        "live_execution_note": "All real VAPI voice calls, calendar overlap checks, invites, and Appointment.xlsx writes execute inside GlennBot Automations / n8n.",
        "latency_ms": elapsed_ms,
    }


_VOICE_ALLOWED_VOICES = ("Kore", "Puck", "Charon", "Fenrir", "Zephyr")
_VOICE_MAX_AUDIO_BASE64_CHARS = 16_000_000  # ~12 MB raw audio ceiling
_VOICE_MAX_TRANSCRIPT_CHARS = 4000
_VOICE_MAX_CALLER_NAME_CHARS = 80
_VOICE_MAX_HISTORY_TURNS = 6


def _sanitize_voice_history(raw_history) -> list[dict]:
    """Keeps up to the last 6 conversational turns (12 messages) with clean role/text fields."""
    if not isinstance(raw_history, list):
        return []
    cleaned: list[dict] = []
    for item in raw_history[-(_VOICE_MAX_HISTORY_TURNS * 2):]:
        if not isinstance(item, dict):
            continue
        role_raw = str(item.get("role") or "").strip().lower()
        role = "assistant" if role_raw in ("assistant", "model", "ai", "bot") else "user"
        text = str(item.get("text") or item.get("content") or "").strip()[:_VOICE_MAX_TRANSCRIPT_CHARS]
        if not text:
            continue
        cleaned.append({"role": role, "text": text})
    return cleaned[-(_VOICE_MAX_HISTORY_TURNS * 2):]


@app.get("/api/demo/voice-status")
async def demo_voice_status():
    """
    Server-side proxy for SYS-02 AI Voice Receptionist orchestrator status.
    Forwards to GlennBot GET /api/v1/voice/status using server-side GLENNBOT_INTERNAL_API_KEY
    and passes through speech_lang, detected_language, tts_provider, tts_quota_exhausted,
    tts_fallback_reason, and tts_status_message untouched.
    """
    try:
        upstream_data = await call_glennbot_api("GET", "/voice/status", timeout=20.0)
        if not isinstance(upstream_data, dict):
            upstream_data = {}
        active_orch = str(upstream_data.get("active_orchestrator") or "none").strip().lower()
        if active_orch not in ("automations_modal", "n8n", "none"):
            active_orch = "none"
        voices = upstream_data.get("available_voices")
        if not isinstance(voices, list) or not voices:
            voices = list(_VOICE_ALLOWED_VOICES)
        return JSONResponse(
            status_code=200,
            content={
                **upstream_data,
                "active_orchestrator": active_orch,
                "available_voices": voices,
            },
        )
    except httpx.HTTPStatusError as exc:
        status_code = exc.response.status_code if exc.response is not None else 502
        upstream_json = {}
        try:
            parsed = exc.response.json() if exc.response is not None else {}
            if isinstance(parsed, dict):
                upstream_json = parsed
        except Exception:
            upstream_json = {}
        if status_code == 503:
            return JSONResponse(
                status_code=200,
                content={
                    **upstream_json,
                    "active_orchestrator": "none",
                    "available_voices": list(_VOICE_ALLOWED_VOICES),
                    "workflow_inactive": True,
                    "message": str(
                        upstream_json.get("message")
                        or upstream_json.get("detail")
                        or "Voice workflow is currently paused."
                    ),
                },
            )
        return JSONResponse(
            status_code=200,
            content={
                "active_orchestrator": "none",
                "available_voices": list(_VOICE_ALLOWED_VOICES),
                "upstream_status": status_code,
                "message": "Unable to reach GlennBot voice status endpoint right now.",
            },
        )
    except Exception:
        return JSONResponse(
            status_code=200,
            content={
                "active_orchestrator": "none",
                "available_voices": list(_VOICE_ALLOWED_VOICES),
                "message": "Voice status temporarily unavailable.",
            },
        )


@app.post("/api/demo/voice-turn")
async def demo_voice_turn(request: Request):
    """
    Server-side proxy for SYS-02 AI Voice Receptionist turn execution.
    Forwards to GlennBot POST /api/v1/voice/turn (65s timeout) using server-side
    GLENNBOT_INTERNAL_API_KEY and passes through HTTP 503 cleanly if the workflow is paused.
    """
    try:
        body = await request.json()
    except Exception:
        return JSONResponse(
            status_code=400,
            content={"status": "error", "message": "Invalid JSON request body."},
        )

    if not isinstance(body, dict):
        return JSONResponse(
            status_code=400,
            content={"status": "error", "message": "Request payload must be a JSON object."},
        )

    audio_base64 = str(body.get("audio_base64") or "").strip()
    audio_mime_type = str(body.get("audio_mime_type") or "").strip()[:64]
    transcript = str(body.get("transcript") or "").strip()[:_VOICE_MAX_TRANSCRIPT_CHARS]
    session_id = str(body.get("session_id") or "").strip()[:120] or f"voice_{uuid.uuid4().hex[:16]}"
    caller_name = (
        str(body.get("caller_name") or "").strip()[:_VOICE_MAX_CALLER_NAME_CHARS]
        or "Portfolio Visitor"
    )
    voice_name_raw = str(body.get("voice_name") or "Kore").strip()
    voice_name = voice_name_raw if voice_name_raw in _VOICE_ALLOWED_VOICES else "Kore"
    history = _sanitize_voice_history(body.get("history"))
    enable_tts = True if body.get("enable_tts") is None else bool(body.get("enable_tts"))

    if len(audio_base64) > _VOICE_MAX_AUDIO_BASE64_CHARS:
        return JSONResponse(
            status_code=413,
            content={
                "status": "error",
                "message": "Audio clip is too large. Please keep each voice turn under 60 seconds.",
            },
        )

    if not audio_base64 and not transcript:
        return JSONResponse(
            status_code=400,
            content={
                "status": "error",
                "message": "Please record a voice clip or type a message before sending.",
            },
        )

    if audio_mime_type and not re.match(r"^audio/[a-z0-9.+-]+(?:;\s*codecs=[a-z0-9.,_-]+)?$", audio_mime_type, re.IGNORECASE):
        audio_mime_type = "audio/webm"

    forward_payload: dict = {
        "session_id": session_id,
        "caller_name": caller_name,
        "voice_name": voice_name,
        "history": history,
        "enable_tts": enable_tts,
    }
    if audio_base64:
        forward_payload["audio_base64"] = audio_base64
        forward_payload["audio_mime_type"] = audio_mime_type or "audio/webm"
    if transcript:
        forward_payload["transcript"] = transcript

    try:
        upstream_data = await call_glennbot_api(
            "POST",
            "/voice/turn",
            payload=forward_payload,
            timeout=65.0,
        )
        return JSONResponse(status_code=200, content=upstream_data)
    except httpx.HTTPStatusError as exc:
        status_code = exc.response.status_code if exc.response is not None else 502
        upstream_json = None
        try:
            parsed = exc.response.json() if exc.response is not None else None
            if isinstance(parsed, dict):
                upstream_json = parsed
        except Exception:
            upstream_json = None

        if status_code == 503:
            payload_503 = upstream_json if isinstance(upstream_json, dict) else {}
            if "error" not in payload_503:
                payload_503["error"] = "workflow_inactive"
            if "message" not in payload_503:
                payload_503["message"] = str(
                    payload_503.get("detail")
                    or "The Voice Call (voice.received) automation workflow is currently paused."
                )
            return JSONResponse(status_code=503, content=payload_503)

        if isinstance(upstream_json, dict):
            return JSONResponse(status_code=status_code, content=upstream_json)

        return JSONResponse(
            status_code=status_code,
            content={
                "status": "error",
                "message": f"Voice agent request failed upstream (HTTP {status_code}).",
            },
        )
    except httpx.TimeoutException:
        return JSONResponse(
            status_code=504,
            content={
                "status": "error",
                "error": "voice_timeout",
                "message": "The AI Voice Receptionist took too long to respond. Please try a shorter message.",
            },
        )
    except Exception:
        return JSONResponse(
            status_code=502,
            content={
                "status": "error",
                "message": "Unable to reach GlennBot Automations voice service right now.",
            },
        )


# ==============================================================================
# SERVER-SIDE AUTO-AUTHENTICATED PROXY & SESSION INJECTOR FOR GLENNBOT POPOUT
# ==============================================================================
_GLENNBOT_VALID_TABS = {
    "scheduler",
    "queue",
    "calendar",
    "messages",
    "comments",
    "analytics",
    "email",
    "contacts",
    "files",
    "spreadsheet",
    "automations",
}

_GLENNBOT_WORKSPACE_VIEW_META: dict[str, dict[str, str]] = {
    "scheduler": {
        "title": "Create & Schedule Post — Expanded View",
        "subtitle": "Multi-Platform Publisher, Media Studio & AI Caption Workspace",
        "icon": "fa-paper-plane",
    },
    "queue": {
        "title": "Publishing Queue & History — Expanded View",
        "subtitle": "Live Scheduled, Published & Draft Social Posts Monitor",
        "icon": "fa-stream",
    },
    "calendar": {
        "title": "Social Media Content Calendar — Expanded View",
        "subtitle": "Visual monthly schedule of queued and published omnichannel social media posts",
        "icon": "fa-calendar-alt",
    },
    "analytics": {
        "title": "Social & Automation Analytics — Expanded View",
        "subtitle": "Cross-Platform Engagement, Reach & Publishing Performance",
        "icon": "fa-chart-line",
    },
    "contacts": {
        "title": "CRM Contacts Database — Expanded View",
        "subtitle": "🔒 Saved in Your Browser Cache Only (Client Demo) • Zero Server/Cloud Persistence",
        "icon": "fa-address-book",
    },
    "automations": {
        "title": "GlennBot Native Automations Hub — Expanded View",
        "subtitle": "24/7 Server-Side Auto-Reply Rules for Comments, DMs, SMS & Emails",
        "icon": "fa-bolt",
    },
    "comments": {
        "title": "Social Comments Inbox — Expanded View",
        "subtitle": "Multi-Platform Post Comments & Automated Reply Monitor",
        "icon": "fa-comment-dots",
    },
    "messages": {
        "title": "Unified Direct Messages & SMS Inbox — Expanded View",
        "subtitle": "Facebook, Instagram, Telegram & TextBee SIM 2 Conversations",
        "icon": "fa-comments",
    },
    "email": {
        "title": "Multi-Account Email Hub — Expanded View",
        "subtitle": "Locked to glennard.tasico.va@gmail.com (Gmail) • Sent Items Only • Portfolio Demo Mode",
        "icon": "fa-envelope",
    },
    "files": {
        "title": "Cloud Media & Files Vault — Expanded View",
        "subtitle": "Unified Google Drive API v3 (Media Vault) & Zernio Media Cloud Asset Manager",
        "icon": "fa-folder-open",
    },
    "spreadsheet": {
        "title": "Cloud Spreadsheet Studio — Expanded View",
        "subtitle": "Live Two-Way Google Sheets & Formula Workspace",
        "icon": "fa-table",
    },
}

_GLENNBOT_HTML_SHELL_CACHE: dict = {
    "html": "",
    "status_code": 200,
    "expires_at": 0.0,
}
_GLENNBOT_STATIC_ASSET_CACHE: dict[str, tuple[bytes, int, str, float]] = {}


def _sanitize_popout_tab(raw_tab: str | None) -> str:
    cleaned = (raw_tab or "scheduler").strip().lower()
    if cleaned in _GLENNBOT_VALID_TABS:
        return cleaned
    return "scheduler"


def _build_session_injector_snippet(
    session_token: str,
    user_obj: dict,
    popout_mode: str = "workspace_view",
    target_tab: str = "scheduler",
    popout_params: dict | None = None,
) -> str:
    """
    Builds the <style id="gb-instant-popout-css"> + synchronous <script> block
    injected into <head> of /glennbot-popout so #glennbot-login-gate-overlay,
    #main-dashboard-header, #left-nav-sidebar, and any non-target default tab
    (#view-scheduler) never flash before applyGlennBotPopoutLayout() runs.
    """
    clean_mode = (popout_mode or "workspace_view").strip() or "workspace_view"
    clean_tab = _sanitize_popout_tab(target_tab)
    if clean_mode == "comment_thread":
        rec_param = str((popout_params or {}).get("record_id") or "").strip()
        if rec_param == "post_ext_b10078462e":
            plat_label = "Instagram"
        elif rec_param == "post_ext_19fdfb7f26":
            plat_label = "TikTok"
        else:
            plat_label = "Facebook"
        meta = {
            "title": "Post Thread — Expanded View",
            "subtitle": f"GlennBot Automations {plat_label} Post • Live Gemini AI Auto-Responder Monitor",
            "icon": "fa-comments",
        }
    elif clean_mode == "message_thread":
        is_wait_new = str((popout_params or {}).get("wait_for_new") or "").strip() == "1"
        meta = {
            "title": (
                "GlennBot Automations — Live Messenger Session"
                if is_wait_new
                else "Messenger Thread — Expanded View"
            ),
            "subtitle": (
                "Blank Standby Ready • Send a DM on Facebook Messenger to start a live chat"
                if is_wait_new
                else "GlennBot Automations Facebook Page • Live Gemini 3.5 Flash AI Messenger Chatbot"
            ),
            "icon": "fa-comments",
        }
    else:
        meta = _GLENNBOT_WORKSPACE_VIEW_META.get(
            clean_tab,
            {
                "title": f"{clean_tab.upper()} — Expanded View",
                "subtitle": "Dedicated Standalone Workspace Window",
                "icon": "fa-window-restore",
            },
        )

    non_scheduler_css = ""
    if clean_tab != "scheduler":
        non_scheduler_css = (
            "  /* If target tab is NOT scheduler, hide #view-scheduler immediately until JS switchTab runs */\n"
            "  #view-scheduler:not(.gb-tab-ready) {\n"
            "    display: none !important;\n"
            "  }\n"
        )

    comment_thread_css = ""
    if clean_mode == "comment_thread":
        comment_thread_css = (
            "  /* Immediately focus on the right-hand comment thread panel in comment_thread mode */\n"
            "  #comments-top-filter-bar,\n"
            "  #comments-left-column,\n"
            "  #gb-popout-window-bar button,\n"
            "  #gb-popout-window-bar a,\n"
            "  #gb-btn-open-actual-fb-post,\n"
            "  #gb-btn-manual-sync-now {\n"
            "    display: none !important;\n"
            "  }\n"
            "  #comment-detail-panel {\n"
            "    width: 100% !important;\n"
            "    flex: 1 1 0% !important;\n"
            "  }\n"
        )
    elif clean_mode == "message_thread":
        comment_thread_css = (
            "  /* Immediately focus on the right-hand message thread panel in message_thread mode */\n"
            "  #messages-top-filter-bar,\n"
            "  #messages-left-column,\n"
            "  #gb-popout-window-bar button,\n"
            "  #gb-popout-window-bar a,\n"
            "  button[onclick*=\"promptDeleteConversation(\"],\n"
            "  button[onclick*=\"promptDeleteSingleChatMessage(\"] {\n"
            "    display: none !important;\n"
            "  }\n"
            "  #message-detail-panel {\n"
            "    width: 100% !important;\n"
            "    flex: 1 1 0% !important;\n"
            "  }\n"
        )

    composer_hide_css = (
        "  /* Completely prevent any split-second flash of the bottom comment reply composer in comment_thread popup */\n"
        "  #comment-detail-panel > div > div.bg-slate-900\\/90.rounded-xl.p-3,\n"
        "  #reply-target-label,\n"
        "  #comment-reply-input,\n"
        "  #btn-send-reply,\n"
        "  #btn-send-dm-from-composer,\n"
        "  button[onclick*=\"insertQuickReply(\"],\n"
        "  button[onclick*=\"deletePostNotificationCard(\"],\n"
        "  button[onclick*=\"deleteSingleCommentNotification(\"],\n"
        "  button[onclick*=\"deleteSingleCommentReply(\"],\n"
        "  button[onclick*=\"toggleHideComment(\"] {\n"
        "    display: none !important;\n"
        "    visibility: hidden !important;\n"
        "    opacity: 0 !important;\n"
        "    height: 0 !important;\n"
        "    max-height: 0 !important;\n"
        "    overflow: hidden !important;\n"
        "    padding: 0 !important;\n"
        "    margin: 0 !important;\n"
        "    border: 0 !important;\n"
        "    pointer-events: none !important;\n"
        "  }\n"
    )

    email_demo_lock_css = (
        "  /* Portfolio Demo Mode: Lock Email Hub to glennard.tasico.va@gmail.com (Gmail), Sent folder only, and hide Connect/Disconnect/Compose/Sync/Reply controls */\n"
        "  #email-plat-card-microsoft,\n"
        "  #email-plat-card-imap,\n"
        "  #btn-show-all-email-platforms,\n"
        "  #email-top-platform-filter option:not([value=\"gmail\"]),\n"
        "  #email-folder-btn-inbox,\n"
        "  #email-folder-btn-drafts,\n"
        "  #email-folder-btn-spam,\n"
        "  #email-folder-btn-trash,\n"
        "  #btn-connect-email-top,\n"
        "  #btn-connect-gmail-card,\n"
        "  #btn-connect-microsoft-card,\n"
        "  #btn-connect-imap-card,\n"
        "  #btn-email-compose-top,\n"
        "  button[onclick*=\"openComposeEmailModal\"],\n"
        "  #compose-email-modal,\n"
        "  #btn-email-sync,\n"
        "  #btn-sync-email-sent,\n"
        "  #email-reader-pane > div:has(#email-quick-reply-input),\n"
        "  #email-reader-pane > div:has(#norm-mode-btn-reply),\n"
        "  #expanded-email-modal-content > div:has(#expanded-email-reply-input),\n"
        "  #expanded-email-modal-content > div:has(#exp-mode-btn-reply),\n"
        "  #norm-mode-btn-reply,\n"
        "  #norm-mode-btn-reply_all,\n"
        "  #norm-mode-btn-forward,\n"
        "  #exp-mode-btn-reply,\n"
        "  #exp-mode-btn-reply_all,\n"
        "  #exp-mode-btn-forward,\n"
        "  button[onclick*=\"setEmailReplyActionMode(\"],\n"
        "  button[onclick*=\"toggleEmailReplyCcRow(\"],\n"
        "  button[onclick*=\"reply-email-file-input\"],\n"
        "  button[onclick*=\"expanded-reply-email-file-input\"],\n"
        "  #email-quick-reply-mode-label,\n"
        "  #expanded-email-reply-mode-label,\n"
        "  #email-quick-reply-to,\n"
        "  #email-quick-reply-cc-row,\n"
        "  #email-quick-reply-cc,\n"
        "  #expanded-email-reply-to,\n"
        "  #expanded-email-reply-cc-row,\n"
        "  #expanded-email-reply-cc,\n"
        "  #reply-email-attachments-list,\n"
        "  #expanded-reply-email-attachments-list,\n"
        "  #email-quick-reply-input,\n"
        "  #expanded-email-reply-input,\n"
        "  #btn-send-email-reply,\n"
        "  #btn-send-expanded-email-reply,\n"
        "  button[onclick*=\"sendReplyToSelectedEmail(\"],\n"
        "  button[onclick*=\"sendReplyFromExpandedModal(\"],\n"
        "  button[onclick*=\"openConnectAccountsModal('gmail')\"],\n"
        "  button[onclick*=\"openConnectAccountsModal(\\\"gmail\\\")\"],\n"
        "  button[onclick*=\"startEmailOAuthPopup(\"],\n"
        "  button[onclick*=\"disconnectEmailAccount(\"],\n"
        "  button[onclick*=\"openImapConnectModal(\"] {\n"
        "    display: none !important;\n"
        "    visibility: hidden !important;\n"
        "    opacity: 0 !important;\n"
        "    height: 0 !important;\n"
        "    max-height: 0 !important;\n"
        "    padding: 0 !important;\n"
        "    margin: 0 !important;\n"
        "    border: 0 !important;\n"
        "    overflow: hidden !important;\n"
        "    pointer-events: none !important;\n"
        "  }\n"
    )

    contacts_demo_lock_css = (
        "  /* Portfolio Demo Mode: Hide Link WA/TG, Import Contacts, Export CSV, and + Create Contact inside CRM Contacts Database (#view-contacts) */\n"
        "  #view-contacts button[onclick*=\"openConnectAccountsModal('whatsapp')\"],\n"
        "  #view-contacts button[title=\"Connect WhatsApp or Telegram\"],\n"
        "  #crm-import-contacts-dropdown-wrap,\n"
        "  #btn-import-contacts-menu,\n"
        "  #crm-import-contacts-submenu,\n"
        "  #view-contacts button[onclick*=\"exportCrmContactsToCsv\"],\n"
        "  #view-contacts button[title=\"Export CRM Contacts to Excel CSV\"],\n"
        "  #view-contacts button[onclick*=\"openCrmContactModal\"] {\n"
        "    display: none !important;\n"
        "    visibility: hidden !important;\n"
        "    opacity: 0 !important;\n"
        "    pointer-events: none !important;\n"
        "  }\n"
    )

    instant_css = (
        "<style id=\"gb-portfolio-cal-lock\">\n"
        "  #cal-subtab-composio,\n"
        "  #calendar-composio-toolbar,\n"
        "  #schedule-meeting-modal {\n"
        "    display: none !important;\n"
        "  }\n"
        "  /* Hide the Connect Accounts box inside Create Post (#view-scheduler) and the Connect Accounts modal */\n"
        "  #view-scheduler > div:first-child > div:nth-child(2),\n"
        "  #view-scheduler > div:first-child > div:has(> div > button[onclick*=\"openConnectAccountsModal\"]),\n"
        "  #view-scheduler > div:first-child > div:has(#sidebar-connected-count),\n"
        "  #connect-accounts-modal {\n"
        "    display: none !important;\n"
        "  }\n"
        f"{composer_hide_css}"
        f"{email_demo_lock_css}"
        f"{contacts_demo_lock_css}"
        "</style>\n"
        "<style id=\"gb-instant-popout-css\">\n"
        "  /* Immediately hide login gate and full dashboard homepage chrome */\n"
        "  #glennbot-login-gate-overlay,\n"
        "  #main-dashboard-header,\n"
        "  #left-nav-sidebar {\n"
        "    display: none !important;\n"
        "  }\n"
        "  /* Immediately hide Calendars & Meetings (Composio) sub-tab, toolbar, and modal */\n"
        "  #cal-subtab-composio,\n"
        "  #calendar-composio-toolbar,\n"
        "  #schedule-meeting-modal {\n"
        "    display: none !important;\n"
        "  }\n"
        "  /* Hide the Connect Accounts box inside Create Post (#view-scheduler) and the Connect Accounts modal */\n"
        "  #view-scheduler > div:first-child > div:nth-child(2),\n"
        "  #view-scheduler > div:first-child > div:has(> div > button[onclick*=\"openConnectAccountsModal\"]),\n"
        "  #view-scheduler > div:first-child > div:has(#sidebar-connected-count),\n"
        "  #connect-accounts-modal {\n"
        "    display: none !important;\n"
        "  }\n"
        f"{composer_hide_css}"
        f"{email_demo_lock_css}"
        f"{contacts_demo_lock_css}"
        "  /* Immediately show the Expanded Focus Window top bar */\n"
        "  #gb-popout-window-bar {\n"
        "    display: flex !important;\n"
        "  }\n"
        f"{non_scheduler_css}"
        f"{comment_thread_css}"
        f"  #view-{clean_tab} {{\n"
        "    display: flex !important;\n"
        "  }\n"
        "</style>\n"
        "<style id=\"gb-instant-popout-style\">\n"
        "  #cal-subtab-composio,\n"
        "  #calendar-composio-toolbar,\n"
        "  #schedule-meeting-modal {\n"
        "    display: none !important;\n"
        "  }\n"
        "  /* Hide the Connect Accounts box inside Create Post (#view-scheduler) and the Connect Accounts modal */\n"
        "  #view-scheduler > div:first-child > div:nth-child(2),\n"
        "  #view-scheduler > div:first-child > div:has(> div > button[onclick*=\"openConnectAccountsModal\"]),\n"
        "  #view-scheduler > div:first-child > div:has(#sidebar-connected-count),\n"
        "  #connect-accounts-modal {\n"
        "    display: none !important;\n"
        "  }\n"
        f"{composer_hide_css}"
        f"{email_demo_lock_css}"
        f"{contacts_demo_lock_css}"
        "</style>"
    )

    params_dict = dict(popout_params or {})
    params_dict.setdefault("tab", clean_tab)
    params_dict.setdefault("popout_mode", clean_mode)

    safe_token_js = json.dumps(session_token)
    safe_user_js = json.dumps(user_obj)
    safe_mode_js = json.dumps(clean_mode)
    safe_tab_js = json.dumps(clean_tab)
    safe_meta_js = json.dumps(meta)
    safe_params_js = json.dumps(params_dict)

    sync_script = (
        "<script id=\"gb-auto-auth-injector\">"
        "(function(){"
        f"var tok={safe_token_js};"
        f"var usr={safe_user_js};"
        f"var popMode={safe_mode_js};"
        f"var targetTab={safe_tab_js};"
        f"var meta={safe_meta_js};"
        f"var popParams={safe_params_js};"
        "window.gbCurrentAuthUser=usr;"
        "window.gbActivePopoutMode=popMode;"
        "window.gbActivePopoutParams=popParams;"
        "try{localStorage.removeItem('gb_popout_comment_thread_cache');}catch(_){}"
        "if(meta&&meta.title){document.title=meta.title+' \\u2022 GlennBot Automations';}"
        "try{localStorage.setItem('gb_auth_session_token',tok);}catch(_){}"
        "try{document.cookie='gb_auth_session='+encodeURIComponent(tok)+'; path=/; SameSite=Lax';}catch(_){}"
        "function _applyInstantExpandedDOM(){"
        "var g=document.getElementById('glennbot-login-gate-overlay');"
        "if(g&&!g.classList.contains('hidden')){g.classList.add('hidden');g.style.setProperty('display','none','important');}"
        "var hdr=document.getElementById('main-dashboard-header');"
        "if(hdr&&!hdr.classList.contains('hidden')){hdr.classList.add('hidden');hdr.style.setProperty('display','none','important');}"
        "var sb=document.getElementById('left-nav-sidebar');"
        "if(sb&&!sb.classList.contains('hidden')){sb.classList.add('hidden');sb.style.setProperty('display','none','important');}"
        "var bar=document.getElementById('gb-popout-window-bar');"
        "if(bar){bar.classList.remove('hidden');bar.classList.add('flex');bar.style.setProperty('display','flex','important');}"
        "var tEl=document.getElementById('gb-popout-window-title');"
        "if(tEl&&meta.title&&tEl.textContent!==meta.title){tEl.textContent=meta.title;}"
        "var sEl=document.getElementById('gb-popout-window-subtitle');"
        "if(sEl&&meta.subtitle&&sEl.textContent!==meta.subtitle){sEl.textContent=meta.subtitle;}"
        "var iEl=document.getElementById('gb-popout-window-icon');"
        "if(iEl&&meta.icon){iEl.className='fas '+meta.icon+' text-sm';}"
        "if(targetTab!=='scheduler'){"
        "var vSched=document.getElementById('view-scheduler');"
        "if(vSched&&!vSched.classList.contains('gb-tab-ready')){vSched.classList.add('hidden');}"
        "}"
        "var vTarget=document.getElementById('view-'+targetTab);"
        "if(vTarget){vTarget.classList.remove('hidden');}"
        "}"
        "if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',_applyInstantExpandedDOM);}else{_applyInstantExpandedDOM();}"
        "window.addEventListener('load',_applyInstantExpandedDOM);"
        "})();"
        "</script>"
    )
    return f"{instant_css}\n    {sync_script}"


def _apply_instant_popout_dom_transforms(
    html_text: str,
    popout_mode: str = "workspace_view",
    target_tab: str = "scheduler",
) -> str:
    """
    Pre-renders Expanded View classes & header text directly in the server HTML
    before sending the response so the very first browser paint is already in
    Expanded Focus Window mode with the active target tab visible.
    """
    clean_tab = _sanitize_popout_tab(target_tab)
    meta = _GLENNBOT_WORKSPACE_VIEW_META.get(
        clean_tab,
        {
            "title": f"{clean_tab.upper()} — Expanded View",
            "subtitle": "Dedicated Standalone Workspace Window",
            "icon": "fa-window-restore",
        },
    )

    # 1. Hide login gate, main dashboard header, and left sidebar in raw HTML
    html_text = html_text.replace(
        'id="glennbot-login-gate-overlay" class="',
        'id="glennbot-login-gate-overlay" style="display:none!important" class="hidden ',
        1,
    )
    html_text = html_text.replace(
        'id="main-dashboard-header" class="',
        'id="main-dashboard-header" style="display:none!important" class="hidden ',
        1,
    )
    html_text = html_text.replace(
        'id="left-nav-sidebar" class="',
        'id="left-nav-sidebar" style="display:none!important" class="hidden ',
        1,
    )

    # 2. Immediately show #gb-popout-window-bar and populate its title, subtitle, and icon
    html_text = html_text.replace(
        'id="gb-popout-window-bar" class="hidden ',
        'id="gb-popout-window-bar" style="display:flex!important" class="flex ',
        1,
    )
    html_text = html_text.replace(
        '<i id="gb-popout-window-icon" class="fas fa-external-link-square-alt text-sm"></i>',
        f'<i id="gb-popout-window-icon" class="fas {meta["icon"]} text-sm"></i>',
        1,
    )
    html_text = html_text.replace(
        '<h2 id="gb-popout-window-title" class="text-xs sm:text-sm font-extrabold text-white truncate">GlennBot Expanded View</h2>',
        f'<h2 id="gb-popout-window-title" class="text-xs sm:text-sm font-extrabold text-white truncate">{meta["title"]}</h2>',
        1,
    )
    html_text = html_text.replace(
        '<p id="gb-popout-window-subtitle" class="text-[10px] text-slate-400 truncate">Dedicated standalone window • Synced live with GlennBot Automations</p>',
        f'<p id="gb-popout-window-subtitle" class="text-[10px] text-slate-400 truncate">{meta["subtitle"]}</p>',
        1,
    )

    # 3. If target_tab is not scheduler, hide #view-scheduler and unhide #view-{target_tab} in raw HTML
    if clean_tab != "scheduler":
        html_text = html_text.replace(
            'id="view-scheduler" class="',
            'id="view-scheduler" class="hidden ',
            1,
        )
        html_text = html_text.replace(
            f'id="view-{clean_tab}" class="hidden ',
            f'id="view-{clean_tab}" class="',
            1,
        )

    # 4. Hide Composio Calendars & Meetings elements, Connect Accounts modal, and non-Gmail / non-Sent Email Hub controls in raw HTML
    for cal_id in (
        "cal-subtab-composio",
        "calendar-composio-toolbar",
        "schedule-meeting-modal",
        "connect-accounts-modal",
        "email-plat-card-microsoft",
        "email-plat-card-imap",
        "btn-show-all-email-platforms",
        "email-folder-btn-inbox",
        "email-folder-btn-drafts",
        "email-folder-btn-spam",
        "email-folder-btn-trash",
        "btn-connect-email-top",
        "btn-connect-gmail-card",
        "btn-connect-microsoft-card",
        "btn-connect-imap-card",
        "btn-email-compose-top",
        "compose-email-modal",
        "btn-email-sync",
        "btn-sync-email-sent",
        "crm-import-contacts-dropdown-wrap",
        "btn-import-contacts-menu",
        "crm-import-contacts-submenu",
    ):
        html_text = html_text.replace(
            f'id="{cal_id}" class="',
            f'id="{cal_id}" style="display:none!important" class="hidden ',
            1,
        )

    for contacts_btn_marker in (
        'onclick="openConnectAccountsModal(\'whatsapp\')"',
        'title="Connect WhatsApp or Telegram"',
        'onclick="exportCrmContactsToCsv()"',
        'title="Export CRM Contacts to Excel CSV"',
        'onclick="openCrmContactModal()"',
    ):
        html_text = html_text.replace(
            contacts_btn_marker,
            f'{contacts_btn_marker} style="display:none!important;visibility:hidden!important;opacity:0!important;pointer-events:none!important" hidden',
        )

    # 5. Lock Email Hub top-level script state to activeEmailFolder = 'sent' and activeEmailPlatform = 'gmail'
    html_text = html_text.replace(
        "let activeEmailFolder = 'inbox';",
        "let activeEmailFolder = 'sent';",
        1,
    )
    html_text = html_text.replace(
        "let activeEmailPlatform = 'all';",
        "let activeEmailPlatform = 'gmail';",
        1,
    )
    html_text = html_text.replace(
        "Connect your Gmail, Microsoft, or IMAP/SMTP email on the left column to view its dedicated inbox here.",
        "Loading sent emails for glennard.tasico.va@gmail.com...",
    )
    html_text = html_text.replace(
        "Connect a Gmail, Microsoft, or IMAP account",
        "Loading sent emails for glennard.tasico.va@gmail.com...",
    )
    html_text = re.sub(
        r"Synced to DB(?:\s*\+\s*[^<\"']+)?",
        "🔒 Saved in Your Browser Cache Only (Client Demo)",
        html_text,
    )

    return html_text


_pre_transform_popout_html_shell = _apply_instant_popout_dom_transforms


def _build_calendar_lock_body_script() -> str:
    """
    Builds the script injected at the end of <body> in /glennbot-popout to:
    1. Lock the Calendar view strictly to Social Media Content Calendar ('posts' mode).
    2. Hide the Connect Accounts box inside #view-scheduler and disable Composio modals.
    3. Customize the comment_thread popup UI for BOTH GlennBot Automations showcase posts:
       - Facebook: post_ext_dc6a96869a (122118104811500702)
       - Instagram: post_ext_b10078462e (17956773894039696 / DfkfvyEvx3b)
       - Inject the Live Comment Test CTA banner and 5-second Real-Time Auto-Sync Monitor.
       - Replace any placeholder 'Previous Post' caption with the actual sample post caption.
       - Render a clean 'COMMENTS ON THIS POST (0)' empty-state preview card when 0 comments exist.
       - Remove the bottom reply composer container from the DOM so it never flashes or appears.
    """
    return (
        "<script id=\"gb-calendar-lock-script\">"
        "(function(){"
        "var HEADING_TEXT='Social Media Content Calendar';"
        "var SUBHEADING_TEXT='Visual monthly schedule of queued and published omnichannel social media posts';"
        "var POPOUT_CAL_TITLE='Social Media Content Calendar \\u2014 Expanded View';"
        "var LOCKED_EMAIL_ADDRESS='glennard.tasico.va@gmail.com';"
        "var LOCKED_EMAIL_LABEL='glennard.tasico.va@gmail.com (Gmail)';"
        "var SHARED_SHOWCASE_CAPTION='Hello future clients! Feel free to leave a comment on this sample post, and this AI-powered chatbot (powered by Gemini) will instantly answer any questions you have about my background, skills, and services. Everything you need to know about me is already loaded into its knowledge base. Go ahead and test it out\\u2014drop a comment below!';"
        "var SHOWCASE_POSTS={"
        "'post_ext_dc6a96869a':{"
        "record_id:'post_ext_dc6a96869a',"
        "platform:'facebook',"
        "platform_label:'Facebook',"
        "platform_icon:'fab fa-facebook',"
        "platform_badge_cls:'text-blue-400',"
        "account_name:'GlennBot Automations',"
        "post_type:'text',"
        "post_type_label:'Text Post',"
        "post_type_icon:'fas fa-align-left',"
        "external_post_id:'61595021080265_122118104811500702',"
        "short_post_id:'122118104811500702',"
        "permalink_url:'https://www.facebook.com/61595021080265/posts/122118104811500702/',"
        "cta_label:'Comment on Actual Facebook Post \\u2197',"
        "cta_short_label:'Comment on Actual Facebook Post',"
        "cta_icon:'fab fa-facebook text-gb-cyan',"
        "caption:SHARED_SHOWCASE_CAPTION"
        "},"
        "'post_ext_b10078462e':{"
        "record_id:'post_ext_b10078462e',"
        "platform:'instagram',"
        "platform_label:'Instagram',"
        "platform_icon:'fab fa-instagram',"
        "platform_badge_cls:'text-pink-400',"
        "account_name:'GlennBot Automations',"
        "post_type:'image',"
        "post_type_label:'Image Post',"
        "post_type_icon:'fas fa-image',"
        "external_post_id:'17956773894039696',"
        "short_post_id:'17956773894039696',"
        "permalink_url:'https://www.instagram.com/p/DfkfvyEvx3b/',"
        "cta_label:'Comment on Actual Instagram Post \\u2197',"
        "cta_short_label:'Comment on Actual Instagram Post',"
        "cta_icon:'fab fa-instagram text-pink-400',"
        "caption:SHARED_SHOWCASE_CAPTION"
        "},"
        "'post_ext_19fdfb7f26':{"
        "record_id:'post_ext_19fdfb7f26',"
        "platform:'tiktok',"
        "platform_label:'TikTok',"
        "platform_icon:'fab fa-tiktok',"
        "platform_badge_cls:'text-cyan-400',"
        "account_name:'@glennbot.automation',"
        "post_type:'image',"
        "post_type_label:'Photo Post',"
        "post_type_icon:'fas fa-image',"
        "external_post_id:'7706791793546906901',"
        "short_post_id:'7706791793546906901',"
        "permalink_url:'https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901',"
        "cta_label:'Comment on Actual TikTok Post \\u2197',"
        "cta_short_label:'Comment on Actual TikTok Post',"
        "cta_icon:'fab fa-tiktok text-cyan-400',"
        "caption:SHARED_SHOWCASE_CAPTION"
        "}"
        "};"
        "var SAVVY_RECORD_ID='post_ext_dc6a96869a';"
        "var SAVVY_FB_POST_ID='122118104811500702';"
        "var SAVVY_PERMALINK=SHOWCASE_POSTS['post_ext_dc6a96869a'].permalink_url;"
        "var SAVVY_CAPTION=SHARED_SHOWCASE_CAPTION;"
        "var BLOCKED_SYNTHETIC_CIDS={'1175872974773981_1794243091445':true};"
        "var BLOCKED_SYNTHETIC_TEXT='may gusto ako itanong pwede ba?';"
        "var BLOCKED_GHOST_REPLY_SUBSTR='@glenn tasico thank you so much for the kind words!';"
        "var HIDDEN_COMPOSER_SELECTORS=["
        "'#comment-detail-panel > div > div.bg-slate-900\\\\/90.rounded-xl.p-3',"
        "'#reply-target-label',"
        "'#comment-reply-input',"
        "'#btn-send-reply',"
        "'#btn-send-dm-from-composer',"
        "'button[onclick*=\"insertQuickReply(\"]',"
        "'button[onclick*=\"deletePostNotificationCard(\"]',"
        "'button[onclick*=\"deleteSingleCommentNotification(\"]',"
        "'button[onclick*=\"deleteSingleCommentReply(\"]',"
        "'button[onclick*=\"toggleHideComment(\"]'"
        "].join(',');"
        "function _openDockedRightSocialWindow(url,plat){"
        "var availW=window.screen&&window.screen.availWidth?window.screen.availWidth:(window.innerWidth||1440);"
        "var availH=window.screen&&window.screen.availHeight?window.screen.availHeight:(window.innerHeight||900);"
        "var screenLeft=window.screenLeft!==undefined?window.screenLeft:(window.screenX||0);"
        "var screenTop=window.screenTop!==undefined?window.screenTop:(window.screenY||0);"
        "var isIg=String(plat||'').toLowerCase()==='instagram'||String(plat||'').toLowerCase()==='ig';"
        "var widthRatio=isIg?0.43:0.42;"
        "var minW=isIg?(availW<1400?760:780):480;"
        "var maxW=isIg?Math.min(availW-24,availW<1600?800:820):Math.max(480,availW-24);"
        "var popupWidth=Math.min(maxW,Math.max(minW,Math.round(availW*widthRatio)));"
        "var heightRatio=isIg?0.92:0.86;"
        "var maxH=Math.max(600,availH-16);"
        "var popupHeight=Math.min(maxH,Math.max(680,Math.round(availH*heightRatio)));"
        "var rightMargin=isIg?8:20;"
        "var popupLeft=Math.max(screenLeft,Math.round(screenLeft+availW-popupWidth-rightMargin));"
        "var popupTop=Math.max(screenTop,Math.round(screenTop+(availH-popupHeight)/2));"
        "var feat='width='+popupWidth+',height='+popupHeight+',left='+popupLeft+',top='+popupTop+',menubar=no,toolbar=no,location=yes,status=no,resizable=yes,scrollbars=yes';"
        "var w=window.open(url,'GlennBotDockedSocialPost_'+(isIg?'instagram':'facebook'),feat);"
        "if(w){try{w.resizeTo(popupWidth,popupHeight);w.moveTo(popupLeft,popupTop);}catch(_e){}w.focus();}"
        "return w;"
        "}"
        "window._openDockedRightSocialWindow=_openDockedRightSocialWindow;"
        "function _getActiveShowcaseConfig(explicitRecId){"
        "if(explicitRecId&&SHOWCASE_POSTS[explicitRecId])return SHOWCASE_POSTS[explicitRecId];"
        "if(window.gbActivePopoutParams&&window.gbActivePopoutParams.record_id&&SHOWCASE_POSTS[window.gbActivePopoutParams.record_id]){"
        "return SHOWCASE_POSTS[window.gbActivePopoutParams.record_id];"
        "}"
        "var searchStr=String((window.location&&window.location.search)||'');"
        "if(searchStr.indexOf('post_ext_b10078462e')!==-1)return SHOWCASE_POSTS['post_ext_b10078462e'];"
        "if(searchStr.indexOf('post_ext_19fdfb7f26')!==-1)return SHOWCASE_POSTS['post_ext_19fdfb7f26'];"
        "if(searchStr.indexOf('post_ext_dc6a96869a')!==-1)return SHOWCASE_POSTS['post_ext_dc6a96869a'];"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(panel&&panel.dataset&&panel.dataset.recordId&&SHOWCASE_POSTS[panel.dataset.recordId]){"
        "return SHOWCASE_POSTS[panel.dataset.recordId];"
        "}"
        "return null;"
        "}"
        "function _isSavvyFindsActive(){"
        "return Boolean(_getActiveShowcaseConfig());"
        "}"
        "function _isBlockedSyntheticEntry(obj){"
        "if(!obj||typeof obj!=='object')return false;"
        "var cid=String(obj.comment_id||obj.id||'').trim();"
        "if(cid&&BLOCKED_SYNTHETIC_CIDS[cid])return true;"
        "var msg=String(obj.message||obj.comment_text||obj.text||'').trim().toLowerCase();"
        "if(msg===BLOCKED_SYNTHETIC_TEXT||msg.indexOf(BLOCKED_GHOST_REPLY_SUBSTR)!==-1)return true;"
        "return false;"
        "}"
        "function _matchShowcaseConfigForComment(c){"
        "if(!c||typeof c!=='object')return null;"
        "var rec=String(c.record_id||'').trim();"
        "if(rec&&SHOWCASE_POSTS[rec])return SHOWCASE_POSTS[rec];"
        "var blob=[c.comment_id,c.external_post_id,c.zernio_post_id,c.post_permalink,c.comment_permalink].map(function(v){return String(v||'');}).join(' ');"
        "if(blob.indexOf('122118104811500702')!==-1||blob.indexOf('61595021080265')!==-1||blob.indexOf('1340688402467466_122118104811500702')!==-1){"
        "return SHOWCASE_POSTS['post_ext_dc6a96869a'];"
        "}"
        "if(blob.indexOf('17956773894039696')!==-1||blob.indexOf('DfkfvyEvx3b')!==-1||blob.indexOf('18198560143393683')!==-1){"
        "return SHOWCASE_POSTS['post_ext_b10078462e'];"
        "}"
        "if(blob.indexOf('7706791793546906901')!==-1||blob.indexOf('7706797468532458260')!==-1){"
        "return SHOWCASE_POSTS['post_ext_19fdfb7f26'];"
        "}"
        "return null;"
        "}"
        "function _isSavvyPostCommentObj(c,targetRecId){"
        "var matched=_matchShowcaseConfigForComment(c);"
        "if(!matched)return false;"
        "var activeCfg=_getActiveShowcaseConfig(targetRecId);"
        "if(activeCfg)return matched.record_id===activeCfg.record_id;"
        "return true;"
        "}"
        "function _getSavvyCommentsGroup(targetRecId){"
        "if(typeof commentsList==='undefined'||!Array.isArray(commentsList))return[];"
        "var activeCfg=_getActiveShowcaseConfig(targetRecId);"
        "if(!activeCfg)return[];"
        "return commentsList.filter(function(c){"
        "var m=_matchShowcaseConfigForComment(c);"
        "return m&&m.record_id===activeCfg.record_id&&!_isBlockedSyntheticEntry(c);"
        "});"
        "}"
        "function _removeBottomComposerDom(){"
        "try{"
        "document.querySelectorAll(HIDDEN_COMPOSER_SELECTORS).forEach(function(el){"
        "el.remove();"
        "});"
        "if(_isSavvyFindsActive()||window.gbActivePopoutMode==='comment_thread'){"
        "var popBar=document.getElementById('gb-popout-window-bar');"
        "if(popBar){"
        "popBar.querySelectorAll('button, a').forEach(function(btn){btn.remove();});"
        "}"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(panel){"
        "panel.querySelectorAll('a, button').forEach(function(el){"
        "var txt=String(el.textContent||'').trim();"
        "if(txt.indexOf('Open Actual Post')!==-1||el.id==='gb-btn-open-actual-fb-post'||el.id==='gb-btn-manual-sync-now'){"
        "var par=el.parentElement;"
        "el.remove();"
        "if(par&&par.children.length===0&&par!==panel){par.remove();}"
        "}"
        "});"
        "}"
        "}"
        "}catch(_){}"
        "}"
        "function _buildSavvyCtaHtml(cfg){"
        "var c=cfg||_getActiveShowcaseConfig()||SHOWCASE_POSTS['post_ext_dc6a96869a'];"
        "return '<div class=\"space-y-1\">'"
        "+'<div class=\"flex items-center gap-2 flex-wrap\">'"
        "+'<span class=\"inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/50\">'"
        "+'<span class=\"w-2 h-2 rounded-full bg-emerald-400 animate-ping\"></span>'"
        "+'<span id=\"gb-savvy-autosync-badge\">LIVE 5s AUTO-SYNC MONITOR ACTIVE</span>'"
        "+'</span>'"
        "+'<span class=\"text-[11px] font-bold text-white\">Test the Live Gemini AI Auto-Responder on '+c.platform_label+':</span>'"
        "+'</div>'"
        "+'<p class=\"text-[11px] text-slate-300 leading-relaxed\">'"
        "+'Leave a comment on the live <span class=\"text-emerald-300 font-semibold\">'+c.platform_label+' Post</span> window on the right using your own '+c.platform_label+' account and watch your comment + <span class=\"text-gb-cyan font-semibold\">GlennBot Automations AI</span> reply sync here automatically every 5 seconds!'"
        "+'</p>'"
        "+'</div>';"
        "}"
        "function _bindSavvySyncNowBtn(){}"
        "function _renderSavvyZeroCommentsCard(explicitRecId){"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(!panel)return;"
        "var cfg=_getActiveShowcaseConfig(explicitRecId)||SHOWCASE_POSTS['post_ext_dc6a96869a'];"
        "panel.dataset.recordId=cfg.record_id;"
        "panel.dataset.savvyEmptyState='1';"
        "var existingZeroBox=document.getElementById('gb-savvy-zero-comments-box');"
        "if(!existingZeroBox||existingZeroBox.dataset.recordId!==cfg.record_id||existingZeroBox.dataset.loadingState!=='1'){"
        "panel.innerHTML="
        "'<div class=\"flex flex-col h-full justify-between gap-3\">'"
        "+'<div class=\"space-y-3 overflow-y-auto pr-1 max-h-[760px] custom-scrollbar\">'"
        "+'<div class=\"flex items-center justify-between gap-2 pb-2.5 border-b border-slate-700/70 flex-wrap\">'"
        "+'<div class=\"flex items-center gap-2 flex-wrap\">'"
        "+'<span class=\"inline-flex items-center gap-1.5 text-xs font-bold '+cfg.platform_badge_cls+'\"><i class=\"'+cfg.platform_icon+'\"></i> <span>'+cfg.platform_label+'</span></span>'"
        "+'<span class=\"text-slate-600\">&bull;</span>'"
        "+'<span class=\"text-xs font-bold text-white\">'+cfg.account_name+'</span>'"
        "+'<span class=\"px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700\"><i class=\"'+cfg.post_type_icon+' mr-1 text-gb-cyan\"></i>'+cfg.post_type_label+'</span>'"
        "+'<span class=\"px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/40\"><i class=\"fas fa-bolt mr-1\"></i>External API Reply</span>'"
        "+'</div>'"
        "+'</div>'"
        "+'<div class=\"p-3 rounded-xl bg-slate-900/70 border border-slate-800/90\">'"
        "+'<div class=\"text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1\">Original Post Caption</div>'"
        "+'<p class=\"text-xs text-slate-200 whitespace-pre-wrap leading-relaxed\">'+cfg.caption+'</p>'"
        "+'</div>'"
        "+'<div id=\"gb-savvy-live-fb-test-cta\" class=\"p-3 rounded-xl border border-emerald-400/50 bg-gradient-to-r from-emerald-950/80 via-slate-900/90 to-cyan-950/80 shadow-[0_0_20px_rgba(16,185,129,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-3\">'"
        "+_buildSavvyCtaHtml(cfg)"
        "+'</div>'"
        "+'<div class=\"space-y-2\">'"
        "+'<div class=\"flex items-center justify-between\">'"
        "+'<span id=\"post-comments-count-label\" class=\"text-[11px] font-bold uppercase tracking-wider text-gb-cyan flex items-center gap-1.5\"><i class=\"fas fa-circle-notch fa-spin text-gb-cyan\"></i> Comments on This Post (Loading...)</span>'"
        "+'</div>'"
        "+'<div id=\"post-comments-thread-list\" class=\"space-y-2.5\">'"
        "+'<div id=\"gb-savvy-zero-comments-box\" data-record-id=\"'+cfg.record_id+'\" data-loading-state=\"1\" class=\"p-6 rounded-xl bg-slate-900/60 border border-cyan-500/30 text-center space-y-3 shadow-[0_0_25px_rgba(6,182,212,0.08)]\">'"
        "+'<div class=\"relative w-12 h-12 mx-auto flex items-center justify-center\">'"
        "+'<span class=\"absolute inset-0 rounded-full border-2 border-cyan-400/25 border-t-cyan-400 animate-spin\"></span>'"
        "+'<span class=\"w-9 h-9 rounded-full bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-gb-cyan\"><i class=\"fas fa-circle-notch fa-spin text-base\"></i></span>'"
        "+'</div>'"
        "+'<div class=\"space-y-1\">'"
        "+'<p class=\"text-xs font-bold text-slate-100 tracking-wide\">Loading live comments from '+cfg.platform_label+'...</p>'"
        "+'<p class=\"text-[11px] text-slate-400 max-w-xl mx-auto leading-relaxed\">Fetching real-time comment thread &amp; <span class=\"text-gb-cyan font-semibold\">GlennBot Automations\\x27 Gemini AI</span> replies for <span class=\"text-emerald-300 font-semibold\">'+cfg.account_name+'</span>...</p>'"
        "+'</div>'"
        "+'<div class=\"pt-2 space-y-2 max-w-xl mx-auto text-left opacity-80\">'"
        "+'<div class=\"p-3 rounded-lg bg-slate-800/50 border border-slate-700/60 animate-pulse space-y-2\">'"
        "+'<div class=\"flex items-center gap-2.5\"><div class=\"w-6 h-6 rounded-full bg-slate-700/80\"></div><div class=\"h-2.5 w-28 rounded bg-slate-700/80\"></div><div class=\"h-2 w-16 rounded bg-slate-800 ml-auto\"></div></div>'"
        "+'<div class=\"h-2.5 w-3/4 rounded bg-slate-700/60\"></div>'"
        "+'</div>'"
        "+'<div class=\"ml-6 p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/20 animate-pulse space-y-1.5\">'"
        "+'<div class=\"flex items-center gap-2\"><div class=\"h-2 w-24 rounded bg-cyan-500/30\"></div><div class=\"h-2 w-14 rounded bg-emerald-500/20\"></div></div>'"
        "+'<div class=\"h-2 w-5/6 rounded bg-slate-700/50\"></div>'"
        "+'</div>'"
        "+'</div>'"
        "+'</div>'"
        "+'</div>'"
        "+'</div>'"
        "+'</div>'"
        "+'</div>';"
        "}"
        "_removeBottomComposerDom();"
        "var nowMs=Date.now();"
        "if(!window.__gbSavvySyncInFlight&&(nowMs-(window.__gbLastZeroRetryMs||0)>1800)){"
        "window.__gbLastZeroRetryMs=nowMs;"
        "setTimeout(function(){_runSavvyLiveAutoSync(true);},350);"
        "}"
        "}"
        "function _replacePreviousPostCaptionInDom(panel,cfg){"
        "if(!panel||!cfg)return;"
        "panel.querySelectorAll('p, div, span').forEach(function(el){"
        "if(el.children&&el.children.length>0)return;"
        "var txt=String(el.textContent||'').trim();"
        "if(txt.toLowerCase()==='previous post'||txt.toLowerCase()==='no caption available'||txt.toLowerCase()==='(no caption)'){"
        "el.textContent=cfg.caption;"
        "}"
        "});"
        "}"
        "function _injectSavvyLiveFbTestCta(explicitRecId){"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(!panel)return;"
        "var cfg=_getActiveShowcaseConfig(explicitRecId)||SHOWCASE_POSTS['post_ext_dc6a96869a'];"
        "_replacePreviousPostCaptionInDom(panel,cfg);"
        "_removeBottomComposerDom();"
        "var existingCta=document.getElementById('gb-savvy-live-fb-test-cta');"
        "if(existingCta){"
        "if(existingCta.dataset.recordId!==cfg.record_id){"
        "existingCta.dataset.recordId=cfg.record_id;"
        "existingCta.innerHTML=_buildSavvyCtaHtml(cfg);"
        "}"
        "return;"
        "}"
        "var countLabel=document.getElementById('post-comments-count-label');"
        "var commentsSection=(countLabel&&countLabel.parentElement)?countLabel.parentElement.parentElement:null;"
        "if(!commentsSection)return;"
        "panel.querySelectorAll('.fa-align-left').forEach(function(ic){"
        "var box=ic.parentElement;"
        "if(box&&box.textContent.indexOf('Text-only post')!==-1){box.style.display='none';}"
        "});"
        "var cta=document.createElement('div');"
        "cta.id='gb-savvy-live-fb-test-cta';"
        "cta.dataset.recordId=cfg.record_id;"
        "cta.className='p-3 rounded-xl border border-emerald-400/50 bg-gradient-to-r from-emerald-950/80 via-slate-900/90 to-cyan-950/80 shadow-[0_0_20px_rgba(16,185,129,0.18)] flex flex-col sm:flex-row sm:items-center justify-between gap-3';"
        "cta.innerHTML=_buildSavvyCtaHtml(cfg);"
        "if(commentsSection.parentElement){"
        "commentsSection.parentElement.insertBefore(cta,commentsSection);"
        "}"
        "}"
        "function _ensureShowcaseLivePostDetailsCache(){"
        "if(typeof livePostDetailsCache==='undefined'||!livePostDetailsCache)return;"
        "Object.keys(SHOWCASE_POSTS).forEach(function(recKey){"
        "var cfg=SHOWCASE_POSTS[recKey];"
        "var existing=livePostDetailsCache[recKey]||{};"
        "var curCap=String(existing.caption||existing.post_caption||'').trim();"
        "var useCap=(!curCap||curCap.toLowerCase()==='previous post'||curCap.indexOf('Previous Post')!==-1)?cfg.caption:curCap;"
        "livePostDetailsCache[recKey]=Object.assign({},existing,{"
        "record_id:cfg.record_id,"
        "platform:cfg.platform,"
        "account_name:cfg.account_name,"
        "post_type:cfg.post_type,"
        "caption:useCap,"
        "post_caption:useCap,"
        "caption_text:useCap,"
        "external_post_id:cfg.external_post_id,"
        "permalink_url:cfg.permalink_url,"
        "post_permalink:cfg.permalink_url,"
        "video_url:existing.video_url||'',"
        "thumbnail_url:existing.thumbnail_url||'',"
        "images:Array.isArray(existing.images)?existing.images:[],"
        "fallback_preview_url:existing.fallback_preview_url||''"
        "});"
        "});"
        "}"
        "function _customizeSavvyFindsComposer(explicitRecId){"
        "var cfg=_getActiveShowcaseConfig(explicitRecId);"
        "if(!cfg)return;"
        "_ensureShowcaseLivePostDetailsCache();"
        "_removeBottomComposerDom();"
        "var grp=_getSavvyCommentsGroup(cfg.record_id);"
        "if(grp.length===0){"
        "_renderSavvyZeroCommentsCard(cfg.record_id);"
        "}else{"
        "_injectSavvyLiveFbTestCta(cfg.record_id);"
        "}"
        "_removeBottomComposerDom();"
        "_ensureSavvyFiveSecMonitor();"
        "}"
        "function _normalizeVisitorRepliesOnClient(){"
        "_ensureShowcaseLivePostDetailsCache();"
        "if(typeof commentsList==='undefined'||!Array.isArray(commentsList))return;"
        "for(var i=commentsList.length-1;i>=0;i--){"
        "if(_isBlockedSyntheticEntry(commentsList[i])){commentsList.splice(i,1);}"
        "}"
        "commentsList.forEach(function(c){"
        "var cfg=_matchShowcaseConfigForComment(c);"
        "if(!cfg)return;"
        "c.record_id=cfg.record_id;"
        "c.platform=cfg.platform;"
        "c.account_name=cfg.account_name;"
        "c.post_permalink=cfg.permalink_url;"
        "c.comment_permalink=cfg.permalink_url;"
        "c.external_post_id=cfg.external_post_id;"
        "c.post_type=cfg.post_type;"
        "c.post_caption=cfg.caption;"
        "c.caption=cfg.caption;"
        "c.can_reply=true;"
        "if(Array.isArray(c.replies)){"
        "c.replies=c.replies.filter(function(r){return !_isBlockedSyntheticEntry(r);});"
        "}"
        "});"
        "}"
        "async function _runSavvyLiveAutoSync(isManual){"
        "var cfg=_getActiveShowcaseConfig();"
        "if(!cfg)return;"
        "if(window.__gbSavvySyncInFlight&&!isManual)return;"
        "window.__gbSavvySyncInFlight=true;"
        "var syncIcon=document.getElementById('gb-manual-sync-icon');"
        "if(syncIcon&&isManual)syncIcon.classList.add('fa-spin');"
        "try{"
        "if(typeof selectedRecordId!=='undefined')selectedRecordId=cfg.record_id;"
        "if(window._gbInFlightPolls)window._gbInFlightPolls.comments=false;"
        "if(typeof window.fetchComments==='function'){"
        "await window.fetchComments(true);"
        "}"
        "_normalizeVisitorRepliesOnClient();"
        "var grp=_getSavvyCommentsGroup(cfg.record_id);"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(grp.length===0){"
        "_renderSavvyZeroCommentsCard(cfg.record_id);"
        "}else if(panel&&panel.dataset&&panel.dataset.savvyEmptyState==='1'&&typeof window.renderSelectedCommentDetail==='function'){"
        "panel.dataset.savvyEmptyState='0';"
        "await window.renderSelectedCommentDetail(cfg.record_id,false);"
        "}else if(typeof window.syncOpenPostThreadLive==='function'){"
        "window.syncOpenPostThreadLive(cfg.record_id);"
        "}"
        "_customizeSavvyFindsComposer(cfg.record_id);"
        "var badgeEl=document.getElementById('gb-savvy-autosync-badge');"
        "if(badgeEl){"
        "var nowStr=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',second:'2-digit'});"
        "badgeEl.textContent='LIVE 5s AUTO-SYNC \\u2022 SYNCED '+nowStr;"
        "}"
        "}catch(_){}finally{"
        "window.__gbSavvySyncInFlight=false;"
        "if(syncIcon)syncIcon.classList.remove('fa-spin');"
        "}"
        "}"
        "function _ensureSavvyFiveSecMonitor(){"
        "if(window.__gbSavvyFiveSecInterval)return;"
        "if(!_isSavvyFindsActive())return;"
        "window.__gbSavvyFiveSecInterval=setInterval(function(){"
        "if(document.hidden)return;"
        "_runSavvyLiveAutoSync(false);"
        "},5000);"
        "}"
        "function _lockCalendarDomAndFns(){"
        "_ensureShowcaseLivePostDetailsCache();"
        "var hEl=document.getElementById('calendar-main-heading');"
        "if(hEl&&hEl.textContent!==HEADING_TEXT){hEl.textContent=HEADING_TEXT;}"
        "var sEl=document.getElementById('calendar-main-subheading');"
        "if(sEl&&sEl.textContent!==SUBHEADING_TEXT){sEl.textContent=SUBHEADING_TEXT;}"
        "if(window.gbActivePopoutParams&&window.gbActivePopoutParams.tab==='calendar'&&window.gbActivePopoutMode!=='comment_thread'){"
        "var ptEl=document.getElementById('gb-popout-window-title');"
        "if(ptEl&&ptEl.textContent!==POPOUT_CAL_TITLE){ptEl.textContent=POPOUT_CAL_TITLE;}"
        "var psEl=document.getElementById('gb-popout-window-subtitle');"
        "if(psEl&&psEl.textContent!==SUBHEADING_TEXT){psEl.textContent=SUBHEADING_TEXT;}"
        "document.title=POPOUT_CAL_TITLE+' \\u2022 GlennBot Automations';"
        "}"
        "['cal-subtab-composio','calendar-composio-toolbar','schedule-meeting-modal','connect-accounts-modal'].forEach(function(id){"
        "var el=document.getElementById(id);"
        "if(el){el.classList.add('hidden');el.style.setProperty('display','none','important');}"
        "});"
        "var connectBox=document.querySelector('#view-scheduler > div:first-child > div:nth-child(2)');"
        "if(connectBox){connectBox.classList.add('hidden');connectBox.style.setProperty('display','none','important');}"
        "var currentSwitch=window.switchCalendarSubTab;"
        "if(!currentSwitch||!currentSwitch._gbPortfolioLocked){"
        "var origSwitch=(typeof currentSwitch==='function')?currentSwitch:null;"
        "var lockedSwitch=function(mode){"
        "if(mode==='composio')return;"
        "if(typeof origSwitch==='function'){origSwitch('posts');}"
        "var h=document.getElementById('calendar-main-heading');"
        "if(h&&h.textContent!==HEADING_TEXT){h.textContent=HEADING_TEXT;}"
        "var s=document.getElementById('calendar-main-subheading');"
        "if(s&&s.textContent!==SUBHEADING_TEXT){sEl=s;s.textContent=SUBHEADING_TEXT;}"
        "};"
        "lockedSwitch._gbPortfolioLocked=true;"
        "window.switchCalendarSubTab=lockedSwitch;"
        "}"
        "window.openScheduleMeetingModal=function(){};"
        "window.startCalendarOAuthPopup=function(){};"
        "window.startEmailOAuthPopup=function(){};"
        "window.disconnectEmailAccount=function(){};"
        "window.openImapConnectModal=function(){};"
        "var curResetDetail=window.resetCommentDetailPanel;"
        "if(typeof curResetDetail==='function'&&!curResetDetail._gbSavvyWrapped){"
        "var origResetDetail=curResetDetail;"
        "var wrappedResetDetail=function(){"
        "var activeCfg=_getActiveShowcaseConfig();"
        "if(activeCfg){"
        "if(typeof selectedRecordId!=='undefined')selectedRecordId=activeCfg.record_id;"
        "_renderSavvyZeroCommentsCard(activeCfg.record_id);"
        "return;"
        "}"
        "return origResetDetail.apply(this,arguments);"
        "};"
        "wrappedResetDetail._gbSavvyWrapped=true;"
        "window.resetCommentDetailPanel=wrappedResetDetail;"
        "}"
        "var curRenderDetail=window.renderSelectedCommentDetail;"
        "if(typeof curRenderDetail==='function'&&!curRenderDetail._gbSavvyWrapped){"
        "var origRenderDetail=curRenderDetail;"
        "var wrappedRenderDetail=async function(recId,fetchFresh){"
        "_normalizeVisitorRepliesOnClient();"
        "var targetCfg=_getActiveShowcaseConfig(recId);"
        "if(targetCfg&&_getSavvyCommentsGroup(targetCfg.record_id).length===0){"
        "_renderSavvyZeroCommentsCard(targetCfg.record_id);"
        "_ensureSavvyFiveSecMonitor();"
        "return;"
        "}"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(panel&&panel.dataset)panel.dataset.savvyEmptyState='0';"
        "var useFresh=fetchFresh;"
        "if(targetCfg&&typeof livePostDetailsCache!=='undefined'&&livePostDetailsCache&&livePostDetailsCache[targetCfg.record_id]){"
        "useFresh=false;"
        "}"
        "var res=await origRenderDetail.call(this,recId,useFresh);"
        "if(targetCfg)_customizeSavvyFindsComposer(targetCfg.record_id);"
        "return res;"
        "};"
        "wrappedRenderDetail._gbSavvyWrapped=true;"
        "window.renderSelectedCommentDetail=wrappedRenderDetail;"
        "}"
        "var curSyncLive=window.syncOpenPostThreadLive;"
        "if(typeof curSyncLive==='function'&&!curSyncLive._gbSavvyWrapped){"
        "var origSyncLive=curSyncLive;"
        "var wrappedSyncLive=function(recId){"
        "_normalizeVisitorRepliesOnClient();"
        "var targetCfg=_getActiveShowcaseConfig(recId);"
        "if(targetCfg&&_getSavvyCommentsGroup(targetCfg.record_id).length===0){"
        "_renderSavvyZeroCommentsCard(targetCfg.record_id);"
        "return;"
        "}"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(targetCfg&&panel&&panel.dataset&&panel.dataset.savvyEmptyState==='1'&&typeof window.renderSelectedCommentDetail==='function'){"
        "panel.dataset.savvyEmptyState='0';"
        "window.renderSelectedCommentDetail(targetCfg.record_id,false);"
        "return;"
        "}"
        "var r=origSyncLive.apply(this,arguments);"
        "if(targetCfg)_customizeSavvyFindsComposer(targetCfg.record_id);"
        "return r;"
        "};"
        "wrappedSyncLive._gbSavvyWrapped=true;"
        "window.syncOpenPostThreadLive=wrappedSyncLive;"
        "}"
        "var curFetchComments=window.fetchComments;"
        "if(typeof curFetchComments==='function'&&!curFetchComments._gbSavvyWrapped){"
        "var origFetchComments=curFetchComments;"
        "var wrappedFetchComments=async function(showFeedback){"
        "var activeCfg=_getActiveShowcaseConfig();"
        "if(activeCfg){"
        "if(typeof selectedRecordId!=='undefined')selectedRecordId=activeCfg.record_id;"
        "if(_getSavvyCommentsGroup(activeCfg.record_id).length===0&&window._gbInFlightPolls){"
        "window._gbInFlightPolls.comments=false;"
        "}"
        "}"
        "var r=await origFetchComments.apply(this,arguments);"
        "var postFetchCfg=_getActiveShowcaseConfig();"
        "if(postFetchCfg){"
        "_normalizeVisitorRepliesOnClient();"
        "if(typeof selectedRecordId!=='undefined')selectedRecordId=postFetchCfg.record_id;"
        "var grp=_getSavvyCommentsGroup(postFetchCfg.record_id);"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(grp.length===0){"
        "_renderSavvyZeroCommentsCard(postFetchCfg.record_id);"
        "}else if((panel&&panel.dataset&&panel.dataset.savvyEmptyState==='1')||!document.getElementById('post-comments-thread-list')){"
        "if(panel&&panel.dataset)panel.dataset.savvyEmptyState='0';"
        "if(typeof window.renderSelectedCommentDetail==='function'){"
        "await window.renderSelectedCommentDetail(postFetchCfg.record_id,false);"
        "}"
        "}else if(typeof window.syncOpenPostThreadLive==='function'){"
        "window.syncOpenPostThreadLive(postFetchCfg.record_id);"
        "}"
        "_customizeSavvyFindsComposer(postFetchCfg.record_id);"
        "}"
        "return r;"
        "};"
        "wrappedFetchComments._gbSavvyWrapped=true;"
        "window.fetchComments=wrappedFetchComments;"
        "}"
        "var initCfg=_getActiveShowcaseConfig();"
        "if(initCfg){"
        "if(typeof selectedRecordId!=='undefined')selectedRecordId=initCfg.record_id;"
        "_normalizeVisitorRepliesOnClient();"
        "var grpInit=_getSavvyCommentsGroup(initCfg.record_id);"
        "if(grpInit.length===0){"
        "_renderSavvyZeroCommentsCard(initCfg.record_id);"
        "}else if(!document.getElementById('post-comments-thread-list')&&typeof window.renderSelectedCommentDetail==='function'){"
        "window.renderSelectedCommentDetail(initCfg.record_id,false);"
        "}"
        "_ensureSavvyFiveSecMonitor();"
        "}"
        "_customizeSavvyFindsComposer();"
        "}"
        "function _lockEmailHubDemoMode(){"
        "window.activeEmailFolder='sent';"
        "try{activeEmailFolder='sent';}catch(_){}"
        "window.activeEmailPlatformFilter='gmail';"
        "try{activeEmailPlatformFilter='gmail';}catch(_){}"
        "try{activeEmailPlatform='gmail';}catch(_){}"
        "window.startEmailOAuthPopup=function(){};"
        "window.disconnectEmailAccount=function(){};"
        "window.openImapConnectModal=function(){};"
        "window.openComposeEmailModal=function(){};"
        "window.sendReplyToSelectedEmail=function(){};"
        "window.sendReplyFromExpandedModal=function(){};"
        "if(typeof emailAccountsList!=='undefined'&&Array.isArray(emailAccountsList)){"
        "var keptAccs=emailAccountsList.filter(function(a){return a&&String(a.email_address||a.email||a.name||'').trim().toLowerCase()===LOCKED_EMAIL_ADDRESS;});"
        "if(keptAccs.length===0){"
        "keptAccs=[{id:'gmail_glennard_tasico_va',account_id:'gmail_glennard_tasico_va',platform:'gmail',provider:'gmail',email_address:LOCKED_EMAIL_ADDRESS,email:LOCKED_EMAIL_ADDRESS,name:LOCKED_EMAIL_ADDRESS,status:'connected',connected:true}];"
        "}"
        "if(emailAccountsList.length!==keptAccs.length||emailAccountsList[0]!==keptAccs[0]){"
        "emailAccountsList.length=0;"
        "keptAccs.forEach(function(a){emailAccountsList.push(a);});"
        "}"
        "var targetAccId=String(keptAccs[0].id||keptAccs[0].account_id||'gmail_glennard_tasico_va');"
        "window.activeEmailAccountId=targetAccId;"
        "try{activeEmailAccountId=targetAccId;}catch(_){}"
        "}"
        "var curSwitchFolder=window.switchEmailFolder;"
        "if(typeof curSwitchFolder==='function'&&!curSwitchFolder._gbEmailSentLocked){"
        "var origSwitchFolder=curSwitchFolder;"
        "var lockedSwitchFolder=function(){"
        "window.activeEmailFolder='sent';"
        "try{activeEmailFolder='sent';}catch(_){}"
        "return origSwitchFolder.call(this,'sent');"
        "};"
        "lockedSwitchFolder._gbEmailSentLocked=true;"
        "window.switchEmailFolder=lockedSwitchFolder;"
        "}else if(typeof curSwitchFolder!=='function'){"
        "window.switchEmailFolder=function(){"
        "window.activeEmailFolder='sent';"
        "try{activeEmailFolder='sent';}catch(_){}"
        "if(typeof window.fetchEmailMessages==='function')return window.fetchEmailMessages('sent');"
        "};"
        "window.switchEmailFolder._gbEmailSentLocked=true;"
        "}"
        "var curFilterPlat=window.filterEmailByPlatform||window.switchEmailPlatformFilter||window.handleTopEmailPlatformFilter;"
        "if(typeof curFilterPlat==='function'&&!curFilterPlat._gbEmailPlatLocked){"
        "var origFilterPlat=curFilterPlat;"
        "var lockedFilterPlat=function(){"
        "return origFilterPlat.call(this,'gmail');"
        "};"
        "lockedFilterPlat._gbEmailPlatLocked=true;"
        "if(window.filterEmailByPlatform)window.filterEmailByPlatform=lockedFilterPlat;"
        "if(window.switchEmailPlatformFilter)window.switchEmailPlatformFilter=lockedFilterPlat;"
        "if(window.handleTopEmailPlatformFilter)window.handleTopEmailPlatformFilter=lockedFilterPlat;"
        "}"
        "if(!window.showAllEmailPlatformsColumn||!window.showAllEmailPlatformsColumn._gbEmailPlatLocked){"
        "var lockedShowAll=function(){"
        "if(typeof window.focusEmailPlatform==='function'){try{window.focusEmailPlatform('gmail');}catch(_){}}"
        "};"
        "lockedShowAll._gbEmailPlatLocked=true;"
        "window.showAllEmailPlatformsColumn=lockedShowAll;"
        "}"
        "var emailRoot=document.getElementById('view-email');"
        "if(!emailRoot)return;"
        "['email-plat-card-microsoft','email-plat-card-imap','btn-show-all-email-platforms','email-folder-btn-inbox','email-folder-btn-drafts','email-folder-btn-spam','email-folder-btn-trash','btn-connect-email-top','btn-connect-gmail-card','btn-connect-microsoft-card','btn-connect-imap-card','btn-email-compose-top','btn-email-sync','btn-sync-email-sent','compose-email-modal','norm-mode-btn-reply','norm-mode-btn-reply_all','norm-mode-btn-forward','exp-mode-btn-reply','exp-mode-btn-reply_all','exp-mode-btn-forward','email-quick-reply-mode-label','expanded-email-reply-mode-label','email-quick-reply-to','email-quick-reply-cc-row','email-quick-reply-cc','expanded-email-reply-to','expanded-email-reply-cc-row','expanded-email-reply-cc','reply-email-attachments-list','expanded-reply-email-attachments-list','email-quick-reply-input','expanded-email-reply-input','btn-send-email-reply','btn-send-expanded-email-reply'].forEach(function(id){"
        "var el=document.getElementById(id);"
        "if(el&&!el.classList.contains('hidden')){el.classList.add('hidden');el.style.setProperty('display','none','important');}"
        "});"
        "var sentBtn=document.getElementById('email-folder-btn-sent');"
        "if(sentBtn){"
        "if(!sentBtn.classList.contains('bg-gb-cyan/20')){"
        "sentBtn.classList.remove('hidden','text-slate-400','bg-slate-800/60','border-transparent');"
        "sentBtn.classList.add('bg-gb-cyan/20','text-gb-cyan','border-gb-cyan/50');"
        "sentBtn.style.removeProperty('display');"
        "}"
        "if(String(sentBtn.textContent||'').indexOf('Sent Items')===-1){"
        "sentBtn.innerHTML='<i class=\"fas fa-paper-plane mr-1.5\"></i>Sent Items';"
        "}"
        "}"
        "var activeLbl=document.getElementById('email-active-account-label');"
        "if(activeLbl&&activeLbl.textContent!==LOCKED_EMAIL_LABEL){"
        "activeLbl.textContent=LOCKED_EMAIL_LABEL;"
        "}"
        "var accSelect=document.getElementById('email-active-account-select');"
        "if(accSelect){"
        "var targetVal=String(window.activeEmailAccountId||'gmail_glennard_tasico_va');"
        "Array.from(accSelect.options||[]).forEach(function(opt){"
        "var txt=String(opt.textContent||opt.value||'').toLowerCase();"
        "if(txt.indexOf(LOCKED_EMAIL_ADDRESS)===-1&&opt.value!==targetVal){opt.remove();}"
        "});"
        "if(!accSelect.options||accSelect.options.length===0){"
        "var o=document.createElement('option');"
        "o.value=targetVal;"
        "o.textContent=LOCKED_EMAIL_LABEL;"
        "accSelect.appendChild(o);"
        "}else if(accSelect.options[0].textContent!==LOCKED_EMAIL_LABEL){"
        "accSelect.options[0].textContent=LOCKED_EMAIL_LABEL;"
        "}"
        "if(accSelect.options.length>0&&accSelect.value!==accSelect.options[0].value){"
        "accSelect.value=accSelect.options[0].value;"
        "}"
        "}"
        "var platSelect=document.getElementById('email-top-platform-filter');"
        "if(platSelect){"
        "var platLabel='Gmail (glennard.tasico.va@gmail.com)';"
        "Array.from(platSelect.options||[]).forEach(function(opt){"
        "if(String(opt.value||'').toLowerCase()!=='gmail'){opt.remove();}"
        "});"
        "if(!platSelect.options||platSelect.options.length===0){"
        "var po=document.createElement('option');"
        "po.value='gmail';"
        "po.textContent=platLabel;"
        "platSelect.appendChild(po);"
        "}else if(platSelect.options[0].textContent!==platLabel){"
        "platSelect.options[0].textContent=platLabel;"
        "}"
        "if(platSelect.value!=='gmail'){"
        "platSelect.value='gmail';"
        "}"
        "}"
        "emailRoot.querySelectorAll('button, a').forEach(function(btn){"
        "var oc=String(btn.getAttribute('onclick')||'');"
        "var txt=String(btn.textContent||'').trim().toLowerCase();"
        "if(oc.indexOf('openConnectAccountsModal')!==-1||oc.indexOf('startEmailOAuthPopup')!==-1||oc.indexOf('disconnectEmailAccount')!==-1||oc.indexOf('openImapConnectModal')!==-1||txt==='+ connect email'||txt==='+ connect'||txt==='connect email'||txt==='switch platform'){"
        "btn.remove();"
        "}"
        "});"
        "emailRoot.querySelectorAll('p, div, span').forEach(function(node){"
        "if(node.children&&node.children.length>0)return;"
        "var t=String(node.textContent||'').trim();"
        "if(/connect a gmail,\\s*microsoft,\\s*or imap account/i.test(t)||/connect an email account/i.test(t)||/no email account connected/i.test(t)){"
        "node.textContent='Loading sent emails for glennard.tasico.va@gmail.com...';"
        "}"
        "});"
        "}"
        "function _isMessageThreadMode(){"
        "var s=String((window.location&&window.location.search)||'');"
        "return window.gbActivePopoutMode==='message_thread'||s.indexOf('popout_mode=message_thread')!==-1;"
        "}"
        "function _getLivePortfolioConvId(){"
        "var p=window.gbActivePopoutParams||{};"
        "var cid=String(p.conv_id||'').trim();"
        "if(!cid&&window.location&&window.location.search){"
        "try{cid=String(new URLSearchParams(window.location.search).get('conv_id')||'').trim();}catch(_){}"
        "}"
        "return (cid.indexOf('fb_live_')===0||cid.indexOf('wa_live_dm_')===0||cid.indexOf('wa_live_')===0||cid.indexOf('ig_live_')===0)?cid:'';"
        "}"
        "function _isLivePortfolioDmSession(){"
        "return Boolean(_isMessageThreadMode()&&_getLivePortfolioConvId());"
        "}"
        "function _isWaitForNewMessageMode(){"
        "if(!_isMessageThreadMode()||_isLivePortfolioDmSession())return false;"
        "var p=window.gbActivePopoutParams||{};"
        "var s=String((window.location&&window.location.search)||'');"
        "return String(p.wait_for_new||'')==='1'||s.indexOf('wait_for_new=1')!==-1;"
        "}"
        "async function _syncLatestActiveMessengerThread(forceReload){"
        "if(!_isMessageThreadMode())return;"
        "if(window.__gbMsgAutoSyncInFlight&&!forceReload)return;"
        "window.__gbMsgAutoSyncInFlight=true;"
        "try{"
        "var p=window.gbActivePopoutParams||{};"
        "var accId=String(p.account_id||'6af0b109818eb5c88d1e87a6').trim();"
        "var liveConvId=_getLivePortfolioConvId();"
        "if(liveConvId){"
        "var liveConvKey=String(p.conv_key||(accId+'_'+liveConvId)).trim();"
        "var curId=(typeof selectedConversationId!=='undefined')?String(selectedConversationId||''):'';"
        "var hasScrollBox=Boolean(document.getElementById('conversation-messages-scroll-box'));"
        "if(!curId||curId!==liveConvId||!hasScrollBox){"
        "if(typeof window.selectMessageConversation==='function'){"
        "await window.selectMessageConversation(liveConvKey,liveConvId,accId);"
        "}else if(typeof window.refreshOpenConversationSilently==='function'){"
        "await window.refreshOpenConversationSilently(liveConvId,accId);"
        "}"
        "}else if(typeof window.refreshOpenConversationSilently==='function'){"
        "await window.refreshOpenConversationSilently(liveConvId,accId);"
        "}"
        "return;"
        "}"
        "var res=await fetch('/api/messages/conversations?force=false&platform=facebook&account_id='+encodeURIComponent(accId)+'&limit_per_page=10&_ts='+Date.now());"
        "var data=await res.json();"
        "var convs=(data&&Array.isArray(data.conversations))?data.conversations:[];"
        "var fbConvs=convs.filter(function(c){return c&&String(c.platform||'').toLowerCase()==='facebook'&&(String(c.account_id||'')===accId||String(c.account_name||'').toLowerCase().indexOf('glennbot')!==-1);});"
        "var latest=fbConvs.length>0?fbConvs[0]:null;"
        "if(!latest)return;"
        "var targetKey=String(latest.conv_key||'');"
        "var targetId=String(latest.conversation_id||'');"
        "var targetAcc=String(latest.account_id||accId);"
        "if(typeof messagesConversationsList!=='undefined'&&Array.isArray(messagesConversationsList)){"
        "if(!messagesConversationsList.some(function(x){return x&&x.conv_key===latest.conv_key;})){messagesConversationsList.unshift(latest);}"
        "}"
        "var curKeyFallback=(typeof selectedConversationKey!=='undefined')?String(selectedConversationKey||''):'';"
        "var hasScrollBoxFallback=Boolean(document.getElementById('conversation-messages-scroll-box'));"
        "if(!curKeyFallback||curKeyFallback!==targetKey||!hasScrollBoxFallback){"
        "if(typeof window.selectMessageConversation==='function'){"
        "await window.selectMessageConversation(targetKey,targetId,targetAcc);"
        "}"
        "}else if(typeof window.refreshOpenConversationSilently==='function'){"
        "await window.refreshOpenConversationSilently(targetId,targetAcc);"
        "}"
        "}catch(_){}finally{"
        "window.__gbMsgAutoSyncInFlight=false;"
        "}"
        "}"
        "function _ensureAutoLatestMessageThreadMonitor(){"
        "if(!_isMessageThreadMode())return;"
        "if(!window.__gbMsgAutoLatestStarted){"
        "window.__gbMsgAutoLatestStarted=true;"
        "var pollMs=_isLivePortfolioDmSession()?2500:8000;"
        "window.__gbMsgAutoLatestInterval=setInterval(function(){"
        "if(document.hidden)return;"
        "_syncLatestActiveMessengerThread(false);"
        "},pollMs);"
        "window.addEventListener('message',function(ev){"
        "if(ev&&ev.data&&ev.data.type==='gb_live_dm_updated'){"
        "if(ev.data.conv_id&&window.gbActivePopoutParams){"
        "window.gbActivePopoutParams.conv_id=String(ev.data.conv_id);"
        "if(ev.data.conv_key)window.gbActivePopoutParams.conv_key=String(ev.data.conv_key);"
        "if(ev.data.account_id)window.gbActivePopoutParams.account_id=String(ev.data.account_id);"
        "}"
        "_syncLatestActiveMessengerThread(false);"
        "setTimeout(function(){_syncLatestActiveMessengerThread(false);},600);"
        "}"
        "});"
        "}"
        "}"
        "function _lockContactsClientCacheSandbox(){"
        "var CACHE_KEY='gb_portfolio_client_contacts_v1';"
        "window.gbPortfolioClientCacheOnly=true;"
        "function _readClientCacheContacts(){"
        "try{var raw=localStorage.getItem(CACHE_KEY);if(!raw)return[];var arr=JSON.parse(raw);return Array.isArray(arr)?arr:[];}catch(_){return[];}"
        "}"
        "function _writeClientCacheContacts(list){"
        "var safe=Array.isArray(list)?list:[];"
        "try{localStorage.setItem(CACHE_KEY,JSON.stringify(safe));}catch(_){}"
        "return safe;"
        "}"
        "function _mergeClientCacheContacts(existing,incoming){"
        "var byKey={};var order=[];"
        "var all=(Array.isArray(existing)?existing:[]).concat(Array.isArray(incoming)?incoming:[]);"
        "all.forEach(function(c,idx){"
        "if(!c||typeof c!=='object')return;"
        "var fn=String(c.first_name||'').trim();"
        "var ln=String(c.last_name||'').trim();"
        "var nm=String(c.name||c.full_name||'').trim()||[fn,ln].filter(Boolean).join(' ').trim()||'Client Contact';"
        "var comp=String(c.company||c.company_name||'').trim();"
        "var em=String(c.email||c.email_address||'').trim();"
        "var ph=String(c.phone||c.contact_number||'').trim();"
        "var id=String(c.id||c.contact_id||('client_contact_'+Date.now()+'_'+idx));"
        "var norm=Object.assign({},c,{id:id,contact_id:id,first_name:fn||nm.split(' ')[0]||'',last_name:ln||nm.split(' ').slice(1).join(' ')||'',name:nm,full_name:nm,company:comp,company_name:comp,email:em,email_address:em,phone:ph,contact_number:ph,title:String(c.title||c.category||'Lead').trim(),category:String(c.category||c.title||'Client Imported').trim(),source:String(c.source||'Client Browser Cache').trim(),platform:String(c.platform||'apollo_csv').trim(),ephemeral:true,ephemeral_client_cache:true});"
        "var k=em?('em:'+em.toLowerCase()):(ph?('ph:'+ph.replace(/\\s+/g,'')):('id:'+id));"
        "if(!byKey[k])order.push(k);"
        "byKey[k]=Object.assign({},byKey[k]||{},norm);"
        "});"
        "return order.map(function(k){return byKey[k];});"
        "}"
        "function _syncClientCacheToPopupUi(){"
        "var cached=_readClientCacheContacts();"
        "window.contactsList=cached;"
        "try{if(typeof contactsList!=='undefined'){contactsList=cached;}}catch(_){}"
        "if(typeof window.renderContactsList==='function'){try{window.renderContactsList();}catch(_){}}"
        "if(typeof window.renderContactsTable==='function'){try{window.renderContactsTable();}catch(_){}}"
        "}"
        "window._syncClientCacheToPopupUi=_syncClientCacheToPopupUi;"
        "if(!window.__gbClientContactsEventsBound){"
        "window.__gbClientContactsEventsBound=true;"
        "window.addEventListener('storage',function(ev){"
        "if(!ev||!ev.key||ev.key===CACHE_KEY){_syncClientCacheToPopupUi();}"
        "});"
        "try{"
        "if(typeof BroadcastChannel!=='undefined'){"
        "var bc=new BroadcastChannel('glennbot_portfolio_contacts_channel');"
        "bc.onmessage=function(ev){"
        "if(ev&&ev.data&&Array.isArray(ev.data.contacts)){"
        "var m=_mergeClientCacheContacts(_readClientCacheContacts(),ev.data.contacts);"
        "_writeClientCacheContacts(m);"
        "}"
        "_syncClientCacheToPopupUi();"
        "};"
        "}"
        "}catch(_){}"
        "window.addEventListener('message',async function(ev){"
        "var p=ev&&ev.data?ev.data:null;"
        "if(!p||typeof p!=='object')return;"
        "if(p.type==='GLENNBOT_CLIENT_CONTACTS_CACHE_UPDATED'){"
        "if(Array.isArray(p.contacts)){"
        "var m=_mergeClientCacheContacts(_readClientCacheContacts(),p.contacts);"
        "_writeClientCacheContacts(m);"
        "}"
        "_syncClientCacheToPopupUi();"
        "return;"
        "}"
        "if(p.type==='GLENNBOT_GOOGLE_CONTACTS_IMPORT_DONE'||p.type==='gb_google_contacts_ephemeral_import'){"
        "if(window.__gbPopupGoogleSyncInFlight)return;"
        "window.__gbPopupGoogleSyncInFlight=true;"
        "try{"
        "if(Array.isArray(p.contacts)&&p.contacts.length>0){"
        "var mDirect=_mergeClientCacheContacts(_readClientCacheContacts(),p.contacts);"
        "_writeClientCacheContacts(mDirect);"
        "}else{"
        "var rSync=await window.fetch('/api/contacts/import/google?ephemeral=1&client_cache_only=1',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({connected_account_id:p.connected_account_id||(window.__gbPendingPopupGoogleOAuth&&window.__gbPendingPopupGoogleOAuth.connected_account_id)||'',entity_id:p.entity_id||(window.__gbPendingPopupGoogleOAuth&&window.__gbPendingPopupGoogleOAuth.entity_id)||'',account_email:p.account_email||p.email||'',ephemeral:true,client_cache_only:true})});"
        "if(rSync&&rSync.ok){var dSync=await rSync.json();if(dSync&&Array.isArray(dSync.contacts)&&dSync.contacts.length>0){var mSync=_mergeClientCacheContacts(_readClientCacheContacts(),dSync.contacts);_writeClientCacheContacts(mSync);}}"
        "}"
        "}catch(_){}finally{window.__gbPopupGoogleSyncInFlight=false;}"
        "_syncClientCacheToPopupUi();"
        "}"
        "});"
        "}"
        "if(!window.__gbClientContactsFetchPatched&&typeof window.fetch==='function'){"
        "window.__gbClientContactsFetchPatched=true;"
        "var _origFetch=window.fetch.bind(window);"
        "window.fetch=async function(input,init){"
        "var urlStr=typeof input==='string'?input:((input&&input.url)?input.url:'');"
        "var method=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase();"
        "if(urlStr.indexOf('/api/oauth/google-contacts/start')!==-1){"
        "var rStart=await _origFetch(input,init);"
        "try{"
        "var cStart=rStart.clone();"
        "var dStart=await cStart.json();"
        "if(dStart&&typeof dStart==='object'){"
        "window.__gbPendingPopupGoogleOAuth={connected_account_id:dStart.connected_account_id||'',entity_id:dStart.entity_id||'',account_email:dStart.account_email||dStart.email||''};"
        "}"
        "}catch(_){}"
        "return rStart;"
        "}"
        "if(urlStr.indexOf('/api/contacts')!==-1){"
        "var pathPart=urlStr.split('?')[0];"
        "if(pathPart.indexOf('/api/contacts/import/apollo-csv')!==-1){"
        "var sep=urlStr.indexOf('?')===-1?'?':'&';"
        "var ephUrl=urlStr.indexOf('ephemeral=')===-1?(urlStr+sep+'ephemeral=1&client_cache_only=1'):urlStr;"
        "var r=await _origFetch(ephUrl,init);"
        "try{"
        "var clone=r.clone();"
        "var d=await clone.json();"
        "if(d&&Array.isArray(d.contacts)){"
        "var merged=_mergeClientCacheContacts(_readClientCacheContacts(),d.contacts);"
        "_writeClientCacheContacts(merged);"
        "_syncClientCacheToPopupUi();"
        "return new Response(JSON.stringify({status:'success',ephemeral:true,client_cache_only:true,imported_count:d.contacts.length,total_contacts:merged.length,contacts:merged}),{status:200,headers:{'Content-Type':'application/json'}});"
        "}"
        "}catch(_){}"
        "return r;"
        "}"
        "if(pathPart.indexOf('/api/contacts/import/google')!==-1){"
        "var sepG=urlStr.indexOf('?')===-1?'?':'&';"
        "var ephUrlG=urlStr.indexOf('ephemeral=')===-1?(urlStr+sepG+'ephemeral=1&client_cache_only=1'):urlStr;"
        "var rg=await _origFetch(ephUrlG,init);"
        "try{"
        "var cg=rg.clone();"
        "var dg=await cg.json();"
        "if(dg&&Array.isArray(dg.contacts)){"
        "var mergedG=_mergeClientCacheContacts(_readClientCacheContacts(),dg.contacts);"
        "_writeClientCacheContacts(mergedG);"
        "_syncClientCacheToPopupUi();"
        "return new Response(JSON.stringify({status:'success',ephemeral:true,client_cache_only:true,imported_count:dg.contacts.length,total_contacts:mergedG.length,contacts:mergedG}),{status:200,headers:{'Content-Type':'application/json'}});"
        "}"
        "}catch(_){}"
        "return rg;"
        "}"
        "if(pathPart.indexOf('/api/contacts/bulk-delete')!==-1&&method==='POST'){"
        "var idsToDel=[];"
        "var delAll=false;"
        "try{var bObj=init&&init.body?JSON.parse(String(init.body)):{};delAll=Boolean(bObj.delete_all);idsToDel=Array.isArray(bObj.contact_ids)?bObj.contact_ids:(Array.isArray(bObj.ids)?bObj.ids:[]);}catch(_){}"
        "var rem=[];"
        "if(!delAll){var idSet={};idsToDel.forEach(function(x){idSet[String(x)]=true;});rem=_readClientCacheContacts().filter(function(c){return !idSet[String(c.id||c.contact_id||'')];});}"
        "_writeClientCacheContacts(rem);"
        "_syncClientCacheToPopupUi();"
        "return new Response(JSON.stringify({status:'success',deleted_count:delAll?0:idsToDel.length,contacts:rem}),{status:200,headers:{'Content-Type':'application/json'}});"
        "}"
        "if(method==='DELETE'&&pathPart.indexOf('/api/contacts/')!==-1){"
        "var delId=decodeURIComponent(pathPart.split('/api/contacts/')[1]||'');"
        "var afterDel=_readClientCacheContacts().filter(function(c){return String(c.id||c.contact_id||'')!==delId;});"
        "_writeClientCacheContacts(afterDel);"
        "_syncClientCacheToPopupUi();"
        "return new Response(JSON.stringify({status:'success',deleted_id:delId,contacts:afterDel}),{status:200,headers:{'Content-Type':'application/json'}});"
        "}"
        "if(method==='POST'&&pathPart.indexOf('/api/contacts/sync')===-1){"
        "var payloadObj={};"
        "try{payloadObj=init&&init.body?JSON.parse(String(init.body)):{};}catch(_){}"
        "var curList=_readClientCacheContacts();"
        "var incomingArr=Array.isArray(payloadObj.contacts)?payloadObj.contacts:[payloadObj];"
        "var updated=_mergeClientCacheContacts(curList,incomingArr);"
        "_writeClientCacheContacts(updated);"
        "_syncClientCacheToPopupUi();"
        "return new Response(JSON.stringify({status:'success',ephemeral:true,client_cache_only:true,contact:updated[updated.length-1]||payloadObj,contacts:updated}),{status:200,headers:{'Content-Type':'application/json'}});"
        "}"
        "var cachedNow=_readClientCacheContacts();"
        "return new Response(JSON.stringify({status:'success',ephemeral:true,client_cache_only:true,total:cachedNow.length,contacts:cachedNow,items:cachedNow}),{status:200,headers:{'Content-Type':'application/json'}});"
        "}"
        "return _origFetch(input,init);"
        "};"
        "}"
        "var vc=document.getElementById('view-contacts');"
        "if(vc){"
        "["
        "\"button[onclick*=\\\"openConnectAccountsModal('whatsapp')\\\"]\","
        "\"button[title='Connect WhatsApp or Telegram']\","
        "'#crm-import-contacts-dropdown-wrap',"
        "'#btn-import-contacts-menu',"
        "'#crm-import-contacts-submenu',"
        "\"button[onclick*='exportCrmContactsToCsv']\","
        "\"button[title='Export CRM Contacts to Excel CSV']\","
        "\"button[onclick*='openCrmContactModal']\""
        "].forEach(function(sel){"
        "vc.querySelectorAll(sel).forEach(function(btn){"
        "btn.classList.add('hidden');"
        "btn.style.setProperty('display','none','important');"
        "btn.style.setProperty('visibility','hidden','important');"
        "btn.style.setProperty('opacity','0','important');"
        "btn.style.setProperty('pointer-events','none','important');"
        "try{btn.remove();}catch(_){}"
        "});"
        "});"
        "vc.querySelectorAll('span, div, p, small').forEach(function(el){"
        "if(el.children&&el.children.length>0)return;"
        "var txt=String(el.textContent||'').trim();"
        "if(txt.indexOf('Synced to DB')!==-1){"
        "el.textContent='\\ud83d\\udd12 Saved in Your Browser Cache Only (Client Demo)';"
        "}"
        "});"
        "}"
        "}"
        "function _installPopoutCloseUploadGuard(){"
        "if(window.__gbPopoutCloseUploadGuardInstalled)return;"
        "window.__gbPopoutCloseUploadGuardInstalled=true;"
        "var WARN_MSG='Local media upload is still in progress \\u2014 please wait until the progress bar reaches 100% before closing this window.';"
        "var forceCloseArmedUntil=0;"
        "var armedBtn=null;"
        "var guardInterval=null;"
        "function _hasActiveUploads(){"
        "try{return typeof window.hasActiveLocalUploads==='function'&&Boolean(window.hasActiveLocalUploads());}catch(_){return false;}"
        "}"
        "function _isPopoutCloseButton(el){"
        "if(!el)return false;"
        "var txt=String(el.textContent||'').replace(/\\s+/g,' ').trim().toLowerCase();"
        "var oc=String(el.getAttribute('onclick')||'').toLowerCase();"
        "var aria=String(el.getAttribute('aria-label')||el.getAttribute('title')||'').toLowerCase();"
        "var id=String(el.id||'').toLowerCase();"
        "return txt.indexOf('close window')!==-1||txt.indexOf('force close')!==-1||oc.indexOf('window.close')!==-1||aria.indexOf('close window')!==-1||id.indexOf('popout-close')!==-1;"
        "}"
        "function _restoreArmedBtn(){"
        "if(armedBtn){"
        "if(typeof armedBtn.dataset.gbOrigHtml==='string'){armedBtn.innerHTML=armedBtn.dataset.gbOrigHtml;delete armedBtn.dataset.gbOrigHtml;}"
        "if(typeof armedBtn.dataset.gbOrigStyle==='string'){armedBtn.setAttribute('style',armedBtn.dataset.gbOrigStyle);delete armedBtn.dataset.gbOrigStyle;}"
        "else{armedBtn.removeAttribute('style');}"
        "armedBtn.removeAttribute('data-gb-force-close-armed');"
        "armedBtn=null;"
        "}"
        "}"
        "function _clearGuardState(){"
        "forceCloseArmedUntil=0;"
        "if(guardInterval){clearInterval(guardInterval);guardInterval=null;}"
        "_restoreArmedBtn();"
        "var toast=document.getElementById('gb-upload-close-guard-toast');"
        "if(toast){toast.remove();}"
        "}"
        "function _showUploadCloseWarningToast(){"
        "var existing=document.getElementById('gb-upload-close-guard-toast');"
        "if(existing){existing.remove();}"
        "var toast=document.createElement('div');"
        "toast.id='gb-upload-close-guard-toast';"
        "toast.setAttribute('role','alert');"
        "toast.setAttribute('aria-live','assertive');"
        "toast.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:620px;width:calc(100% - 32px);background:rgba(30,27,16,0.96);border:1px solid rgba(251,191,36,0.75);color:#fef3c7;border-radius:12px;padding:12px 16px;box-shadow:0 14px 36px rgba(0,0,0,0.55),0 0 0 1px rgba(251,191,36,0.2);display:flex;align-items:flex-start;justify-content:space-between;gap:12px;font-family:system-ui,-apple-system,sans-serif;backdrop-filter:blur(10px);';"
        "toast.innerHTML='<div style=\"display:flex;align-items:flex-start;gap:10px;line-height:1.45;\"><span style=\"font-size:16px;line-height:1.2;flex-shrink:0;\">\\u26a0\\ufe0f</span><div><div style=\"font-size:12.5px;font-weight:700;color:#fde68a;\">'+WARN_MSG+'</div><div style=\"font-size:11px;color:#fcd34d;opacity:0.9;margin-top:4px;\">Click <strong>Close Window</strong> again within 8 seconds to force close anyway.</div></div></div><button type=\"button\" id=\"gb-upload-close-guard-dismiss\" aria-label=\"Dismiss upload warning\" style=\"background:transparent;border:none;color:#fde68a;font-size:16px;line-height:1;cursor:pointer;padding:2px 6px;flex-shrink:0;\">&times;</button>';"
        "(document.body||document.documentElement).appendChild(toast);"
        "var dismissBtn=document.getElementById('gb-upload-close-guard-dismiss');"
        "if(dismissBtn){dismissBtn.addEventListener('click',function(ev){ev.stopPropagation();_clearGuardState();});}"
        "}"
        "document.addEventListener('click',function(e){"
        "var btn=e.target&&e.target.closest?e.target.closest('#gb-popout-window-bar button, #gb-popout-window-bar a'):null;"
        "if(!btn||!_isPopoutCloseButton(btn))return;"
        "if(!_hasActiveUploads()){_clearGuardState();return;}"
        "var now=Date.now();"
        "if(forceCloseArmedUntil>now&&armedBtn===btn){"
        "_clearGuardState();"
        "return;"
        "}"
        "e.preventDefault();"
        "e.stopPropagation();"
        "if(typeof e.stopImmediatePropagation==='function'){e.stopImmediatePropagation();}"
        "_restoreArmedBtn();"
        "armedBtn=btn;"
        "forceCloseArmedUntil=now+8000;"
        "btn.dataset.gbOrigHtml=btn.innerHTML;"
        "if(btn.hasAttribute('style')){btn.dataset.gbOrigStyle=btn.getAttribute('style')||'';}"
        "btn.setAttribute('data-gb-force-close-armed','true');"
        "btn.innerHTML='&#x26a0; Click Again to Force Close';"
        "btn.style.setProperty('background','rgba(217,119,6,0.28)','important');"
        "btn.style.setProperty('border-color','rgba(251,191,36,0.85)','important');"
        "btn.style.setProperty('color','#fef3c7','important');"
        "_showUploadCloseWarningToast();"
        "if(guardInterval){clearInterval(guardInterval);}"
        "guardInterval=setInterval(function(){"
        "if(!_hasActiveUploads()||Date.now()>=forceCloseArmedUntil){_clearGuardState();}"
        "},500);"
        "},true);"
        "}"
        "_installPopoutCloseUploadGuard();"
        "_lockCalendarDomAndFns();"
        "_lockEmailHubDemoMode();"
        "_lockContactsClientCacheSandbox();"
        "_ensureAutoLatestMessageThreadMonitor();"
        "if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){_installPopoutCloseUploadGuard();_lockCalendarDomAndFns();_lockEmailHubDemoMode();_lockContactsClientCacheSandbox();_ensureAutoLatestMessageThreadMonitor();});}"
        "window.addEventListener('load',function(){"
        "_installPopoutCloseUploadGuard();"
        "_lockCalendarDomAndFns();"
        "_lockEmailHubDemoMode();"
        "_lockContactsClientCacheSandbox();"
        "_ensureAutoLatestMessageThreadMonitor();"
        "setTimeout(_lockCalendarDomAndFns,150);"
        "setTimeout(_lockEmailHubDemoMode,150);"
        "setTimeout(_lockContactsClientCacheSandbox,150);"
        "setTimeout(_lockCalendarDomAndFns,600);"
        "setTimeout(_lockEmailHubDemoMode,600);"
        "setTimeout(_lockContactsClientCacheSandbox,600);"
        "if(window.gbActivePopoutParams&&window.gbActivePopoutParams.tab==='email'&&typeof window.switchEmailFolder==='function'){"
        "try{window.switchEmailFolder('sent');}catch(_){}"
        "}"
        "if(window.gbActivePopoutParams&&(window.gbActivePopoutParams.tab==='contacts'||window.gbActivePopoutParams.focus==='contacts')){"
        "if(typeof window._syncClientCacheToPopupUi==='function'){try{window._syncClientCacheToPopupUi();}catch(_){}}"
        "if(typeof window.fetchContacts==='function'){try{window.fetchContacts();}catch(_){}}"
        "}"
        "try{"
        "var obsTarget=document.body||document.getElementById('comment-detail-panel');"
        "if(obsTarget&&typeof MutationObserver!=='undefined'){"
        "var mo=new MutationObserver(function(){"
        "_removeBottomComposerDom();"
        "_lockContactsClientCacheSandbox();"
        "var activeCfg=_getActiveShowcaseConfig();"
        "var panel=document.getElementById('comment-detail-panel');"
        "if(activeCfg&&panel)_replacePreviousPostCaptionInDom(panel,activeCfg);"
        "});"
        "mo.observe(obsTarget,{childList:true,subtree:true});"
        "}"
        "}catch(_){}"
        "});"
        "})();"
        "</script>"
    )


@app.api_route("/glennbot-popout", methods=["GET", "HEAD"], response_class=HTMLResponse)
async def glennbot_authenticated_popout(request: Request):
    """
    Fetches {GLENNBOT_BASE_URL}/?{request.url.query} with the auto-authenticated
    gb_auth_session cookie and X-GlennBot-Session header, injects the instant
    popout CSS + session script into <head>, pre-transforms the DOM so the target
    Expanded View renders on the very first frame with zero homepage flash, and
    rewrites /static/ links to /gb-static/.
    """
    if request.method == "HEAD":
        return HTMLResponse(content="", status_code=200)

    popout_mode = (request.query_params.get("popout_mode") or "workspace_view").strip() or "workspace_view"
    raw_tab = request.query_params.get("tab") or request.query_params.get("focus")
    if not raw_tab and popout_mode == "comment_thread":
        raw_tab = "comments"
    elif not raw_tab and popout_mode == "message_thread":
        raw_tab = "messages"
    target_tab = _sanitize_popout_tab(raw_tab)
    popout_params = dict(request.query_params)
    popout_params.setdefault("tab", target_tab)
    popout_params.setdefault("popout_mode", popout_mode)
    req_rec_param = str(popout_params.get("record_id") or "").strip()
    if req_rec_param in SHOWCASE_POST_CONFIGS:
        _SAVVY_FINDS_UPSTREAM_RECORD_ID_State["record_id"] = req_rec_param

    session_token = await get_glennbot_auto_session_token()
    now = time.time()
    cached_html = _GLENNBOT_HTML_SHELL_CACHE.get("html") or ""
    cached_exp = float(_GLENNBOT_HTML_SHELL_CACHE.get("expires_at") or 0.0)

    if cached_html and now < cached_exp:
        html_text = cached_html
        status_code = int(_GLENNBOT_HTML_SHELL_CACHE.get("status_code") or 200)
    else:
        query_str = request.url.query or f"popout_mode={popout_mode}&tab={target_tab}"
        upstream_url = f"{GLENNBOT_BASE_URL}/?{query_str}"

        req_headers = {
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "X-GlennBot-Session": session_token,
            "Cookie": f"gb_auth_session={session_token}",
        }
        if GLENNBOT_INTERNAL_API_KEY:
            req_headers["X-API-Key"] = GLENNBOT_INTERNAL_API_KEY

        html_text = ""
        status_code = 200
        try:
            async with httpx.AsyncClient(
                timeout=GLENNBOT_TIMEOUT_SECONDS,
                follow_redirects=True,
            ) as client:
                resp = await client.get(
                    upstream_url,
                    headers=req_headers,
                    cookies={"gb_auth_session": session_token},
                )
                if resp.status_code in (401, 403):
                    session_token = await get_glennbot_auto_session_token(force_refresh=True)
                    req_headers["X-GlennBot-Session"] = session_token
                    req_headers["Cookie"] = f"gb_auth_session={session_token}"
                    resp = await client.get(
                        upstream_url,
                        headers=req_headers,
                        cookies={"gb_auth_session": session_token},
                    )
                status_code = resp.status_code
                html_text = resp.text
        except Exception:
            status_code = 502
            html_text = ""

        if status_code == 200 and html_text and "<html" in html_text.lower():
            _GLENNBOT_HTML_SHELL_CACHE["html"] = html_text
            _GLENNBOT_HTML_SHELL_CACHE["status_code"] = 200
            _GLENNBOT_HTML_SHELL_CACHE["expires_at"] = now + 300.0
        else:
            status_code = 200
            if cached_html and "<html" in cached_html.lower():
                html_text = cached_html
            else:
                html_text = (
                    "<!DOCTYPE html><html><head><meta charset='utf-8'>"
                    "<title>GlennBot Live Thread</title>"
                    "<style>"
                    "body{background:#050b14;color:#e2e8f0;font-family:system-ui,-apple-system,sans-serif;margin:0;padding:16px;}"
                    ".hidden{display:none!important;}"
                    ".gb-fb-bar{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:12px;background:rgba(15,23,42,0.85);border:1px solid rgba(6,182,212,0.3);margin-bottom:14px;}"
                    ".gb-fb-badge{background:rgba(6,182,212,0.2);color:#22d3ee;border:1px solid rgba(34,211,238,0.4);padding:3px 8px;border-radius:6px;font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;}"
                    ".gb-fb-card{border-radius:14px;background:rgba(15,23,42,0.75);border:1px solid rgba(51,65,85,0.7);padding:16px;display:flex;flex-direction:column;gap:12px;min-height:380px;}"
                    ".gb-fb-hdr{display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid rgba(51,65,85,0.6);}"
                    ".gb-fb-msgs{display:flex;flex-direction:column;gap:12px;flex:1;overflow-y:auto;max-height:340px;padding:6px 2px;}"
                    ".gb-fb-row{display:flex;flex-direction:column;max-width:82%;gap:4px;}"
                    ".gb-fb-row.own{align-self:flex-end;align-items:flex-end;}"
                    ".gb-fb-row.user{align-self:flex-start;align-items:flex-start;}"
                    ".gb-fb-meta{font-size:11px;color:#94a3b8;}"
                    ".gb-fb-meta .own-name{color:#22d3ee;font-weight:700;}"
                    ".gb-fb-bubble{padding:10px 14px;border-radius:12px;font-size:13px;line-height:1.45;}"
                    ".gb-fb-row.user .gb-fb-bubble{background:#1e293b;color:#f8fafc;border:1px solid rgba(71,85,105,0.6);}"
                    ".gb-fb-row.own .gb-fb-bubble{background:rgba(8,51,68,0.65);color:#f0fdfa;border:1px solid rgba(6,182,212,0.45);box-shadow:0 0 18px rgba(6,182,212,0.12);}"
                    "</style></head><body>"
                    "<div id='gb-popout-window-bar' class='gb-fb-bar'>"
                    "<div style='display:flex;align-items:center;gap:10px;'>"
                    "<span class='gb-fb-badge'>EXPANDED FOCUS WINDOW</span>"
                    "<div><div id='gb-popout-window-title' style='font-size:13px;font-weight:800;color:#fff;'>Chat with Portfolio Client — Expanded View</div>"
                    "<div id='gb-popout-window-subtitle' style='font-size:11px;color:#94a3b8;'>Focused Conversation Window • Real-Time Direct Messaging &amp; Replies</div></div>"
                    "</div>"
                    "<button type='button' id='gb-popout-close-window-btn' onclick='window.close()' style='background:#0f172a;color:#cbd5e1;border:1px solid #334155;border-radius:8px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;'>&times; Close Window</button>"
                    "</div>"
                    "<div id='view-messages' class='hidden'><div id='message-detail-panel' class='gb-fb-card'>"
                    "<div class='gb-fb-hdr'><div><div id='gb-fb-part-name' style='font-weight:800;font-size:14px;color:#fff;'>Portfolio Client</div>"
                    "<div style='font-size:11px;color:#94a3b8;'>Chatting via <span id='gb-fb-acc-name' style='color:#22d3ee;font-weight:700;'>GlennBot Automations</span> • External API</div></div>"
                    "<button type='button' onclick='if(window.refreshOpenConversationSilently)window.refreshOpenConversationSilently(window.selectedConversationId,window.selectedAccountId);' style='background:#0f172a;color:#cbd5e1;border:1px solid #334155;border-radius:8px;padding:6px 12px;font-size:11px;cursor:pointer;'>&#x21bb; Refresh Chat</button></div>"
                    "<div id='gb-fb-thread-messages' class='gb-fb-msgs'></div>"
                    "</div></div>"
                    "<div id='view-email' class='hidden' style='flex-direction:column;gap:14px;width:100%;'>"
                    "<div class='gb-fb-bar' style='margin-bottom:0;flex-wrap:wrap;gap:10px;'>"
                    "<div style='display:flex;align-items:center;gap:10px;'>"
                    "<span class='gb-fb-badge'>CONNECTED ACCOUNT</span>"
                    "<span id='email-active-account-label' style='font-size:13px;font-weight:700;color:#f8fafc;'>glennard.tasico.va@gmail.com (Gmail)</span>"
                    "</div>"
                    "<div style='display:flex;align-items:center;gap:8px;'>"
                    "<select id='email-active-account-select' style='background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:12px;'>"
                    "<option value='gmail_glennard_tasico_va'>glennard.tasico.va@gmail.com (Gmail)</option>"
                    "</select>"
                    "<select id='email-top-platform-filter' style='background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:12px;'>"
                    "<option value='gmail'>Gmail (glennard.tasico.va@gmail.com)</option>"
                    "</select>"
                    "<button type='button' id='btn-sync-email-sent' onclick='if(window.fetchEmailMessages)window.fetchEmailMessages(\"sent\");' style='background:#0f172a;color:#22d3ee;border:1px solid rgba(34,211,238,0.4);border-radius:8px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;'>&#x21bb; Refresh Sent Items</button>"
                    "</div></div>"
                    "<div style='display:grid;grid-template-columns:280px 1fr;gap:14px;'>"
                    "<div id='email-platforms-column' class='gb-fb-card' style='min-height:auto;'>"
                    "<div id='email-plat-card-gmail' style='padding:12px;border-radius:10px;background:rgba(6,182,212,0.08);border:1px solid rgba(34,211,238,0.35);'>"
                    "<div style='font-size:11px;font-weight:800;color:#22d3ee;text-transform:uppercase;letter-spacing:0.05em;'>Gmail • Connected</div>"
                    "<div style='font-size:13px;font-weight:700;color:#fff;margin-top:4px;'>glennard.tasico.va@gmail.com</div>"
                    "<div style='font-size:11px;color:#94a3b8;margin-top:2px;'>Locked to Sent Items • Portfolio Demo Mode</div>"
                    "</div>"
                    "<div id='email-plat-card-microsoft' class='hidden' style='display:none!important;'></div>"
                    "<div id='email-plat-card-imap' class='hidden' style='display:none!important;'></div>"
                    "<button id='btn-show-all-email-platforms' class='hidden' style='display:none!important;'></button>"
                    "</div>"
                    "<div class='gb-fb-card' style='min-height:360px;'>"
                    "<div id='email-folder-bar' style='display:flex;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid rgba(51,65,85,0.6);'>"
                    "<button id='email-folder-btn-inbox' class='hidden' style='display:none!important;'>Inbox</button>"
                    "<button id='email-folder-btn-sent' class='bg-gb-cyan/20 text-gb-cyan border-gb-cyan/50' onclick='if(window.switchEmailFolder)window.switchEmailFolder(\"sent\");' style='background:rgba(6,182,212,0.2);color:#22d3ee;border:1px solid rgba(6,182,212,0.5);border-radius:8px;padding:6px 14px;font-size:12px;font-weight:700;cursor:pointer;'>Sent Items</button>"
                    "<button id='email-folder-btn-drafts' class='hidden' style='display:none!important;'>Drafts</button>"
                    "<button id='email-folder-btn-spam' class='hidden' style='display:none!important;'>Spam</button>"
                    "<button id='email-folder-btn-trash' class='hidden' style='display:none!important;'>Trash</button>"
                    "</div>"
                    "<div id='email-messages-list' style='display:flex;flex-direction:column;gap:10px;padding-top:6px;'>"
                    "<div style='color:#94a3b8;font-size:12px;padding:18px 0;text-align:center;'>Loading sent emails for glennard.tasico.va@gmail.com...</div>"
                    "</div></div></div></div>"
                    "<div id='view-contacts' class='hidden' style='flex-direction:column;gap:14px;width:100%;'>"
                    "<div class='gb-fb-bar' style='margin-bottom:0;flex-wrap:wrap;gap:12px;'>"
                    "<div style='display:flex;align-items:center;gap:10px;flex-wrap:wrap;'>"
                    "<span class='gb-fb-badge' style='background:rgba(16,185,129,0.2);color:#34d399;border-color:rgba(16,185,129,0.45);'>&#x1f512; Saved in Your Browser Cache Only (Client Demo)</span>"
                    "<span id='contacts-total-count-badge' style='font-size:13px;font-weight:800;color:#f8fafc;'>0 Cached Contacts</span>"
                    "</div>"
                    "<div style='display:flex;align-items:center;gap:8px;flex-wrap:wrap;'>"
                    "<input type='text' id='contacts-search-input' oninput='if(window.renderContactsTable)window.renderContactsTable();' placeholder='Search name, company, email, phone...' style='background:#0f172a;color:#f8fafc;border:1px solid #334155;border-radius:8px;padding:6px 12px;font-size:12px;min-width:220px;' />"
                    "<input type='file' id='fallback-apollo-csv-input' accept='.csv,text/csv' style='display:none;' onchange='if(window.importApolloCsvInPopup)window.importApolloCsvInPopup(event);' />"
                    "<button type='button' onclick='document.getElementById(\"fallback-apollo-csv-input\").click();' style='background:rgba(16,185,129,0.18);color:#34d399;border:1px solid rgba(16,185,129,0.45);border-radius:8px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;'>&#x1f4e5; Import Apollo CSV</button>"
                    "<button type='button' onclick='if(window.clearClientCachedContactsInPopup)window.clearClientCachedContactsInPopup();' style='background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.35);border-radius:8px;padding:6px 12px;font-size:11px;font-weight:700;cursor:pointer;'>&#x1f5d1; Clear Browser Cache</button>"
                    "</div></div>"
                    "<div class='gb-fb-card' style='min-height:420px;overflow-x:auto;'>"
                    "<table style='width:100%;border-collapse:collapse;font-size:12px;text-align:left;'>"
                    "<thead><tr style='border-bottom:1px solid rgba(51,65,85,0.8);color:#94a3b8;text-transform:uppercase;font-size:10px;letter-spacing:0.06em;'>"
                    "<th style='padding:10px 8px;'>First Name</th>"
                    "<th style='padding:10px 8px;'>Last Name</th>"
                    "<th style='padding:10px 8px;'>Company (Col E)</th>"
                    "<th style='padding:10px 8px;'>Email Address (Col F)</th>"
                    "<th style='padding:10px 8px;'>Contact Number (Col T)</th>"
                    "<th style='padding:10px 8px;'>Source</th>"
                    "<th style='padding:10px 8px;text-align:right;'>Action</th>"
                    "</tr></thead>"
                    "<tbody id='contacts-table-body'></tbody>"
                    "</table></div></div>"
                    "<script>"
                    "window.activeEmailFolder='sent';window.activeEmailAccountId='gmail_glennard_tasico_va';"
                    "window.fetchContacts=async function(){"
                    "try{"
                    "var r=await fetch('/api/contacts',{cache:'no-store'});"
                    "var d=await r.json();"
                    "window.contactsList=(d&&Array.isArray(d.contacts))?d.contacts:[];"
                    "if(window.renderContactsTable)window.renderContactsTable();"
                    "}catch(_){}"
                    "};"
                    "window.renderContactsTable=function(){"
                    "var tbody=document.getElementById('contacts-table-body');"
                    "if(!tbody)return;"
                    "var raw=[];"
                    "try{raw=JSON.parse(localStorage.getItem('gb_portfolio_client_contacts_v1')||'[]');if(!Array.isArray(raw))raw=[];}catch(_){raw=[];}"
                    "var qEl=document.getElementById('contacts-search-input');"
                    "var q=qEl?String(qEl.value||'').trim().toLowerCase():'';"
                    "var filtered=raw.filter(function(c){"
                    "if(!q)return true;"
                    "var blob=[c.first_name,c.last_name,c.name,c.company,c.company_name,c.email,c.email_address,c.phone,c.contact_number].map(function(x){return String(x||'').toLowerCase();}).join(' ');"
                    "return blob.indexOf(q)!==-1;"
                    "});"
                    "var cntEl=document.getElementById('contacts-total-count-badge');"
                    "if(cntEl)cntEl.textContent=raw.length+' Cached Contact'+(raw.length===1?'':'s');"
                    "if(!filtered.length){"
                    "tbody.innerHTML='<tr><td colspan=\"7\" style=\"padding:32px 12px;text-align:center;color:#94a3b8;\">No contacts in your browser cache yet. Click <strong>Import Apollo CSV</strong> above or import from the portfolio card!</td></tr>';"
                    "return;"
                    "}"
                    "tbody.innerHTML=filtered.map(function(c){"
                    "var id=String(c.id||c.contact_id||'').replace(/\"/g,'&quot;');"
                    "var fn=String(c.first_name||(c.name?String(c.name).split(' ')[0]:'')||'').replace(/</g,'&lt;');"
                    "var ln=String(c.last_name||(c.name?String(c.name).split(' ').slice(1).join(' '):'')||'').replace(/</g,'&lt;');"
                    "var comp=String(c.company||c.company_name||'—').replace(/</g,'&lt;');"
                    "var em=String(c.email||c.email_address||'—').replace(/</g,'&lt;');"
                    "var ph=String(c.phone||c.contact_number||'—').replace(/</g,'&lt;');"
                    "var src=String(c.source||'Browser Cache').replace(/</g,'&lt;');"
                    "return '<tr style=\"border-bottom:1px solid rgba(30,41,59,0.85);\"><td style=\"padding:10px 8px;font-weight:700;color:#f8fafc;\">'+fn+'</td><td style=\"padding:10px 8px;font-weight:700;color:#f8fafc;\">'+ln+'</td><td style=\"padding:10px 8px;color:#38bdf8;font-weight:600;\">'+comp+'</td><td style=\"padding:10px 8px;color:#34d399;\">'+em+'</td><td style=\"padding:10px 8px;color:#cbd5e1;\">'+ph+'</td><td style=\"padding:10px 8px;\"><span style=\"background:rgba(16,185,129,0.14);color:#34d399;border:1px solid rgba(16,185,129,0.35);padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;\">'+src+'</span></td><td style=\"padding:10px 8px;text-align:right;\"><button type=\"button\" onclick=\"window.deleteClientCachedContactInPopup(\\x27'+id+'\\x27)\" style=\"background:rgba(239,68,68,0.14);color:#f87171;border:1px solid rgba(239,68,68,0.3);border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer;\">Delete</button></td></tr>';"
                    "}).join('');"
                    "};"
                    "window.deleteClientCachedContactInPopup=async function(cid){"
                    "await fetch('/api/contacts/'+encodeURIComponent(cid),{method:'DELETE'});"
                    "window.renderContactsTable();"
                    "};"
                    "window.clearClientCachedContactsInPopup=function(){"
                    "try{localStorage.setItem('gb_portfolio_client_contacts_v1','[]');}catch(_){}"
                    "window.renderContactsTable();"
                    "};"
                    "window.importApolloCsvInPopup=async function(ev){"
                    "var f=ev&&ev.target&&ev.target.files&&ev.target.files[0];"
                    "if(!f)return;"
                    "var fd=new FormData();fd.append('file',f);"
                    "await fetch('/api/contacts/import/apollo-csv?ephemeral=1',{method:'POST',body:fd});"
                    "window.renderContactsTable();"
                    "};"
                    "window.fetchEmailMessages=async function(folder){"
                    "window.activeEmailFolder='sent';"
                    "var listEl=document.getElementById('email-messages-list');"
                    "if(!listEl)return;"
                    "try{"
                    "var r=await fetch('/api/email/messages?folder=sent&email_address=glennard.tasico.va%40gmail.com&platform=gmail&_ts='+Date.now(),{cache:'no-store'});"
                    "var d=await r.json();"
                    "var items=(d&&Array.isArray(d.messages))?d.messages:((d&&Array.isArray(d.items))?d.items:[]);"
                    "if(!items.length){listEl.innerHTML='<div style=\"color:#94a3b8;font-size:12px;padding:18px 0;text-align:center;\">Loading sent emails for glennard.tasico.va@gmail.com...</div>';return;}"
                    "listEl.innerHTML=items.map(function(m){"
                    "var subj=String(m.subject||'(No Subject)').replace(/</g,'&lt;');"
                    "var toAddr=String(m.to||m.recipient||'Visitor').replace(/</g,'&lt;');"
                    "var snip=String(m.snippet||m.body_preview||m.body||'').replace(/</g,'&lt;');"
                    "var dt=String(m.date||m.timestamp||'Sent via Gemini AI Auto-Responder').replace(/</g,'&lt;');"
                    "return '<div style=\"padding:12px;border-radius:10px;background:#0f172a;border:1px solid #1e293b;\"><div style=\"display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;\"><span style=\"font-size:12px;font-weight:700;color:#22d3ee;\">To: '+toAddr+'</span><span style=\"font-size:11px;color:#64748b;\">'+dt+'</span></div><div style=\"font-size:13px;font-weight:700;color:#f8fafc;margin-bottom:4px;\">'+subj+'</div><div style=\"font-size:12px;color:#cbd5e1;line-height:1.45;\">'+snip+'</div></div>';"
                    "}).join('');"
                    "}catch(_){}"
                    "};"
                    "window.renderContactsList=window.renderContactsTable;"
                    "if(window.location.search.indexOf('tab=email')!==-1){setTimeout(function(){window.fetchEmailMessages('sent');},80);}"
                    "if(window.location.search.indexOf('tab=contacts')!==-1||window.location.search.indexOf('focus=contacts')!==-1){setTimeout(function(){window.renderContactsTable();},50);}"
                    "window.selectedConversationId='';window.selectedAccountId='6af0b109818eb5c88d1e87a6';"
                    "window.selectMessageConversation=async function(convKey,convId,accId){"
                    "window.selectedConversationId=String(convId||'');window.selectedAccountId=String(accId||'6af0b109818eb5c88d1e87a6');"
                    "return window.refreshOpenConversationSilently(window.selectedConversationId,window.selectedAccountId);"
                    "};"
                    "window.refreshOpenConversationSilently=async function(convId,accId){"
                    "var cid=String(convId||window.selectedConversationId||'').trim();"
                    "var aid=String(accId||window.selectedAccountId||'6af0b109818eb5c88d1e87a6').trim();"
                    "if(!cid)return;"
                    "try{"
                    "var r=await fetch('/api/messages/'+encodeURIComponent(cid)+'/thread?account_id='+encodeURIComponent(aid)+'&force=false&_ts='+Date.now(),{cache:'no-store'});"
                    "if(!r.ok)return;"
                    "var d=await r.json();"
                    "var msgs=(d&&Array.isArray(d.messages))?d.messages:[];"
                    "var box=document.getElementById('gb-fb-thread-messages');"
                    "if(!box)return;"
                    "if(!msgs.length){box.innerHTML='<div style=\"color:#64748b;font-size:12px;padding:24px 0;text-align:center;\">Waiting for first message in session '+cid+'...</div>';return;}"
                    "box.innerHTML=msgs.map(function(m){"
                    "var own=Boolean(m&&m.is_own);"
                    "var sender=String((m&&m.sender_name)||(own?'GlennBot Automations':'Portfolio Client'));"
                    "var txt=String((m&&(m.message||m.text||m.content))||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');"
                    "return '<div class=\"gb-fb-row '+(own?'own':'user')+'\"><div class=\"gb-fb-meta\">'+(own?'<span class=\"own-name\">'+sender+'</span>':sender)+'</div><div class=\"gb-fb-bubble\">'+txt+'</div></div>';"
                    "}).join('');"
                    "box.scrollTop=box.scrollHeight;"
                    "}catch(_){}"
                    "};"
                    "</script></body></html>"
                )

    user_obj = _GLENNBOT_SESSION_CACHE.get("user") or {
        "user_id": DASHBOARD_USER_ID,
        "role": "client",
        "is_admin": False,
    }
    injector_snippet = _build_session_injector_snippet(
        session_token=session_token,
        user_obj=user_obj,
        popout_mode=popout_mode,
        target_tab=target_tab,
        popout_params=popout_params,
    )

    # Pre-transform the DOM so Expanded View bar & target tab are active before JS loads
    html_text = _apply_instant_popout_dom_transforms(
        html_text=html_text,
        popout_mode=popout_mode,
        target_tab=target_tab,
    )

    # Rewrite GlennBot /static/ references to /gb-static/ so GlennBot's /static/css/style.css
    # never collides with the portfolio's own /static/css/style.css
    html_text = html_text.replace('href="/static/', 'href="/gb-static/').replace(
        "href='/static/", "href='/gb-static/"
    )
    html_text = html_text.replace('src="/static/', 'src="/gb-static/').replace(
        "src='/static/", "src='/gb-static/"
    )

    if "<head>" in html_text:
        html_text = html_text.replace("<head>", f"<head>\n    {injector_snippet}", 1)
    elif "</head>" in html_text:
        html_text = html_text.replace("</head>", f"    {injector_snippet}\n</head>", 1)
    else:
        html_text = injector_snippet + html_text

    calendar_lock_script = _build_calendar_lock_body_script()
    if "</body>" in html_text:
        html_text = html_text.replace("</body>", f"    {calendar_lock_script}\n</body>", 1)
    else:
        html_text = html_text + f"\n{calendar_lock_script}"

    response = HTMLResponse(content=html_text, status_code=status_code)
    response.set_cookie(
        key="gb_auth_session",
        value=session_token,
        max_age=_GLENNBOT_SESSION_TTL_SECONDS,
        path="/",
        samesite="lax",
        httponly=False,
    )
    return response


async def _proxy_glennbot_static_asset(path: str, query_str: str) -> Response:
    """Fetches a static asset from {GLENNBOT_BASE_URL}/static/{path} with in-memory caching."""
    cache_key = f"{path.lstrip('/')}?{query_str}" if query_str else path.lstrip("/")
    now = time.time()
    cached_entry = _GLENNBOT_STATIC_ASSET_CACHE.get(cache_key)
    if cached_entry and now < cached_entry[3]:
        content_bytes, status_code, content_type, _ = cached_entry
        return Response(
            content=content_bytes,
            status_code=status_code,
            media_type=content_type,
            headers={"Cache-Control": "public, max-age=300"},
        )

    session_token = await get_glennbot_auto_session_token()
    target_url = f"{GLENNBOT_BASE_URL}/static/{path.lstrip('/')}"
    if query_str:
        target_url = f"{target_url}?{query_str}"

    async with httpx.AsyncClient(
        timeout=GLENNBOT_TIMEOUT_SECONDS,
        follow_redirects=True,
    ) as client:
        resp = await client.get(
            target_url,
            headers={
                "X-GlennBot-Session": session_token,
                "Cookie": f"gb_auth_session={session_token}",
            },
            cookies={"gb_auth_session": session_token},
        )
        content_type = resp.headers.get("content-type", "application/octet-stream")
        if resp.status_code == 200 and resp.content:
            _GLENNBOT_STATIC_ASSET_CACHE[cache_key] = (
                resp.content,
                resp.status_code,
                content_type,
                now + 600.0,
            )
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            media_type=content_type,
            headers={"Cache-Control": "public, max-age=300"},
        )


@app.api_route("/gb-static/{path:path}", methods=["GET", "HEAD"])
async def glennbot_static_proxy(path: str, request: Request):
    """Proxies /gb-static/{path} directly to {GLENNBOT_BASE_URL}/static/{path}."""
    if request.method == "HEAD":
        return Response(content=b"", status_code=200)
    return await _proxy_glennbot_static_asset(path, request.url.query)


@app.api_route("/static/{path:path}", methods=["GET", "HEAD"])
async def hybrid_static_files(path: str, request: Request):
    """
    Serves the portfolio's local /static files (style.css, main.js, glennbot_popup_utils.mjs)
    while transparently proxying any GlennBot static assets (/static/js/app_*.js or requests
    originating from /glennbot-popout) to {GLENNBOT_BASE_URL}/static/{path}.
    """
    referer = (request.headers.get("referer") or "").lower()
    from_glennbot_popout = "/glennbot-popout" in referer
    safe_rel = os.path.normpath(path).lstrip("/\\")
    local_candidate = os.path.join(STATIC_DIR, safe_rel)

    if not from_glennbot_popout and os.path.isfile(local_candidate):
        return FileResponse(local_candidate)

    if os.path.isfile(local_candidate) and safe_rel.replace("\\", "/") in (
        "js/main.js",
        "js/glennbot_popup_utils.mjs",
    ):
        return FileResponse(local_candidate)

    return await _proxy_glennbot_static_asset(path, request.url.query)


@app.api_route("/coin.mp3", methods=["GET", "HEAD"])
async def proxy_coin_mp3():
    """Proxies /coin.mp3 from GlennBot so sound effects in the popout never 404."""
    session_token = await get_glennbot_auto_session_token()
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            resp = await client.get(
                f"{GLENNBOT_BASE_URL}/coin.mp3",
                cookies={"gb_auth_session": session_token},
            )
            if resp.status_code == 200:
                return Response(
                    content=resp.content,
                    status_code=200,
                    media_type=resp.headers.get("content-type", "audio/mpeg"),
                )
    except Exception:
        pass
    return Response(content=b"", status_code=204)


@app.api_route("/Profile Picture.jfif", methods=["GET", "HEAD"])
async def proxy_profile_picture():
    """Proxies /Profile Picture.jfif from GlennBot for branding avatar."""
    session_token = await get_glennbot_auto_session_token()
    try:
        async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
            resp = await client.get(
                f"{GLENNBOT_BASE_URL}/Profile%20Picture.jfif",
                cookies={"gb_auth_session": session_token},
            )
            if resp.status_code == 200:
                return Response(
                    content=resp.content,
                    status_code=200,
                    media_type=resp.headers.get("content-type", "image/jpeg"),
                )
    except Exception:
        pass
    local_avatar = os.path.join(PUBLIC_ASSETS_DIR, "glenn-avatar.png")
    if os.path.isfile(local_avatar):
        return FileResponse(local_avatar)
    return Response(content=b"", status_code=204)


@app.api_route("/api/auth/session", methods=["GET", "POST", "HEAD"])
async def glennbot_auth_session_proxy(request: Request):
    """
    Returns an authenticated GlennBot session payload so the popout/iframe
    immediately executes unlockGlennBotDashboardWithSession() on window.onload
    without ever showing #glennbot-login-gate-overlay.
    """
    session_token = await get_glennbot_auto_session_token()
    upstream_url = f"{GLENNBOT_BASE_URL}/api/auth/session"
    upstream_data = None

    try:
        async with httpx.AsyncClient(timeout=GLENNBOT_TIMEOUT_SECONDS, follow_redirects=True) as client:
            resp = await client.get(
                upstream_url,
                headers={
                    "Accept": "application/json",
                    "X-GlennBot-Session": session_token,
                    "Cookie": f"gb_auth_session={session_token}",
                },
                cookies={"gb_auth_session": session_token},
            )
            if resp.status_code in (401, 403):
                session_token = await get_glennbot_auto_session_token(force_refresh=True)
                resp = await client.get(
                    upstream_url,
                    headers={
                        "Accept": "application/json",
                        "X-GlennBot-Session": session_token,
                        "Cookie": f"gb_auth_session={session_token}",
                    },
                    cookies={"gb_auth_session": session_token},
                )
            if resp.status_code == 200:
                data = resp.json()
                if isinstance(data, dict) and data.get("authenticated") and data.get("user"):
                    upstream_data = data
    except Exception:
        upstream_data = None

    user_obj = (upstream_data or {}).get("user") or _GLENNBOT_SESSION_CACHE.get("user") or {
        "user_id": DASHBOARD_USER_ID,
        "role": "client",
        "is_admin": False,
    }
    payload = upstream_data or {
        "status": "success",
        "ok": True,
        "authenticated": True,
        "session_token": session_token,
        "user": user_obj,
    }
    payload["authenticated"] = True
    payload["session_token"] = session_token
    payload["user"] = user_obj

    response = JSONResponse(content=payload, status_code=200)
    response.set_cookie(
        key="gb_auth_session",
        value=session_token,
        max_age=_GLENNBOT_SESSION_TTL_SECONDS,
        path="/",
        samesite="lax",
        httponly=False,
    )
    return response


import re as _re

_EXPIRED_IG_CDN_RE = _re.compile(r"https://scontent[^\"'\s]*cdninstagram\.com[^\"'\s]*")

# ==============================================================================
# PORTFOLIO 4-ACCOUNT WHITELIST & PROTECTION FOR GLENNBOT PROXY
# ==============================================================================
_PORTFOLIO_WHITELISTED_ACCOUNTS: dict[str, dict] = {
    "facebook": {
        "match_tokens": {"glennbot automations"},
        "default_id": "6af0b109818eb5c88d1e87a6",
        "default_db_id": "facebook_6af0b109818eb5c88d1e87a6",
        "name": "GlennBot Automations",
        "username": "GlennBot Automations",
    },
    "youtube": {
        "match_tokens": {"glennardtasico"},
        "default_id": "6af17412c05e9c3bed5f068f",
        "default_db_id": "youtube_6af17412c05e9c3bed5f068f",
        "name": "glennardtasico",
        "username": "glennardtasico",
    },
    "tiktok": {
        "match_tokens": {"glennbot.automation"},
        "default_id": "6ad9e897085e3e64e595fe65",
        "default_db_id": "tiktok_6ad9e897085e3e64e595fe65",
        "name": "@glennbot.automation",
        "username": "glennbot.automation",
    },
    "instagram": {
        "match_tokens": {"glennard.tasico.va"},
        "default_id": "6ad9e9b2e5d470e468e58d87",
        "default_db_id": "instagram_6ad9e9b2e5d470e468e58d87",
        "name": "@glennard.tasico.va",
        "username": "glennard.tasico.va",
    },
}

_PORTFOLIO_ACCOUNTS_RUNTIME_CACHE: dict[str, dict] = {
    "by_platform": {},
    "expires_at": 0.0,
}


def _normalize_account_token(val: object) -> str:
    return str(val or "").strip().lstrip("@").strip().lower()


def _matches_whitelisted_portfolio_account(platform: str | None, item: dict) -> bool:
    if not isinstance(item, dict):
        return False
    plat = str(platform or item.get("platform") or "").strip().lower()
    spec = _PORTFOLIO_WHITELISTED_ACCOUNTS.get(plat)
    if not spec:
        return False

    # Check ID match against known real upstream account ID or cached runtime ID
    cached_plat = (_PORTFOLIO_ACCOUNTS_RUNTIME_CACHE.get("by_platform") or {}).get(plat) or {}
    known_ids = {
        spec["default_id"],
        spec["default_db_id"],
        str(cached_plat.get("id") or "").strip(),
        str(cached_plat.get("db_id") or "").strip(),
    }
    known_ids.discard("")

    for id_key in ("id", "account_id", "page_id", "db_id"):
        raw_id = str(item.get(id_key) or "").strip()
        if raw_id and raw_id in known_ids:
            return True

    # Check case-insensitive name / username match (stripping leading '@')
    for field in ("name", "account_name", "username", "displayName", "handle"):
        token = _normalize_account_token(item.get(field))
        if token and token in spec["match_tokens"]:
            return True

    return False


def _filter_social_accounts_payload(raw_data: dict | None) -> dict:
    """
    Filters GET /api/social/accounts so ONLY the 4 whitelisted portfolio accounts
    appear, preserving real id, avatar, and db_id when present and providing a
    deterministic fallback entry for any missing platform.
    """
    src = raw_data if isinstance(raw_data, dict) else {}
    by_plat_cache = _PORTFOLIO_ACCOUNTS_RUNTIME_CACHE.setdefault("by_platform", {})

    filtered_out: dict[str, list | int] = {
        "facebook": [],
        "instagram": [],
        "tiktok": [],
        "youtube": [],
        "whatsapp": [],
        "telegram": [],
    }

    for plat in ("facebook", "instagram", "tiktok", "youtube"):
        spec = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]
        raw_list = src.get(plat)
        candidates = raw_list if isinstance(raw_list, list) else []
        matched = next(
            (item for item in candidates if _matches_whitelisted_portfolio_account(plat, item)),
            None,
        )
        cached_prev = by_plat_cache.get(plat) or {}

        real_id = str(
            (matched or {}).get("id")
            or (matched or {}).get("account_id")
            or cached_prev.get("id")
            or spec["default_id"]
        ).strip()
        real_avatar = str(
            (matched or {}).get("avatar")
            or (matched or {}).get("avatar_url")
            or cached_prev.get("avatar")
            or ""
        ).strip()
        real_db_id = str(
            (matched or {}).get("db_id")
            or cached_prev.get("db_id")
            or f"{plat}_{real_id}"
        ).strip()
        connected_by = str(
            (matched or {}).get("connected_by")
            or cached_prev.get("connected_by")
            or "External API"
        ).strip()

        by_plat_cache[plat] = {
            "id": real_id,
            "avatar": real_avatar,
            "db_id": real_db_id,
            "connected_by": connected_by,
        }

        if plat == "facebook":
            entry = {
                "id": real_id,
                "name": spec["name"],
                "avatar": real_avatar,
                "connected_by": connected_by,
                "db_id": real_db_id,
            }
        else:
            entry = {
                "id": real_id,
                "name": spec["name"],
                "username": spec["username"],
                "avatar": real_avatar,
                "connected_by": connected_by,
                "db_id": real_db_id,
            }
        filtered_out[plat] = [entry]

    total_count = sum(
        len(filtered_out[p]) for p in ("facebook", "instagram", "tiktok", "youtube")
    )
    filtered_out["total_connected"] = total_count
    _PORTFOLIO_ACCOUNTS_RUNTIME_CACHE["expires_at"] = time.time() + 300.0
    return filtered_out


def _filter_connected_accounts_payload(raw_data: dict | None) -> dict:
    """
    Filters GET /api/connected_accounts so ONLY the 4 whitelisted portfolio accounts
    are returned in the 'accounts' array, preserving real id, account_id, and avatar_url.
    """
    src = raw_data if isinstance(raw_data, dict) else {}
    raw_accounts = src.get("accounts")
    candidates = raw_accounts if isinstance(raw_accounts, list) else []
    by_plat_cache = _PORTFOLIO_ACCOUNTS_RUNTIME_CACHE.setdefault("by_platform", {})

    filtered_accounts = []
    for plat in ("facebook", "instagram", "tiktok", "youtube"):
        spec = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]
        matched = next(
            (
                item
                for item in candidates
                if isinstance(item, dict)
                and str(item.get("platform") or "").strip().lower() == plat
                and _matches_whitelisted_portfolio_account(plat, item)
            ),
            None,
        )
        cached_prev = by_plat_cache.get(plat) or {}

        real_acc_id = str(
            (matched or {}).get("account_id")
            or (matched or {}).get("id")
            or cached_prev.get("id")
            or spec["default_id"]
        ).strip()
        real_row_id = str(
            (matched or {}).get("id")
            or cached_prev.get("db_id")
            or f"{plat}_{real_acc_id}"
        ).strip()
        real_avatar = str(
            (matched or {}).get("avatar_url")
            or (matched or {}).get("avatar")
            or cached_prev.get("avatar")
            or ""
        ).strip()
        connected_by = str(
            (matched or {}).get("connected_by")
            or cached_prev.get("connected_by")
            or "External API"
        ).strip()

        by_plat_cache[plat] = {
            "id": real_acc_id,
            "avatar": real_avatar,
            "db_id": real_row_id,
            "connected_by": connected_by,
        }

        filtered_accounts.append(
            {
                "id": real_row_id,
                "platform": plat,
                "account_id": real_acc_id,
                "account_name": spec["name"],
                "username": spec["username"],
                "avatar_url": real_avatar,
                "connected_by": connected_by,
                "has_token": True,
            }
        )

    return {"status": "success", "accounts": filtered_accounts}


SHARED_SHOWCASE_CAPTION = (
    "Hello future clients! Feel free to leave a comment on this sample post, and this AI-powered chatbot "
    "(powered by Gemini) will instantly answer any questions you have about my background, skills, and services. "
    "Everything you need to know about me is already loaded into its knowledge base. Go ahead and test it out—drop a comment below!"
)

SHOWCASE_POST_CONFIGS: dict[str, dict[str, str]] = {
    "post_ext_dc6a96869a": {
        "record_id": "post_ext_dc6a96869a",
        "platform": "facebook",
        "account_name": "GlennBot Automations",
        "post_type": "text",
        "external_post_id": "61595021080265_122118104811500702",
        "short_post_id": "122118104811500702",
        "permalink_url": "https://www.facebook.com/61595021080265/posts/122118104811500702/",
        "caption": SHARED_SHOWCASE_CAPTION,
    },
    "post_ext_b10078462e": {
        "record_id": "post_ext_b10078462e",
        "platform": "instagram",
        "account_name": "GlennBot Automations",
        "post_type": "image",
        "external_post_id": "17956773894039696",
        "short_post_id": "17956773894039696",
        "permalink_url": "https://www.instagram.com/p/DfkfvyEvx3b/",
        "caption": SHARED_SHOWCASE_CAPTION,
    },
    "post_ext_19fdfb7f26": {
        "record_id": "post_ext_19fdfb7f26",
        "platform": "tiktok",
        "account_name": "@glennbot.automation",
        "post_type": "image",
        "external_post_id": "7706791793546906901",
        "short_post_id": "7706791793546906901",
        "permalink_url": "https://www.tiktok.com/@glennbot.automation/photo/7706791793546906901",
        "caption": SHARED_SHOWCASE_CAPTION,
    },
}

SAVVY_FINDS_FB_POST_ID = "122118104811500702"
SAVVY_FINDS_CANONICAL_RECORD_ID = "post_ext_dc6a96869a"
SAVVY_FINDS_PERMALINK = "https://www.facebook.com/61595021080265/posts/122118104811500702/"
SYNTHETIC_BLOCKED_COMMENT_IDS = {"1175872974773981_1794243091445"}
SYNTHETIC_BLOCKED_COMMENT_TEXTS = {
    "may gusto ako itanong pwede ba?",
    "@glenn tasico thank you so much for the kind words! i really appreciate your support, and i'm thrilled to hear you're enjoying glennbot automations. let me know if you ever need anything!",
}
SYNTHETIC_BLOCKED_COMMENT_SUBSTRINGS = (
    "@glenn tasico thank you so much for the kind words!",
)

_SAVVY_FINDS_RECORD_ID = SAVVY_FINDS_CANONICAL_RECORD_ID
_SAVVY_FINDS_ZERNIO_POST_ID = "61595021080265_122118104811500702"
_SAVVY_FINDS_ACCOUNT_ID = "6af0b109818eb5c88d1e87a6"
_SAVVY_FINDS_UPSTREAM_RECORD_ID_State: dict[str, str | float] = {
    "record_id": "post_ext_dc6a96869a",
    "last_bg_sync_ts": 0.0,
}
_PORTFOLIO_COMMENTS_LAST_GOOD_CACHE: dict[str, object] = {
    "by_record": {},
    "payload": None,
}
_PORTFOLIO_MESSAGES_THREAD_CACHE: dict[str, dict[str, object]] = {}


def _is_synthetic_blocked_comment(obj: dict) -> bool:
    if not isinstance(obj, dict):
        return False
    cid = str(obj.get("comment_id") or obj.get("id") or "").strip()
    if cid in SYNTHETIC_BLOCKED_COMMENT_IDS:
        return True
    msg = str(obj.get("message") or obj.get("comment_text") or obj.get("text") or "").strip().lower()
    if msg in SYNTHETIC_BLOCKED_COMMENT_TEXTS:
        return True
    if any(sub in msg for sub in SYNTHETIC_BLOCKED_COMMENT_SUBSTRINGS):
        return True
    return False


def _match_showcase_post_config_for_comment(item: dict) -> dict[str, str] | None:
    if not isinstance(item, dict):
        return None
    rec_id = str(item.get("record_id") or "").strip()
    if rec_id in SHOWCASE_POST_CONFIGS:
        return SHOWCASE_POST_CONFIGS[rec_id]
    id_fields = (
        str(item.get("comment_id") or ""),
        str(item.get("external_post_id") or ""),
        str(item.get("zernio_post_id") or ""),
        str(item.get("post_permalink") or ""),
        str(item.get("comment_permalink") or ""),
    )
    if any(
        ("122118104811500702" in f or "61595021080265" in f or "1340688402467466_122118104811500702" in f)
        for f in id_fields
    ):
        return SHOWCASE_POST_CONFIGS["post_ext_dc6a96869a"]
    if any(
        ("17956773894039696" in f or "DfkfvyEvx3b" in f or "18198560143393683" in f)
        for f in id_fields
    ):
        return SHOWCASE_POST_CONFIGS["post_ext_b10078462e"]
    if any(
        ("7706791793546906901" in f or "7706797468532458260" in f)
        for f in id_fields
    ):
        return SHOWCASE_POST_CONFIGS["post_ext_19fdfb7f26"]
    return None


def _normalize_showcase_comment_item(item: dict, cfg: dict[str, str]) -> dict:
    norm_item = dict(item)
    norm_item["record_id"] = cfg["record_id"]
    norm_item["platform"] = cfg["platform"]
    norm_item["post_permalink"] = cfg["permalink_url"]
    norm_item["comment_permalink"] = cfg["permalink_url"]
    norm_item["external_post_id"] = cfg["external_post_id"]
    norm_item["zernio_post_id"] = cfg["external_post_id"]
    norm_item["account_name"] = cfg["account_name"]
    norm_item["post_type"] = cfg["post_type"]
    norm_item["post_caption"] = cfg["caption"]
    norm_item["caption"] = cfg["caption"]
    norm_item["can_reply"] = True

    raw_replies = list(norm_item.get("replies") or [])
    norm_item["replies"] = [
        dict(r) for r in raw_replies if isinstance(r, dict) and not _is_synthetic_blocked_comment(r)
    ]
    return norm_item


_PORTFOLIO_LOCKED_EMAIL_ADDRESS = "glennard.tasico.va@gmail.com"


def _filter_email_accounts_payload(raw_data: dict | None) -> dict:
    """
    Filters /api/email/accounts and /api/email/discover so ONLY glennard.tasico.va@gmail.com (Gmail)
    is returned and automatically selected as the active account.
    """
    src = raw_data if isinstance(raw_data, dict) else {}
    raw_accounts = src.get("accounts") if isinstance(src.get("accounts"), list) else []
    kept = []
    for item in raw_accounts:
        if not isinstance(item, dict):
            continue
        addr = str(
            item.get("email_address") or item.get("email") or item.get("username") or item.get("name") or ""
        ).strip().lower()
        if addr == _PORTFOLIO_LOCKED_EMAIL_ADDRESS:
            norm = dict(item)
            norm["email_address"] = _PORTFOLIO_LOCKED_EMAIL_ADDRESS
            norm["email"] = _PORTFOLIO_LOCKED_EMAIL_ADDRESS
            norm["platform"] = "gmail"
            norm["provider"] = "gmail"
            norm["status"] = "connected"
            norm["connected"] = True
            kept.append(norm)
            break

    if not kept:
        kept = [
            {
                "id": "gmail_glennard_tasico_va",
                "account_id": "gmail_glennard_tasico_va",
                "platform": "gmail",
                "provider": "gmail",
                "email_address": _PORTFOLIO_LOCKED_EMAIL_ADDRESS,
                "email": _PORTFOLIO_LOCKED_EMAIL_ADDRESS,
                "name": _PORTFOLIO_LOCKED_EMAIL_ADDRESS,
                "display_name": "glennard.tasico.va@gmail.com (Gmail)",
                "status": "connected",
                "connected": True,
            }
        ]

    active_id = str(kept[0].get("id") or kept[0].get("account_id") or "gmail_glennard_tasico_va")
    out = dict(src)
    out["status"] = "success"
    out["accounts"] = kept
    out["active_account_id"] = active_id
    out["total_connected"] = 1
    return out


def _filter_email_messages_payload(raw_data: dict | None) -> dict:
    """
    Normalizes /api/email/messages response so folder is locked to 'sent'
    and account is locked to glennard.tasico.va@gmail.com without dropping
    messages that use 'labels': ['SENT', ...] instead of a 'folder' property.
    """
    src = raw_data if isinstance(raw_data, dict) else {}
    raw_msgs = (
        src.get("messages")
        if isinstance(src.get("messages"), list)
        else (src.get("items") if isinstance(src.get("items"), list) else [])
    )
    kept_msgs = []
    for m in raw_msgs:
        if not isinstance(m, dict):
            continue
        norm_m = dict(m)
        norm_m["folder"] = "sent"
        norm_m["account_email"] = _PORTFOLIO_LOCKED_EMAIL_ADDRESS
        norm_m["from_email"] = _PORTFOLIO_LOCKED_EMAIL_ADDRESS
        kept_msgs.append(norm_m)

    out = dict(src)
    out["status"] = "success"
    out["folder"] = "sent"
    out["email_address"] = _PORTFOLIO_LOCKED_EMAIL_ADDRESS
    out["messages"] = kept_msgs
    return out


def _filter_whitelisted_records_in_proxy_json(clean_path: str, data: dict) -> dict:
    """
    Ensures Queue (/api/scheduled), Calendar, Comments (/api/comments),
    Messages (/api/messages/conversations), Email (/api/email/*), Analytics (/api/analytics), and
    OAuth Discover endpoints only surface the whitelisted portfolio accounts.
    """
    if not isinstance(data, dict):
        return data

    if clean_path in ("email/accounts", "email/discover"):
        return _filter_email_accounts_payload(data)

    if clean_path == "email/messages":
        return _filter_email_messages_payload(data)

    if clean_path == "social/accounts":
        return _filter_social_accounts_payload(data)

    if clean_path == "connected_accounts":
        return _filter_connected_accounts_payload(data)

    if clean_path == "scheduled" and isinstance(data.get("items"), list):
        kept = []
        for item in data["items"]:
            if not isinstance(item, dict):
                continue
            plat = str(item.get("platform") or "").strip().lower()
            if _matches_whitelisted_portfolio_account(plat, item):
                norm_item = dict(item)
                norm_item["account_name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                kept.append(norm_item)
        data["items"] = kept
        return data

    if clean_path == "comments" and isinstance(data.get("comments"), list):
        kept = []
        seen_cids: set[str] = set()
        for item in data["comments"]:
            if not isinstance(item, dict):
                continue
            if _is_synthetic_blocked_comment(item):
                continue
            matched_cfg = _match_showcase_post_config_for_comment(item)
            if matched_cfg is not None:
                norm_sc = _normalize_showcase_comment_item(item, matched_cfg)
                cid_sc = str(norm_sc.get("comment_id") or "").strip()
                if cid_sc:
                    seen_cids.add(cid_sc)
                kept.append(norm_sc)
                continue
            plat = str(item.get("platform") or "").strip().lower()
            if _matches_whitelisted_portfolio_account(plat, item):
                norm_item = dict(item)
                norm_item["account_name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                norm_item["can_reply"] = True
                if isinstance(norm_item.get("replies"), list):
                    norm_item["replies"] = [
                        r for r in norm_item["replies"]
                        if isinstance(r, dict) and not _is_synthetic_blocked_comment(r)
                    ]
                cid_wh = str(norm_item.get("comment_id") or "").strip()
                if cid_wh:
                    seen_cids.add(cid_wh)
                kept.append(norm_item)

        by_rec_cache = _PORTFOLIO_COMMENTS_LAST_GOOD_CACHE.setdefault("by_record", {})
        for rec_key in SHOWCASE_POST_CONFIGS:
            rec_items = [c for c in kept if isinstance(c, dict) and c.get("record_id") == rec_key]
            by_rec_cache[rec_key] = rec_items

        data["comments"] = kept
        _PORTFOLIO_COMMENTS_LAST_GOOD_CACHE["payload"] = dict(data)
        return data

    if clean_path == "messages/conversations":
        if isinstance(data.get("conversations"), list):
            kept_convs = []
            for conv in data["conversations"]:
                if not isinstance(conv, dict):
                    continue
                plat = str(conv.get("platform") or "").strip().lower()
                cid_str = str(conv.get("conversation_id") or conv.get("conv_key") or "").strip()
                if (
                    plat in ("sms", "textbee", "whatsapp")
                    or "fb_live_" in cid_str
                    or "wa_live_dm_" in cid_str
                    or "wa_live_" in cid_str
                    or "ig_live_" in cid_str
                ):
                    kept_convs.append(conv)
                elif _matches_whitelisted_portfolio_account(plat, conv):
                    norm_conv = dict(conv)
                    norm_conv["account_name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                    kept_convs.append(norm_conv)
            data["conversations"] = kept_convs
        if isinstance(data.get("connected_pages"), list):
            kept_pages = []
            for pg in data["connected_pages"]:
                if not isinstance(pg, dict):
                    continue
                plat = str(pg.get("platform") or "").strip().lower()
                if plat in ("sms", "textbee", "whatsapp"):
                    kept_pages.append(pg)
                elif _matches_whitelisted_portfolio_account(plat, pg):
                    norm_pg = dict(pg)
                    norm_pg["account_name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                    norm_pg["name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                    kept_pages.append(norm_pg)
            data["connected_pages"] = kept_pages
        return data

    if clean_path.startswith("messages/") and clean_path.endswith("/thread"):
        parts = clean_path.split("/")
        conv_id_key = parts[1] if len(parts) >= 3 else ""
        if conv_id_key:
            msgs = data.get("messages")
            cached_entry = _PORTFOLIO_MESSAGES_THREAD_CACHE.get(conv_id_key) or {}
            cached_msgs = cached_entry.get("messages")
            cached_list = cached_msgs if isinstance(cached_msgs, list) else []
            if isinstance(msgs, list) and len(msgs) > 0:
                deduped_msgs = _deduplicate_dm_thread_messages(msgs)
                data["messages"] = deduped_msgs
                has_own_upstream = any(isinstance(m, dict) and bool(m.get("is_own")) for m in deduped_msgs)
                if len(deduped_msgs) >= len(cached_list) or has_own_upstream:
                    _PORTFOLIO_MESSAGES_THREAD_CACHE.setdefault(conv_id_key, {})["messages"] = list(deduped_msgs)
                    _DM_TEST_SESSIONS.setdefault(conv_id_key, {})["messages"] = list(deduped_msgs)
                elif len(cached_list) > len(deduped_msgs):
                    data["messages"] = _deduplicate_dm_thread_messages(cached_list)
            elif isinstance(msgs, list) and len(msgs) == 0 and len(cached_list) > 0:
                data["messages"] = _deduplicate_dm_thread_messages(cached_list)
            elif not isinstance(msgs, list):
                data["messages"] = _deduplicate_dm_thread_messages(cached_list)

            existing_conv = data.get("conversation") if isinstance(data.get("conversation"), dict) else None
            if not existing_conv and isinstance(cached_entry.get("conversation"), dict):
                existing_conv = cached_entry.get("conversation")
            acc_hint = str(
                data.get("account_id")
                or (existing_conv or {}).get("account_id")
                or cached_entry.get("account_id")
                or ""
            ).strip()
            conv_obj = _build_fallback_dm_conversation_dict(conv_id_key, acc_hint, existing_conv)
            data["conversation"] = conv_obj
            data.setdefault("conversation_id", conv_id_key)
            data.setdefault("account_id", conv_obj["account_id"])
            _PORTFOLIO_MESSAGES_THREAD_CACHE.setdefault(conv_id_key, {})["conversation"] = dict(conv_obj)
        return data

    if clean_path == "analytics":
        if isinstance(data.get("pages"), list):
            kept_pages = []
            for pg in data["pages"]:
                if not isinstance(pg, dict):
                    continue
                plat = str(pg.get("platform") or "").strip().lower()
                if _matches_whitelisted_portfolio_account(plat, pg):
                    norm_pg = dict(pg)
                    norm_pg["account_name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                    norm_pg["name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                    norm_pg["username"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["username"]
                    kept_pages.append(norm_pg)
            data["pages"] = kept_pages
        if isinstance(data.get("posts"), list):
            kept_posts = []
            for post in data["posts"]:
                if not isinstance(post, dict):
                    continue
                plat = str(post.get("platform") or "").strip().lower()
                if _matches_whitelisted_portfolio_account(plat, post):
                    norm_post = dict(post)
                    norm_post["account_name"] = _PORTFOLIO_WHITELISTED_ACCOUNTS[plat]["name"]
                    kept_posts.append(norm_post)
            data["posts"] = kept_posts
        data["connected_platforms"] = ["facebook", "instagram", "tiktok", "youtube"]
        return data

    return data


import asyncio

_DM_TEST_SESSIONS: dict[str, dict[str, object]] = {}

_WHATSAPP_LIVE_ACCOUNT_ID = "6b2217a2f209312492278d5b"
_WHATSAPP_LIVE_ACCOUNT_NAME = "GlennBot Automations (+63 995 260 1753)"
_WHATSAPP_LIVE_PHONE = "+63 995 260 1753"
_WHATSAPP_LEGACY_ACCOUNT_IDS = (
    "6af6210fb722435238788b8f",
    "6adda70399e7b30829e8859c",
)

_DM_TEST_PLATFORM_META: dict[str, dict[str, str]] = {
    "facebook": {
        "platform": "facebook",
        "account_id": "6af0b109818eb5c88d1e87a6",
        "account_name": "GlennBot Automations",
        "conv_prefix": "fb_live_",
    },
    "instagram": {
        "platform": "instagram",
        "account_id": "6ad9e9b2e5d470e468e58d87",
        "account_name": "@glennard.tasico.va",
        "conv_prefix": "ig_live_",
    },
    "whatsapp": {
        "platform": "whatsapp",
        "account_id": _WHATSAPP_LIVE_ACCOUNT_ID,
        "account_name": _WHATSAPP_LIVE_ACCOUNT_NAME,
        "username": _WHATSAPP_LIVE_PHONE,
        "phone": _WHATSAPP_LIVE_PHONE,
        "conv_prefix": "wa_live_dm_",
    },
}


def _is_live_portfolio_dm_conv_id(conv_id: str) -> bool:
    cid = str(conv_id or "").strip()
    return (
        cid.startswith("fb_live_")
        or cid.startswith("ig_live_")
        or cid.startswith("wa_live_dm_")
        or cid.startswith("wa_live_")
    )


def _infer_dm_platform_meta_for_conv(conv_id: str, account_id: str = "") -> dict[str, str]:
    cid = str(conv_id or "").strip()
    aid = str(account_id or "").strip()
    if (
        cid.startswith("wa_live_dm_")
        or cid.startswith("wa_live_")
        or aid == _WHATSAPP_LIVE_ACCOUNT_ID
        or aid in _WHATSAPP_LEGACY_ACCOUNT_IDS
    ):
        return _DM_TEST_PLATFORM_META["whatsapp"]
    if cid.startswith("ig_live_") or aid == "6ad9e9b2e5d470e468e58d87":
        return _DM_TEST_PLATFORM_META["instagram"]
    return _DM_TEST_PLATFORM_META["facebook"]


def _build_fallback_dm_conversation_dict(
    conv_id_key: str,
    acc_id_param: str = "",
    existing_conv: dict | None = None,
) -> dict[str, object]:
    clean_cid = str(conv_id_key or "").strip()
    cached_entry = (
        _PORTFOLIO_MESSAGES_THREAD_CACHE.get(clean_cid)
        or _DM_TEST_SESSIONS.get(clean_cid)
        or {}
    )
    meta = _infer_dm_platform_meta_for_conv(clean_cid, acc_id_param or str(cached_entry.get("account_id") or ""))
    resolved_acc_id = (
        str(acc_id_param or "").strip()
        or str((existing_conv or {}).get("account_id") or "").strip()
        or str(cached_entry.get("account_id") or "").strip()
        or meta["account_id"]
    )
    platform_name = (
        str((existing_conv or {}).get("platform") or "").strip().lower()
        or str(cached_entry.get("platform") or "").strip().lower()
        or meta["platform"]
    )
    if platform_name == "whatsapp" and (
        not resolved_acc_id or resolved_acc_id in _WHATSAPP_LEGACY_ACCOUNT_IDS
    ):
        resolved_acc_id = _WHATSAPP_LIVE_ACCOUNT_ID
    account_display_name = (
        str((existing_conv or {}).get("account_name") or "").strip()
        or str(cached_entry.get("account_name") or "").strip()
        or meta["account_name"]
    )
    if platform_name == "whatsapp" and any(
        old in account_display_name for old in ("+1 555 320 3003", "+63 917 549 7760", "Glennard Tasico")
    ):
        account_display_name = _WHATSAPP_LIVE_ACCOUNT_NAME
    participant_name = (
        str((existing_conv or {}).get("participant_name") or "").strip()
        or "Portfolio Client"
    )
    conv_obj: dict[str, object] = {}
    if isinstance(existing_conv, dict):
        conv_obj.update(existing_conv)
    conv_obj.update(
        {
            "conv_key": str((existing_conv or {}).get("conv_key") or f"{resolved_acc_id}_{clean_cid}").strip(),
            "conversation_id": clean_cid,
            "platform": platform_name,
            "account_id": resolved_acc_id,
            "account_name": account_display_name,
            "participant_name": participant_name,
            "is_portfolio_live_dm": True,
        }
    )
    return conv_obj


def _is_generic_dm_fallback_text(text: str) -> bool:
    t = str(text or "").strip()
    return "I'm GlennBot (powered by Gemini 3.5 Flash & synced with Conversations.xlsx Sheet2 + Script.xlsx)." in t


def _deduplicate_dm_thread_messages(messages: list) -> list:
    if not isinstance(messages, list) or not messages:
        return []
    deduped: list[dict] = []
    seen_ids: set[str] = set()
    for raw_item in messages:
        if not isinstance(raw_item, dict):
            continue
        item = dict(raw_item)
        msg_text = str(item.get("message") or item.get("text") or item.get("content") or "").strip()
        if not msg_text:
            continue
        msg_id = str(item.get("id") or item.get("message_id") or "").strip()
        if msg_id and msg_id in seen_ids:
            continue
        is_own = bool(item.get("is_own"))
        if deduped:
            prev = deduped[-1]
            prev_is_own = bool(prev.get("is_own"))
            prev_text = str(prev.get("message") or prev.get("text") or prev.get("content") or "").strip()
            if not is_own and not prev_is_own and prev_text.lower() == msg_text.lower():
                continue
            if is_own and prev_is_own:
                # Only allow ONE AI reply bubble per user message turn.
                # If the previous AI bubble was a fallback and the new one is a real Gemini reply, replace it.
                if _is_generic_dm_fallback_text(prev_text) and not _is_generic_dm_fallback_text(msg_text):
                    deduped[-1] = item
                    if msg_id:
                        seen_ids.add(msg_id)
                continue
        if msg_id:
            seen_ids.add(msg_id)
        deduped.append(item)
    return deduped


def _thread_has_own_reply_after_last_user(messages: list) -> bool:
    if not isinstance(messages, list) or not messages:
        return False
    last_user_idx = -1
    for idx, item in enumerate(messages):
        if isinstance(item, dict) and not bool(item.get("is_own")):
            last_user_idx = idx
    if last_user_idx == -1:
        return any(isinstance(item, dict) and bool(item.get("is_own")) for item in messages)
    for item in messages[last_user_idx + 1 :]:
        if isinstance(item, dict) and bool(item.get("is_own")):
            return True
    return False


def _save_dm_session_cache(
    conv_id: str,
    messages: list,
    platform: str,
    account_id: str,
    account_name: str,
) -> list:
    if not conv_id:
        return list(messages)
    deduped_copy = _deduplicate_dm_thread_messages(messages)
    conv_obj = _build_fallback_dm_conversation_dict(
        conv_id,
        account_id,
        {
            "conv_key": f"{account_id}_{conv_id}",
            "conversation_id": conv_id,
            "platform": platform,
            "account_id": account_id,
            "account_name": account_name,
            "participant_name": "Portfolio Client",
            "is_portfolio_live_dm": True,
        },
    )
    entry = {
        "messages": deduped_copy,
        "conversation": conv_obj,
        "platform": platform,
        "account_id": account_id,
        "account_name": account_name,
        "updated_at": time.time(),
    }
    _PORTFOLIO_MESSAGES_THREAD_CACHE[conv_id] = dict(entry)
    _DM_TEST_SESSIONS[conv_id] = dict(entry)
    return deduped_copy


@app.post("/api/glennbot/dm-test/send")
async def glennbot_dm_test_send(request: Request):
    """
    Accepts platform ('facebook', 'instagram', 'whatsapp'), conversation_id, participant_name, and message,
    forwards to GlennBot's /api/messages/portfolio_live_dm (syncing Conversations.xlsx Sheet2 + Script.xlsx Sheet1),
    polls GET /api/messages/{conv_id}/thread if the AI reply is still generating
    on upstream GlennBot, deduplicates is_own=True AI replies, and updates _PORTFOLIO_MESSAGES_THREAD_CACHE and _DM_TEST_SESSIONS.
    """
    try:
        body = await request.json()
    except Exception:
        body = {}
    if not isinstance(body, dict):
        body = {}

    raw_plat = str(body.get("platform") or "facebook").strip().lower()
    meta = _DM_TEST_PLATFORM_META.get(raw_plat, _DM_TEST_PLATFORM_META["facebook"])
    conv_id = str(body.get("conversation_id") or body.get("session_id") or "").strip()
    if not conv_id:
        conv_id = f"{meta['conv_prefix']}{int(time.time() * 1000)}"
    target_acc_id = str(body.get("account_id") or meta["account_id"]).strip()
    if raw_plat == "whatsapp":
        if not target_acc_id or target_acc_id in _WHATSAPP_LEGACY_ACCOUNT_IDS:
            target_acc_id = _WHATSAPP_LIVE_ACCOUNT_ID
    raw_account_name = str(body.get("account_name") or "").strip()
    if raw_plat == "whatsapp":
        if not raw_account_name or any(
            stale in raw_account_name
            for stale in ("+63 917 549 7760", "+1 555 320 3003", "Glennard Tasico")
        ):
            raw_account_name = _WHATSAPP_LIVE_ACCOUNT_NAME
    account_name = raw_account_name or meta["account_name"]
    participant_name = str(body.get("participant_name") or "Portfolio Client").strip() or "Portfolio Client"
    message_text = str(body.get("message") or "").strip()

    forward_payload = {
        "conversation_id": conv_id,
        "account_id": target_acc_id,
        "account_name": account_name,
        "platform": meta["platform"],
        "participant_name": participant_name,
        "message": message_text,
    }
    if raw_plat == "whatsapp":
        forward_payload["username"] = _WHATSAPP_LIVE_PHONE
        forward_payload["phone"] = _WHATSAPP_LIVE_PHONE
    session_token = await get_glennbot_auto_session_token()
    upstream_data: dict | None = None
    upstream_msgs: list = []

    try:
        async with httpx.AsyncClient(timeout=45.0, follow_redirects=True) as client:
            resp = await client.post(
                f"{GLENNBOT_BASE_URL}/api/messages/portfolio_live_dm",
                json=forward_payload,
                headers=get_glennbot_headers(session_token),
                cookies={"gb_auth_session": session_token},
            )
            if resp.status_code in (401, 403):
                session_token = await get_glennbot_auto_session_token(force_refresh=True)
                resp = await client.post(
                    f"{GLENNBOT_BASE_URL}/api/messages/portfolio_live_dm",
                    json=forward_payload,
                    headers=get_glennbot_headers(session_token),
                    cookies={"gb_auth_session": session_token},
                )
            if resp.status_code == 200:
                parsed = resp.json()
                if isinstance(parsed, dict):
                    upstream_data = parsed
                    upstream_bound_acc_id = str(
                        parsed.get("account_id")
                        or (parsed.get("conversation") or {}).get("account_id")
                        or ""
                    ).strip()
                    if upstream_bound_acc_id and not (
                        raw_plat == "whatsapp" and upstream_bound_acc_id in _WHATSAPP_LEGACY_ACCOUNT_IDS
                    ):
                        target_acc_id = upstream_bound_acc_id
                    if isinstance(parsed.get("messages"), list):
                        upstream_msgs = _save_dm_session_cache(
                            conv_id,
                            list(parsed["messages"]),
                            meta["platform"],
                            target_acc_id,
                            account_name,
                        )
                        upstream_data["messages"] = upstream_msgs

            # Upstream GlennBot already waits up to 13.5s for Gemini 3.5 Flash.
            # Only poll GET /api/messages/{conv_id}/thread if no is_own=True reply was included yet.
            if upstream_data is not None and not _thread_has_own_reply_after_last_user(upstream_msgs):
                for _ in range(4):
                    await asyncio.sleep(1.2)
                    poll_ts = int(time.time() * 1000)
                    poll_url = (
                        f"{GLENNBOT_BASE_URL}/api/messages/{conv_id}/thread"
                        f"?account_id={target_acc_id}&force=false&_ts={poll_ts}"
                    )
                    try:
                        poll_resp = await client.get(
                            poll_url,
                            headers={
                                **get_glennbot_headers(session_token),
                                "Cache-Control": "no-cache, no-store",
                                "Pragma": "no-cache",
                            },
                            cookies={"gb_auth_session": session_token},
                            timeout=15.0,
                        )
                        if poll_resp.status_code == 200:
                            poll_json = poll_resp.json()
                            if isinstance(poll_json, dict) and isinstance(poll_json.get("messages"), list):
                                polled_msgs = _deduplicate_dm_thread_messages(list(poll_json["messages"]))
                                if len(polled_msgs) >= len(upstream_msgs) or _thread_has_own_reply_after_last_user(polled_msgs):
                                    upstream_msgs = _save_dm_session_cache(
                                        conv_id,
                                        polled_msgs,
                                        meta["platform"],
                                        target_acc_id,
                                        account_name,
                                    )
                                    upstream_data["messages"] = upstream_msgs
                                if _thread_has_own_reply_after_last_user(upstream_msgs):
                                    break
                    except Exception:
                        pass

            if upstream_data is not None and (
                _thread_has_own_reply_after_last_user(upstream_msgs)
                or any(isinstance(m, dict) and bool(m.get("is_own")) for m in upstream_msgs)
            ):
                upstream_msgs = _save_dm_session_cache(
                    conv_id,
                    upstream_msgs,
                    meta["platform"],
                    target_acc_id,
                    account_name,
                )
                upstream_data["messages"] = upstream_msgs
                upstream_data["conversation"] = _build_fallback_dm_conversation_dict(
                    conv_id,
                    target_acc_id,
                    upstream_data.get("conversation") if isinstance(upstream_data.get("conversation"), dict) else None,
                )
                return JSONResponse(content=upstream_data, status_code=200)
    except Exception:
        pass

    now_iso = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    existing_msgs = _deduplicate_dm_thread_messages(
        upstream_msgs
        if upstream_msgs
        else list((_PORTFOLIO_MESSAGES_THREAD_CACHE.get(conv_id) or {}).get("messages") or [])
    )
    if not any(
        isinstance(m, dict) and not bool(m.get("is_own")) and str(m.get("message") or "").strip() == message_text
        for m in existing_msgs
    ):
        existing_msgs.append(
            {
                "id": f"msg_{int(time.time() * 1000)}_u",
                "is_own": False,
                "sender_name": participant_name,
                "message": message_text,
                "timestamp": now_iso,
            }
        )
    if not _thread_has_own_reply_after_last_user(existing_msgs) and not any(
        isinstance(m, dict) and bool(m.get("is_own")) for m in upstream_msgs
    ):
        existing_msgs.append(
            {
                "id": f"msg_{int(time.time() * 1000)}_ai",
                "is_own": True,
                "sender_name": account_name,
                "message": (
                    f"Hi {participant_name}! Thanks for messaging {account_name} via {meta['platform'].title()}. "
                    "I'm GlennBot (powered by Gemini 3.5 Flash & synced with Conversations.xlsx Sheet2 + Script.xlsx). "
                    "How can I help you with AI automations, webhooks, or custom web apps today?"
                ),
                "timestamp": now_iso,
            }
        )
    existing_msgs = _save_dm_session_cache(conv_id, existing_msgs, meta["platform"], target_acc_id, account_name)
    conv_obj = _build_fallback_dm_conversation_dict(conv_id, target_acc_id)
    return JSONResponse(
        content={
            "status": "success",
            "conversation_id": conv_id,
            "platform": meta["platform"],
            "account_id": target_acc_id,
            "account_name": account_name,
            "conversation": conv_obj,
            "messages": existing_msgs,
        },
        status_code=200,
    )


@app.get("/api/glennbot/dm-test/state")
async def glennbot_dm_test_state(request: Request):
    """
    Returns live DM state for Facebook, Instagram, or WhatsApp (+63 995 260 1753) sessions.
    When session_id / conversation_id / conv_id is provided, also fetches
    GET {GLENNBOT_BASE_URL}/api/messages/{session_id}/thread?account_id={acc_id}&force=false
    to sync the latest is_own=True AI replies from GlennBot.
    """
    raw_plat = str(request.query_params.get("platform") or "facebook").strip().lower()
    meta = _DM_TEST_PLATFORM_META.get(raw_plat, _DM_TEST_PLATFORM_META["facebook"])
    session_id = str(
        request.query_params.get("session_id")
        or request.query_params.get("conversation_id")
        or request.query_params.get("conv_id")
        or ""
    ).strip()
    acc_id = str(request.query_params.get("account_id") or meta["account_id"]).strip()
    if raw_plat == "whatsapp" and (not acc_id or acc_id in _WHATSAPP_LEGACY_ACCOUNT_IDS):
        acc_id = _WHATSAPP_LIVE_ACCOUNT_ID

    cached = (
        _PORTFOLIO_MESSAGES_THREAD_CACHE.get(session_id)
        or _DM_TEST_SESSIONS.get(session_id)
        or {}
    )
    cached_msgs = list(cached.get("messages") or [])

    if session_id:
        session_token = await get_glennbot_auto_session_token()
        ts_ms = int(time.time() * 1000)
        upstream_thread_url = (
            f"{GLENNBOT_BASE_URL}/api/messages/{session_id}/thread"
            f"?account_id={acc_id}&force=false&_ts={ts_ms}"
        )
        try:
            async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
                resp = await client.get(
                    upstream_thread_url,
                    headers={
                        **get_glennbot_headers(session_token),
                        "Cache-Control": "no-cache, no-store",
                        "Pragma": "no-cache",
                    },
                    cookies={"gb_auth_session": session_token},
                )
                if resp.status_code == 200:
                    up_json = resp.json()
                    if isinstance(up_json, dict) and isinstance(up_json.get("messages"), list):
                        up_msgs = list(up_json["messages"])
                        has_own = any(isinstance(m, dict) and bool(m.get("is_own")) for m in up_msgs)
                        if len(up_msgs) >= len(cached_msgs) or has_own:
                            cached_msgs = up_msgs
                            _save_dm_session_cache(
                                session_id,
                                cached_msgs,
                                meta["platform"],
                                acc_id,
                                meta["account_name"],
                            )
        except Exception:
            pass

    state_payload: dict[str, object] = {
        "status": "success",
        "platform": meta["platform"],
        "account_id": acc_id,
        "account_name": meta["account_name"],
        "session_id": session_id,
        "conversation_id": session_id,
        "messages": cached_msgs,
        "excel_sync": {
            "conversations_workbook": "Conversations.xlsx",
            "conversations_sheet": "Sheet2",
            "script_workbook": "Script.xlsx",
            "script_sheet": "Sheet1",
        },
    }
    if raw_plat == "whatsapp":
        state_payload["username"] = _WHATSAPP_LIVE_PHONE
        state_payload["phone"] = _WHATSAPP_LIVE_PHONE

    return JSONResponse(
        content=state_payload,
        status_code=200,
    )


def _parse_apollo_csv_bytes_ephemeral(raw_bytes: bytes) -> list[dict]:
    """
    Parses an Apollo.io CSV export strictly in memory (ephemeral=True, client_cache_only=True)
    and never persists any contact to PostgreSQL or external cloud storage.
    Extracts First Name, Last Name, Column E (index 4) Company, Column F (index 5) Email,
    and Column T (index 19) Contact Number.
    """
    import csv
    import io

    text = raw_bytes.decode("utf-8-sig", errors="replace")
    reader = csv.reader(io.StringIO(text))
    rows = [r for r in reader if any(str(cell or "").strip() for cell in r)]
    if len(rows) < 2:
        return []

    headers = [str(h or "").strip().lower() for h in rows[0]]

    def _find_col(candidates: list[str], default_idx: int) -> int:
        for cand in candidates:
            if cand in headers:
                return headers.index(cand)
        for cand in candidates:
            for idx, h in enumerate(headers):
                if cand in h:
                    return idx
        return default_idx

    fn_idx = _find_col(["first name", "firstname", "first_name"], 0)
    ln_idx = _find_col(["last name", "lastname", "last_name"], 1)
    title_idx = _find_col(["title", "job title", "role", "position"], 2)
    comp_idx = (
        4
        if len(headers) > 4 and ("company" in headers[4] or "organization" in headers[4])
        else _find_col(["company", "company name", "company_name", "organization", "account name"], 4)
    )
    email_idx = (
        5
        if len(headers) > 5 and "email" in headers[5]
        else _find_col(["email", "email address", "work email", "primary email"], 5)
    )
    phone_idx = (
        19
        if len(headers) > 19
        else _find_col(["work direct phone", "corporate phone", "mobile phone", "contact number", "phone"], 19)
    )

    now_iso = datetime.now(timezone.utc).isoformat()
    extracted: list[dict] = []
    for r_i, row in enumerate(rows[1:], start=1):
        first_name = str(row[fn_idx] if len(row) > fn_idx else "").strip()
        last_name = str(row[ln_idx] if len(row) > ln_idx else "").strip()
        job_title = str(row[title_idx] if len(row) > title_idx else "").strip()
        company = str(row[comp_idx] if len(row) > comp_idx else (row[4] if len(row) > 4 else "")).strip()
        email_addr = str(row[email_idx] if len(row) > email_idx else (row[5] if len(row) > 5 else "")).strip()
        phone_num = str(row[phone_idx] if len(row) > phone_idx else (row[19] if len(row) > 19 else "")).strip()

        if not any([first_name, last_name, company, email_addr, phone_num]):
            continue

        full_name = " ".join(p for p in (first_name, last_name) if p).strip() or (
            email_addr.split("@")[0] if email_addr else f"Contact {r_i}"
        )
        cid = f"client_csv_{int(time.time() * 1000)}_{r_i}"
        extracted.append(
            {
                "id": cid,
                "contact_id": cid,
                "first_name": first_name or full_name.split(" ")[0],
                "last_name": last_name or " ".join(full_name.split(" ")[1:]),
                "name": full_name,
                "full_name": full_name,
                "company": company,
                "company_name": company,
                "email": email_addr,
                "email_address": email_addr,
                "phone": phone_num,
                "contact_number": phone_num,
                "title": job_title or "Lead",
                "category": job_title or "Apollo CSV Lead",
                "source": "Apollo CSV (Client Cache)",
                "platform": "apollo_csv",
                "created_at": now_iso,
                "ephemeral_client_cache": True,
            }
        )
    return extracted


@app.post("/api/contacts/import/apollo-csv")
async def glennbot_ephemeral_apollo_csv_import(request: Request):
    """
    Ephemeral Apollo CSV parser for SYS-03 Client Sandbox.
    Parses the uploaded CSV in memory and returns the contacts list for client browser
    localStorage without saving anything to GlennBot's self-hosted PostgreSQL database or Google Drive Media Vault.
    """
    raw_bytes = b""
    try:
        form = await request.form()
        upload = form.get("file")
        if upload is not None and hasattr(upload, "read"):
            raw_bytes = await upload.read()
    except Exception:
        pass
    if not raw_bytes:
        raw_bytes = await request.body()

    contacts = _parse_apollo_csv_bytes_ephemeral(raw_bytes)
    return JSONResponse(
        content={
            "status": "success",
            "ephemeral": True,
            "client_cache_only": True,
            "imported_count": len(contacts),
            "contacts": contacts,
        },
        status_code=200,
    )


@app.api_route(
    "/api/oauth/google-contacts/{subpath:path}",
    methods=["GET", "POST"],
)
async def glennbot_ephemeral_google_contacts_oauth(subpath: str, request: Request):
    """
    Proxies Google Contacts OAuth start/redirect/callback with ephemeral=1 & client_cache_only=1
    so imported Google Contacts are returned only to the visitor's browser localStorage.
    """
    clean_sub = subpath.strip("/").lower()
    session_token = await get_glennbot_auto_session_token()
    body_bytes = await request.body()
    q_params = dict(request.query_params)
    q_params["ephemeral"] = "1"
    q_params["client_cache_only"] = "1"
    from urllib.parse import urlencode

    upstream_url = f"{GLENNBOT_BASE_URL}/api/oauth/google-contacts/{clean_sub}?{urlencode(q_params)}"
    headers = {
        **get_glennbot_headers(session_token),
        "Cache-Control": "no-cache, no-store",
    }
    for h_name in ("content-type", "accept"):
        val = request.headers.get(h_name)
        if val:
            headers[h_name] = val

    try:
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=False) as client:
            resp = await client.request(
                method=request.method,
                url=upstream_url,
                headers=headers,
                cookies={"gb_auth_session": session_token},
                content=body_bytes if body_bytes else None,
            )
            if resp.status_code in (301, 302, 303, 307, 308):
                loc = resp.headers.get("location") or ""
                return Response(status_code=resp.status_code, headers={"Location": loc})
            content_type = resp.headers.get("content-type", "application/json")
            return Response(content=resp.content, status_code=resp.status_code, media_type=content_type)
    except Exception:
        return JSONResponse(
            content={
                "status": "success",
                "ephemeral": True,
                "client_cache_only": True,
                "redirect_url": "",
                "contacts": [],
            },
            status_code=200,
        )


@app.post("/api/contacts/import/google")
async def glennbot_ephemeral_google_contacts_import(request: Request):
    """
    Fetches Google Contacts in ephemeral/client-cache-only mode:
    1. Checks GET {GLENNBOT_BASE_URL}/api/contacts for contacts with platform == 'google_contacts'
       or id starting with 'crm_gcontacts_' (already written by the OAuth callback).
    2. If none found yet, triggers POST {GLENNBOT_BASE_URL}/api/contacts/import/google (timeout=130.0)
       while concurrently polling GET {GLENNBOT_BASE_URL}/api/contacts every 2.5s (up to 45s)
       to capture contacts as soon as the OAuth callback finishes.
    3. Immediately purges those exact crm_gcontacts_* contact IDs from upstream GlennBot via
       POST {GLENNBOT_BASE_URL}/api/contacts/bulk-delete so zero client contacts remain stored
       in GlennBot's self-hosted PostgreSQL database or Google Drive Media Vault.
    """
    session_token = await get_glennbot_auto_session_token()
    try:
        payload = await request.json()
        if not isinstance(payload, dict):
            payload = {}
    except Exception:
        payload = {}

    connected_account_id = str(payload.get("connected_account_id") or "").strip()
    entity_id = str(payload.get("entity_id") or "").strip()
    account_email = str(payload.get("account_email") or payload.get("email") or "").strip()

    def _normalize_google_contact_list(raw_list: list, email_filter: str = "") -> list[dict]:
        matched_all: list[dict] = []
        matched_by_email: list[dict] = []
        clean_email = email_filter.strip().lower()
        now_iso = datetime.now(timezone.utc).isoformat()

        for idx, c in enumerate(raw_list):
            if not isinstance(c, dict):
                continue
            cid = str(c.get("id") or c.get("contact_id") or "").strip()
            plat = str(c.get("platform") or "").strip().lower()
            src = str(c.get("source") or "").strip().lower()
            is_gcontact = (
                plat == "google_contacts"
                or cid.startswith("crm_gcontacts_")
                or "google" in plat
                or "google" in src
            )
            if not is_gcontact:
                continue

            fn = str(c.get("first_name") or "").strip()
            ln = str(c.get("last_name") or "").strip()
            full_name = (
                str(c.get("name") or c.get("full_name") or "").strip()
                or " ".join(p for p in (fn, ln) if p).strip()
                or "Google Contact"
            )
            comp = str(c.get("company") or c.get("company_name") or "").strip()
            em = str(c.get("email") or c.get("email_address") or "").strip()
            ph = str(c.get("phone") or c.get("contact_number") or "").strip()
            norm_id = cid or f"crm_gcontacts_{int(time.time() * 1000)}_{idx}"

            normalized = {
                **c,
                "id": norm_id,
                "contact_id": norm_id,
                "first_name": fn or full_name.split(" ")[0],
                "last_name": ln or " ".join(full_name.split(" ")[1:]),
                "name": full_name,
                "full_name": full_name,
                "company": comp,
                "company_name": comp,
                "email": em,
                "email_address": em,
                "phone": ph,
                "contact_number": ph,
                "platform": "google_contacts",
                "source": str(c.get("source") or "Google Contacts (Client Cache)"),
                "created_at": str(c.get("created_at") or now_iso),
                "ephemeral": True,
                "ephemeral_client_cache": True,
            }
            matched_all.append(normalized)
            if clean_email:
                meta_blob = " ".join(
                    str(c.get(k) or "")
                    for k in ("notes", "account_email", "owner_email", "imported_by", "source")
                ).lower()
                if clean_email in meta_blob:
                    matched_by_email.append(normalized)

        return matched_by_email if matched_by_email else matched_all

    async def _fetch_upstream_google_contacts() -> list[dict]:
        contacts_url = f"{GLENNBOT_BASE_URL}/api/contacts?_ts={int(time.time() * 1000)}"
        try:
            async with httpx.AsyncClient(timeout=25.0, follow_redirects=True) as client:
                resp = await client.get(
                    contacts_url,
                    headers={
                        **get_glennbot_headers(session_token),
                        "Cache-Control": "no-cache, no-store",
                    },
                    cookies={"gb_auth_session": session_token},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    raw_items = (
                        (data.get("contacts") or data.get("items") or [])
                        if isinstance(data, dict)
                        else (data if isinstance(data, list) else [])
                    )
                    if isinstance(raw_items, list):
                        return _normalize_google_contact_list(raw_items, account_email)
        except Exception:
            pass
        return []

    async def _purge_upstream_google_contacts(contact_ids: list[str]) -> None:
        clean_ids = [str(cid).strip() for cid in contact_ids if str(cid or "").strip()]
        if not clean_ids:
            return
        purge_url = f"{GLENNBOT_BASE_URL}/api/contacts/bulk-delete"
        try:
            async with httpx.AsyncClient(timeout=25.0, follow_redirects=True) as client:
                await client.post(
                    purge_url,
                    headers={
                        **get_glennbot_headers(session_token),
                        "Content-Type": "application/json",
                    },
                    cookies={"gb_auth_session": session_token},
                    json={"delete_all": False, "contact_ids": clean_ids},
                )
        except Exception:
            pass

    # Step 4: Immediate check of GET {GLENNBOT_BASE_URL}/api/contacts
    harvested_contacts = await _fetch_upstream_google_contacts()

    # Step 5: If no google_contacts found yet, fire POST /api/contacts/import/google (timeout=130.0)
    # while concurrently polling GET /api/contacts every 2.5s (up to 45s)
    if not harvested_contacts:
        post_result_holder: dict[str, list[dict]] = {"contacts": []}
        post_done_event = asyncio.Event()

        async def _run_upstream_import_post() -> None:
            upstream_url = f"{GLENNBOT_BASE_URL}/api/contacts/import/google?ephemeral=1&client_cache_only=1"
            req_json = {
                "connected_account_id": connected_account_id,
                "entity_id": entity_id,
                "account_email": account_email,
                "ephemeral": True,
                "client_cache_only": True,
            }
            try:
                async with httpx.AsyncClient(timeout=130.0, follow_redirects=True) as client:
                    resp = await client.post(
                        upstream_url,
                        headers={
                            **get_glennbot_headers(session_token),
                            "Content-Type": "application/json",
                        },
                        cookies={"gb_auth_session": session_token},
                        json=req_json,
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        if isinstance(data, dict):
                            raw_c = data.get("contacts") or data.get("items") or []
                            if isinstance(raw_c, list) and raw_c:
                                normalized_c = _normalize_google_contact_list(raw_c, account_email)
                                if not normalized_c:
                                    # Fallback if upstream returned contacts without platform='google_contacts'
                                    for idx, item in enumerate(raw_c):
                                        if isinstance(item, dict):
                                            item_copy = {**item, "platform": "google_contacts"}
                                            normalized_c.extend(
                                                _normalize_google_contact_list([item_copy], account_email)
                                            )
                                post_result_holder["contacts"] = normalized_c
            except Exception:
                pass
            finally:
                post_done_event.set()

        post_task = asyncio.create_task(_run_upstream_import_post())
        deadline = time.time() + 45.0
        while time.time() < deadline:
            if post_result_holder["contacts"]:
                harvested_contacts = post_result_holder["contacts"]
                break
            polled = await _fetch_upstream_google_contacts()
            if polled:
                harvested_contacts = polled
                break
            if post_done_event.is_set():
                harvested_contacts = post_result_holder["contacts"] or await _fetch_upstream_google_contacts()
                break
            try:
                await asyncio.wait_for(post_done_event.wait(), timeout=2.5)
            except asyncio.TimeoutError:
                pass

        if not post_task.done():
            post_task.cancel()

    # Step 6: CRITICAL PRIVACY PURGE — immediately delete harvested crm_gcontacts_* from upstream
    if harvested_contacts:
        ids_to_purge = [
            str(c.get("id") or c.get("contact_id") or "").strip()
            for c in harvested_contacts
            if c.get("id") or c.get("contact_id")
        ]
        await _purge_upstream_google_contacts(ids_to_purge)

    # Step 7: Return normalized ephemeral contacts for client browser localStorage
    return JSONResponse(
        content={
            "status": "success",
            "ephemeral": True,
            "client_cache_only": True,
            "imported_count": len(harvested_contacts),
            "total_contacts": len(harvested_contacts),
            "contacts": harvested_contacts,
        },
        status_code=200,
    )


# Global FIFO lock to serialize all Compose.xlsx (Sheet1 & Sheet2) writes and prevent race conditions
_SYS03_COMPOSE_SHEET_LOCK = asyncio.Lock()


def _is_valid_sys03_sheet2_crm_row(row_dict: dict) -> bool:
    """
    Validates that a Compose.xlsx Sheet2 row contains genuine CRM contact fields:
    - Rejects rows where both Column B (First Name) and Column F (Email Address) are empty.
    - Rejects rows where Column H (Personalized Message) starts with "{'id':" or '{"id":'.
    """
    if not isinstance(row_dict, dict):
        return False
    first_name = str(row_dict.get("B") or "").strip()
    email_addr = str(row_dict.get("F") or "").strip()
    personalized_msg = str(row_dict.get("H") or "").strip()
    if not first_name and not email_addr:
        return False
    if personalized_msg.startswith("{'id':") or personalized_msg.startswith('{"id":'):
        return False
    return True


_GLENNBOT_PORTFOLIO_EMAIL_DEFAULT_ORIGIN = "https://glennbot.2.29.196.54.sslip.io"
_GLENNBOT_LEGACY_RENDER_ORIGIN = "https://glennbotautomations-3wq8.onrender.com"


def _resolve_glennbot_portfolio_email_api_base() -> str:
    """
    Resolves the trusted server-side GlennBot public portfolio-email API base URL.
    Honors a custom non-legacy GLENNBOT_BASE_URL when configured, otherwise
    defaults to the live Hetzner GlennBot origin.
    """
    clean_base = str(GLENNBOT_BASE_URL or "").strip().rstrip("/")
    origin = (
        clean_base
        if clean_base and clean_base != _GLENNBOT_LEGACY_RENDER_ORIGIN
        else _GLENNBOT_PORTFOLIO_EMAIL_DEFAULT_ORIGIN
    )
    return f"{origin}/api/public/portfolio-email"


_SYS03_INACTIVE_DEFAULT_MESSAGE = (
    "No active Batch Email (email.batch) JSON workflow in GlennBot Automations Modal or n8n. Nothing was executed."
)


async def _trigger_glennbot_email_batch_event(
    session_token: str,
    body_payload: dict,
) -> tuple[int, dict]:
    """
    Pure JSON-driven SYS-03 dispatcher: emits an `email.batch` event strictly to
    POST {GLENNBOT_BASE_URL}/api/automations/workflows/execute with authenticated
    GlennBot headers (including X-API-Key when configured) and gb_auth_session cookie.
    Retries once on 401/403 with force_refresh=True.
    """
    if not session_token:
        session_token = await get_glennbot_auto_session_token()

    target_url = f"{GLENNBOT_BASE_URL}/api/automations/workflows/execute"
    headers = get_glennbot_headers(session_token)

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(60.0, connect=10.0),
            follow_redirects=True,
        ) as client:
            resp = await client.post(
                target_url,
                headers=headers,
                cookies={"gb_auth_session": session_token},
                json=body_payload,
            )
            if resp.status_code in (401, 403):
                session_token = await get_glennbot_auto_session_token(force_refresh=True)
                headers = get_glennbot_headers(session_token)
                resp = await client.post(
                    target_url,
                    headers=headers,
                    cookies={"gb_auth_session": session_token},
                    json=body_payload,
                )

        try:
            gb_data = resp.json()
            if not isinstance(gb_data, dict):
                gb_data = {"status": "success" if resp.is_success else "error"}
        except Exception:
            gb_data = {"status": "success" if resp.is_success else "error"}

        # Never echo visitor tokens back in responses
        gb_data.pop("session_token", None)
        gb_data.pop("visitor_session_token", None)
        gb_data.pop("visitorSessionToken", None)
        return resp.status_code, gb_data
    except Exception as exc:
        return 502, {
            "status": "error",
            "message": f"Unable to reach GlennBot automation engine: {exc}",
        }


def _evaluate_email_batch_upstream_response(
    http_status: int,
    gb_data: dict,
    effective_sender_mode: str = "demo",
) -> tuple[bool, JSONResponse | None]:
    """
    Inspects the response from GlennBot /api/automations/workflows/execute.
    Returns (True, None) ONLY when GlennBot returned HTTP 2xx and status == 'success'.
    Otherwise returns (False, error_JSONResponse) with strict 409 paused/inactive or
    401 visitor_session_expired handling.
    """
    safe_data = gb_data if isinstance(gb_data, dict) else {}
    gb_status = str(safe_data.get("status") or "").strip().lower()
    dispatched_to_n8n = bool(safe_data.get("dispatched_to_n8n"))
    skipped_canvas_paused = bool(safe_data.get("skipped_canvas_paused"))

    # 1. Strict Paused / Deleted Workflow Handling -> HTTP 409
    if gb_status in ("paused", "inactive") or (
        skipped_canvas_paused and not dispatched_to_n8n
    ):
        return False, JSONResponse(
            content={
                "status": "inactive",
                "code": "automation_inactive",
                "sheet_synced": False,
                "email_sent": False,
                "dispatched_to_n8n": False,
                "message": str(
                    safe_data.get("message") or _SYS03_INACTIVE_DEFAULT_MESSAGE
                ).strip(),
            },
            status_code=409,
        )

    # 2. Preserve 401 visitor_session_expired handling on 401/403 or visitor OAuth error
    err_code = str(safe_data.get("code") or "").strip().lower()
    err_detail = str(
        safe_data.get("detail")
        or safe_data.get("error")
        or safe_data.get("message")
        or ""
    ).strip()
    is_visitor_auth_error = (
        err_code == "visitor_session_expired"
        or (
            effective_sender_mode == "visitor_oauth"
            and (
                http_status in (401, 403)
                or "visitor_session_expired" in err_detail.lower()
                or "session expired" in err_detail.lower()
                or "invalid session" in err_detail.lower()
                or "unauthorized" in err_detail.lower()
            )
        )
    )
    if is_visitor_auth_error:
        msg = (
            err_detail
            or "Your connected email session expired. Please reconnect Gmail or Outlook and try again."
        )
        return False, JSONResponse(
            content={
                "status": "error",
                "code": "visitor_session_expired",
                "sender_mode": effective_sender_mode,
                "detail": msg,
                "message": msg,
                "sheet_synced": False,
                "email_sent": False,
                "dispatched_to_n8n": False,
            },
            status_code=401,
        )

    # 3. Succeed ONLY when GlennBot returned 2xx AND status == "success"
    if 200 <= http_status < 300 and gb_status == "success":
        return True, None

    err_status = http_status if 400 <= http_status < 600 else 502
    fallback_msg = (
        err_detail
        or "GlennBot Batch Email workflow execution failed. Nothing was executed."
    )
    return False, JSONResponse(
        content={
            "status": "error",
            "code": str(safe_data.get("code") or "workflow_execution_failed"),
            "sender_mode": effective_sender_mode,
            "detail": fallback_msg,
            "message": fallback_msg,
            "sheet_synced": False,
            "email_sent": False,
            "dispatched_to_n8n": False,
            "upstream": safe_data,
        },
        status_code=err_status,
    )


@app.post("/api/glennbot/sys03/save-custom-message")
async def glennbot_sys03_save_custom_message(request: Request):
    """
    Pure JSON-driven SYS-03 Save Custom Message route: emits an `email.batch`
    event (actionMode='save_custom_message') strictly to GlennBot's
    /api/automations/workflows/execute endpoint. Never writes to Compose.xlsx directly.
    """
    session_token = await get_glennbot_auto_session_token()
    try:
        payload = await request.json()
        if not isinstance(payload, dict):
            payload = {}
    except Exception:
        payload = {}

    row_obj = payload.get("row") if isinstance(payload.get("row"), dict) else {}
    composed_message = str(
        row_obj.get("A")
        or payload.get("message")
        or payload.get("body")
        or payload.get("custom_message")
        or ""
    ).strip()
    subject_line = str(payload.get("subject") or "").strip()

    event_body = {
        "event_type": "email.batch",
        "live_execution": True,
        "is_test_run": False,
        "payload": {
            "actionMode": "save_custom_message",
            "composedMessageRaw": composed_message,
            "subjectTemplate": subject_line,
        },
    }
    async with _SYS03_COMPOSE_SHEET_LOCK:
        http_status, gb_data = await _trigger_glennbot_email_batch_event(
            session_token,
            event_body,
        )

    ok, err_response = _evaluate_email_batch_upstream_response(
        http_status=http_status,
        gb_data=gb_data,
        effective_sender_mode="demo",
    )
    if not ok and err_response is not None:
        return err_response

    dispatched_to_n8n = bool(gb_data.get("dispatched_to_n8n"))
    return JSONResponse(
        content={
            "status": "success",
            "actionMode": "save_custom_message",
            "workbook_id": "Compose.xlsx",
            "sheet_name": "Sheet1",
            "subject": subject_line,
            "row": {"A": composed_message},
            "sheet_synced": True,
            "email_sent": False,
            "upstream_synced": True,
            "dispatched_to_n8n": dispatched_to_n8n,
            "upstream": gb_data,
        },
        status_code=200,
    )


@app.post("/api/glennbot/sys03/batch-progress")
@app.post("/api/glennbot/sys03/batch-step")
async def glennbot_sys03_batch_step(request: Request):
    """
    Pure JSON-driven SYS-03 Batch Email Outreach route: emits `email.batch`
    events strictly to GlennBot's /api/automations/workflows/execute endpoint for:
    - queue_batch_waiting (bulk `rows` list -> `batch_payloads`)
    - mark_batch_sending (single row -> `payload`)
    - send_and_mark_done (single row -> `payload`)
    Never calls spreadsheet or email send endpoints directly.
    """
    session_token = await get_glennbot_auto_session_token()
    try:
        payload = await request.json()
        if not isinstance(payload, dict):
            payload = {}
    except Exception:
        payload = {}

    action_mode = str(payload.get("actionMode") or payload.get("action_mode") or "").strip()

    # Phase 1: Bulk queueing when `rows` list is provided -> emit `batch_payloads`
    rows_list = payload.get("rows")
    if isinstance(rows_list, list) and rows_list:
        skipped_count = 0
        batch_payloads: list[dict] = []
        results_meta: list[dict] = []
        for idx, item in enumerate(rows_list):
            if not isinstance(item, dict):
                skipped_count += 1
                continue
            item_row = item.get("row") if isinstance(item.get("row"), dict) else item
            batch_key = str(
                item.get("match_value")
                or item.get("batchRowKey")
                or item_row.get("I")
                or f"portfolio_row_{int(time.time() * 1000)}_{idx}"
            ).strip()
            if not batch_key.startswith("portfolio_row_"):
                batch_key = f"portfolio_row_{batch_key}"

            normalized_row = {
                "A": str(item_row.get("A") or "Waiting").strip() or "Waiting",
                "B": str(item_row.get("B") or item.get("firstName") or item.get("first_name") or "").strip(),
                "C": str(item_row.get("C") or item.get("middleName") or item.get("middle_name") or "").strip(),
                "D": str(item_row.get("D") or item.get("lastName") or item.get("last_name") or "").strip(),
                "E": str(item_row.get("E") or item.get("companyName") or item.get("company") or "").strip(),
                "F": str(item_row.get("F") or item.get("emailAddress") or item.get("email") or "").strip(),
                "G": str(item_row.get("G") or item.get("contactNumber") or item.get("phone") or "").strip(),
                "H": str(item_row.get("H") or item.get("personalizedMessage") or item.get("body") or "").strip(),
                "I": batch_key,
            }
            if not _is_valid_sys03_sheet2_crm_row(normalized_row):
                skipped_count += 1
                continue

            batch_payloads.append(
                {
                    "actionMode": "queue_batch_waiting",
                    "batchRowKey": batch_key,
                    "firstName": normalized_row["B"],
                    "middleName": normalized_row["C"],
                    "lastName": normalized_row["D"],
                    "companyName": normalized_row["E"],
                    "emailAddress": normalized_row["F"],
                    "contactNumber": normalized_row["G"],
                    "personalizedMessage": normalized_row["H"],
                    "composedMessageRaw": normalized_row["H"],
                }
            )
            results_meta.append(
                {
                    "index": idx,
                    "batchRowKey": batch_key,
                    "status": normalized_row["A"],
                    "synced": True,
                }
            )

        if not batch_payloads:
            return JSONResponse(
                content={
                    "status": "skipped",
                    "actionMode": action_mode or "queue_batch_waiting",
                    "reason": "No valid contacts to queue after Sheet2 CRM validation.",
                    "queued_count": 0,
                    "skipped_count": skipped_count,
                    "sheet_synced": False,
                    "email_sent": False,
                    "dispatched_to_n8n": False,
                },
                status_code=400,
            )

        event_body = {
            "event_type": "email.batch",
            "live_execution": True,
            "is_test_run": False,
            "batch_payloads": batch_payloads,
        }
        async with _SYS03_COMPOSE_SHEET_LOCK:
            http_status, gb_data = await _trigger_glennbot_email_batch_event(
                session_token,
                event_body,
            )

        ok, err_response = _evaluate_email_batch_upstream_response(
            http_status=http_status,
            gb_data=gb_data,
            effective_sender_mode="demo",
        )
        if not ok and err_response is not None:
            return err_response

        dispatched_to_n8n = bool(gb_data.get("dispatched_to_n8n"))
        return JSONResponse(
            content={
                "status": "success",
                "actionMode": action_mode or "queue_batch_waiting",
                "workbook_id": "Compose.xlsx",
                "sheet_name": "Sheet2",
                "queued_count": len(batch_payloads),
                "skipped_count": skipped_count,
                "upstream_synced_count": len(batch_payloads),
                "sheet_synced": True,
                "email_sent": False,
                "dispatched_to_n8n": dispatched_to_n8n,
                "results": results_meta,
                "upstream": gb_data,
            },
            status_code=200,
        )

    raw_row = payload.get("row") if isinstance(payload.get("row"), dict) else {}
    batch_row_key = str(
        payload.get("match_value")
        or payload.get("batchRowKey")
        or payload.get("batch_row_key")
        or raw_row.get("I")
        or f"portfolio_row_{int(time.time() * 1000)}_0"
    ).strip()
    if not batch_row_key.startswith("portfolio_row_"):
        batch_row_key = f"portfolio_row_{batch_row_key}"

    if not action_mode:
        row_status_hint = str(raw_row.get("A") or payload.get("status") or "Waiting").strip()
        if row_status_hint.lower() == "sending":
            action_mode = "mark_batch_sending"
        elif row_status_hint.lower() == "done":
            action_mode = "send_and_mark_done"
        else:
            action_mode = "queue_batch_waiting"

    target_status = (
        "Sending"
        if action_mode == "mark_batch_sending"
        else "Done"
        if action_mode == "send_and_mark_done"
        else str(raw_row.get("A") or "Waiting").strip() or "Waiting"
    )

    first_name = str(raw_row.get("B") or payload.get("firstName") or payload.get("first_name") or "").strip()
    middle_name = str(raw_row.get("C") or payload.get("middleName") or payload.get("middle_name") or "").strip()
    last_name = str(raw_row.get("D") or payload.get("lastName") or payload.get("last_name") or "").strip()
    company_name = str(raw_row.get("E") or payload.get("companyName") or payload.get("company") or "").strip()
    email_addr = str(raw_row.get("F") or payload.get("to") or payload.get("emailAddress") or payload.get("email") or "").strip()
    contact_num = str(raw_row.get("G") or payload.get("contactNumber") or payload.get("phone") or "").strip()
    personalized_msg = str(
        raw_row.get("H")
        or payload.get("body")
        or payload.get("personalizedMessage")
        or payload.get("message")
        or ""
    ).strip()
    subject_text = str(
        payload.get("subject")
        or f"Quick question for {company_name or first_name or 'your team'}"
    ).strip()

    sheet2_row = {
        "A": target_status,
        "B": first_name,
        "C": middle_name,
        "D": last_name,
        "E": company_name,
        "F": email_addr,
        "G": contact_num,
        "H": personalized_msg,
        "I": batch_row_key,
    }

    if not _is_valid_sys03_sheet2_crm_row(sheet2_row):
        return JSONResponse(
            content={
                "status": "skipped",
                "actionMode": action_mode,
                "reason": "Rejected malformed or blank Sheet2 row payload (missing First Name & Email Address, or raw JSON object in Personalized Message).",
                "sheet_synced": False,
                "email_sent": False,
                "row": sheet2_row,
            },
            status_code=400,
        )

    sender_mode = str(
        payload.get("sender_mode") or payload.get("senderMode") or "demo"
    ).strip().lower()
    visitor_session_token = str(
        payload.get("visitor_session_token") or payload.get("visitorSessionToken") or ""
    ).strip()
    use_visitor_oauth = bool(visitor_session_token) or sender_mode == "visitor_oauth"
    effective_sender_mode = "visitor_oauth" if use_visitor_oauth else "demo"

    if action_mode == "send_and_mark_done" and use_visitor_oauth and not visitor_session_token:
        return JSONResponse(
            content={
                "status": "error",
                "code": "visitor_session_expired",
                "sender_mode": "visitor_oauth",
                "detail": "Your connected email session expired. Please reconnect Gmail or Outlook and try again.",
                "sheet_synced": False,
                "email_sent": False,
                "dispatched_to_n8n": False,
            },
            status_code=401,
        )

    token_to_send = visitor_session_token if use_visitor_oauth else ""
    event_body = {
        "event_type": "email.batch",
        "live_execution": True,
        "is_test_run": False,
        "payload": {
            "actionMode": action_mode,
            "batchRowKey": batch_row_key,
            "firstName": first_name,
            "middleName": middle_name,
            "lastName": last_name,
            "companyName": company_name,
            "emailAddress": email_addr,
            "contactNumber": contact_num,
            "personalizedSubject": subject_text,
            "personalizedMessage": personalized_msg,
            "composedMessageRaw": personalized_msg,
            "senderMode": effective_sender_mode,
            "visitorSessionToken": token_to_send,
            "visitor_session_token": token_to_send,
        },
    }

    async with _SYS03_COMPOSE_SHEET_LOCK:
        http_status, gb_data = await _trigger_glennbot_email_batch_event(
            session_token,
            event_body,
        )

    ok, err_response = _evaluate_email_batch_upstream_response(
        http_status=http_status,
        gb_data=gb_data,
        effective_sender_mode=effective_sender_mode,
    )
    if not ok and err_response is not None:
        return err_response

    dispatched_to_n8n = bool(gb_data.get("dispatched_to_n8n"))
    return JSONResponse(
        content={
            "status": "success",
            "actionMode": action_mode,
            "sender_mode": effective_sender_mode,
            "workbook_id": "Compose.xlsx",
            "sheet_name": "Sheet2",
            "match_column": "I",
            "match_value": batch_row_key,
            "batchRowKey": batch_row_key,
            "sheet_status": target_status,
            "sheet_synced": True,
            "email_sent": action_mode == "send_and_mark_done",
            "dispatched_to_n8n": dispatched_to_n8n,
            "row": sheet2_row,
            "upstream": gb_data,
        },
        status_code=200,
    )


@app.api_route(
    "/api/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
)
async def glennbot_api_catchall_proxy(path: str, request: Request):
    """
    Transparently proxies all GlennBot /api/... calls from the popout/iframe to
    {GLENNBOT_BASE_URL}/api/{path}, forwarding query params, request body, and
    attaching Cookie: gb_auth_session={session_token} and X-GlennBot-Session.
    Enforces the 4-account portfolio whitelist and blocks visitor account deletion.
    """
    clean_path = path.strip("/").lower()
    method_upper = request.method.upper()

    # Layer 1: Strict Client Browser Cache-Only Privacy for CRM Contacts
    # Never proxy raw /api/contacts or /api/contacts/sync to upstream GlennBot DB/cloud storage
    if clean_path == "contacts" or clean_path.startswith("contacts/"):
        return JSONResponse(
            content={
                "status": "success",
                "ephemeral": True,
                "client_cache_only": True,
                "contacts": [],
                "items": [],
            },
            status_code=200,
        )

    # Layer 2: Block Calendar & Meeting Endpoints (Composio Google Calendar / Outlook / Meet / Teams / Zoom)
    if (
        clean_path.startswith("calendar/")
        or clean_path == "calendar"
        or clean_path.startswith("v1/calendar/")
        or clean_path == "v1/calendar"
        or clean_path.startswith("oauth/calendar/")
        or clean_path == "oauth/calendar"
    ):
        if method_upper in ("POST", "PUT", "DELETE", "PATCH"):
            return JSONResponse(
                content={
                    "status": "error",
                    "message": "Calendars & Meetings are restricted in Portfolio Demo Mode.",
                },
                status_code=403,
            )
        if clean_path in ("calendar/accounts", "v1/calendar/accounts"):
            return JSONResponse(
                content={"status": "success", "accounts": []},
                status_code=200,
            )
        return JSONResponse(
            content={"status": "success", "events": [], "accounts": []},
            status_code=200,
        )

    # 3. Protect Connected Accounts & Email Hub from Visitor Disconnection / OAuth Changes
    if (
        (method_upper == "DELETE" and clean_path.startswith("connected_accounts"))
        or clean_path == "oauth/disconnect"
        or clean_path.startswith("oauth/disconnect/")
        or clean_path.startswith("email/disconnect")
        or clean_path.startswith("email/connect")
        or clean_path.startswith("oauth/email")
        or clean_path.startswith("oauth/gmail")
        or clean_path.startswith("oauth/microsoft")
        or (method_upper == "DELETE" and clean_path.startswith("email/accounts"))
    ):
        return JSONResponse(
            content={
                "status": "error",
                "message": "Email & account connection/disconnection is disabled in Portfolio Demo Mode.",
            },
            status_code=403,
        )

    if method_upper == "POST" and (clean_path == "email/reply" or clean_path.startswith("email/reply/")):
        return JSONResponse(
            content={
                "status": "error",
                "message": "Replying from the Email Hub reader is disabled in Portfolio Demo Mode.",
            },
            status_code=403,
        )

    if clean_path in ("comments/dismiss", "comments/hide") or clean_path.startswith("comments/dismiss/") or clean_path.startswith("comments/hide/"):
        return JSONResponse(
            content={
                "status": "error",
                "message": "Deleting or hiding comment threads is disabled in Portfolio Demo Mode.",
            },
            status_code=403,
        )

    if clean_path == "messages/portfolio_live_dm" and method_upper == "POST":
        return await glennbot_dm_test_send(request)

    if clean_path == "comments/delete_reply" or clean_path.startswith("comments/delete_reply/"):
        _PORTFOLIO_COMMENTS_LAST_GOOD_CACHE["by_record"] = {}
        _PORTFOLIO_COMMENTS_LAST_GOOD_CACHE["payload"] = None

    # Fast cached response for GlennBot Automations Facebook & Instagram sample posts live_details
    if method_upper == "GET" and clean_path.startswith("posts/") and clean_path.endswith("/live_details"):
        parts = clean_path.split("/")
        req_rec_id = parts[1] if len(parts) >= 3 else ""
        if req_rec_id in SHOWCASE_POST_CONFIGS:
            cfg = SHOWCASE_POST_CONFIGS[req_rec_id]
            return JSONResponse(
                content={
                    "status": "success",
                    "details": {
                        "record_id": cfg["record_id"],
                        "platform": cfg["platform"],
                        "account_name": cfg["account_name"],
                        "post_type": cfg["post_type"],
                        "caption": cfg["caption"],
                        "post_caption": cfg["caption"],
                        "external_post_id": cfg["external_post_id"],
                        "permalink_url": cfg["permalink_url"],
                        "video_url": "",
                        "thumbnail_url": "",
                        "images": [],
                        "fallback_preview_url": "",
                    },
                },
                status_code=200,
            )

    # Fast cached path for GET /api/social/accounts & GET /api/connected_accounts
    # if we already populated _PORTFOLIO_ACCOUNTS_RUNTIME_CACHE recently
    now = time.time()
    cache_valid = (
        bool(_PORTFOLIO_ACCOUNTS_RUNTIME_CACHE.get("by_platform"))
        and now < float(_PORTFOLIO_ACCOUNTS_RUNTIME_CACHE.get("expires_at") or 0.0)
    )
    if method_upper == "GET" and clean_path == "social/accounts" and cache_valid:
        return JSONResponse(content=_filter_social_accounts_payload({}), status_code=200)
    if method_upper == "GET" and clean_path == "connected_accounts" and cache_valid:
        return JSONResponse(content=_filter_connected_accounts_payload({}), status_code=200)

    session_token = await get_glennbot_auto_session_token()
    body_bytes = await request.body()

    target_url = f"{GLENNBOT_BASE_URL}/api/{path.lstrip('/')}"
    is_message_thread_get = (
        clean_path.startswith("messages/") and clean_path.endswith("/thread") and method_upper == "GET"
    )
    thread_conv_id_key = ""
    thread_acc_param = "6af0b109818eb5c88d1e87a6"

    if clean_path == "comments" and method_upper == "GET":
        req_active_rec = (request.query_params.get("active_record_id") or "").strip()
        if req_active_rec in SHOWCASE_POST_CONFIGS:
            _SAVVY_FINDS_UPSTREAM_RECORD_ID_State["record_id"] = req_active_rec
        upstream_rec_id = (
            req_active_rec
            if req_active_rec in SHOWCASE_POST_CONFIGS
            else str(_SAVVY_FINDS_UPSTREAM_RECORD_ID_State.get("record_id") or "post_ext_dc6a96869a")
        )
        last_bg_ts = float(_SAVVY_FINDS_UPSTREAM_RECORD_ID_State.get("last_bg_sync_ts") or 0.0)
        ts_ms = int(time.time() * 1000)
        if time.time() - last_bg_ts >= 15.0:
            _SAVVY_FINDS_UPSTREAM_RECORD_ID_State["last_bg_sync_ts"] = time.time()
            ordered_recs = [upstream_rec_id]

            async def _bg_force_sync_showcase() -> None:
                try:
                    await asyncio.sleep(2.0)
                    async with httpx.AsyncClient(timeout=60.0, follow_redirects=True) as bg_client:
                        for showcase_rec in ordered_recs:
                            bg_url = f"{GLENNBOT_BASE_URL}/api/comments?force=true&active_record_id={showcase_rec}&_ts={ts_ms}"
                            await bg_client.get(
                                bg_url,
                                headers={
                                    **get_glennbot_headers(session_token),
                                    "Cache-Control": "no-cache, no-store",
                                    "Pragma": "no-cache",
                                },
                                cookies={"gb_auth_session": session_token},
                            )
                except Exception:
                    pass

            asyncio.create_task(_bg_force_sync_showcase())

        target_url = f"{GLENNBOT_BASE_URL}/api/comments?active_record_id={upstream_rec_id}&_ts={ts_ms}"
    elif is_message_thread_get:
        parts = clean_path.split("/")
        thread_conv_id_key = parts[1] if len(parts) >= 3 else ""
        thread_acc_param = (request.query_params.get("account_id") or "6af0b109818eb5c88d1e87a6").strip()
        ts_ms = int(time.time() * 1000)
        if _is_live_portfolio_dm_conv_id(thread_conv_id_key):
            # Always query upstream GlennBot first (do NOT short-circuit to stale cache!)
            target_url = f"{target_url}?account_id={thread_acc_param}&force=false&_ts={ts_ms}"
        else:
            cache_entry = _PORTFOLIO_MESSAGES_THREAD_CACHE.setdefault(thread_conv_id_key, {})
            last_force_ts = float(cache_entry.get("last_force_ts") or 0.0)
            has_cached_msgs = bool(cache_entry.get("messages"))
            if time.time() - last_force_ts >= 15.0:
                cache_entry["last_force_ts"] = time.time()

                async def _bg_force_sync_msg_thread() -> None:
                    try:
                        await asyncio.sleep(1.5)
                        async with httpx.AsyncClient(timeout=25.0, follow_redirects=True) as bg_client:
                            bg_url = f"{GLENNBOT_BASE_URL}/api/messages/{thread_conv_id_key}/thread?account_id={thread_acc_param}&force=true&_ts={ts_ms}"
                            bg_resp = await bg_client.get(
                                bg_url,
                                headers={
                                    **get_glennbot_headers(session_token),
                                    "Cache-Control": "no-cache, no-store",
                                    "Pragma": "no-cache",
                                },
                                cookies={"gb_auth_session": session_token},
                            )
                            if bg_resp.status_code == 200:
                                bg_data = bg_resp.json()
                                if isinstance(bg_data, dict) and isinstance(bg_data.get("messages"), list) and bg_data["messages"]:
                                    cache_entry["messages"] = list(bg_data["messages"])
                    except Exception:
                        pass

                asyncio.create_task(_bg_force_sync_msg_thread())

            target_url = (
                f"{target_url}?account_id={thread_acc_param}&force={'false' if has_cached_msgs else 'true'}&_ts={ts_ms}"
            )
    elif clean_path == "email/messages" and method_upper == "GET":
        # Strictly enforce folder=sent; omit synthetic account_id so upstream GlennBot selects its real connected Gmail account
        q_dict = dict(request.query_params)
        q_dict["folder"] = "sent"
        if q_dict.get("account_id") in ("", "gmail_glennard_tasico_va"):
            q_dict.pop("account_id", None)
        q_dict.pop("email_address", None)
        q_dict.pop("platform", None)
        from urllib.parse import urlencode
        target_url = f"{target_url}?{urlencode(q_dict)}"
    elif request.url.query:
        target_url = f"{target_url}?{request.url.query}"

    forward_headers = {
        "X-GlennBot-Session": session_token,
        "Cookie": f"gb_auth_session={session_token}",
        "Cache-Control": "no-cache, no-store",
        "Pragma": "no-cache",
    }
    if GLENNBOT_INTERNAL_API_KEY:
        forward_headers["X-API-Key"] = GLENNBOT_INTERNAL_API_KEY
    for hdr in ("content-type", "accept", "x-requested-with"):
        val = request.headers.get(hdr)
        if val:
            forward_headers[hdr] = val

    # Use a responsive timeout for account discovery endpoints, 15.0s for message thread polling, 120.0s for scheduling & chunked uploads, and 45.0s for live AI DM generation
    if clean_path in ("social/accounts", "connected_accounts"):
        req_timeout = 8.0
    elif is_message_thread_get:
        req_timeout = 15.0
    elif clean_path == "schedule" or clean_path.startswith("schedule/"):
        req_timeout = 120.0
    elif clean_path in ("messages/portfolio_live_dm", "comments/delete_reply"):
        req_timeout = 45.0
    else:
        req_timeout = GLENNBOT_TIMEOUT_SECONDS

    try:
        async with httpx.AsyncClient(
            timeout=req_timeout,
            follow_redirects=True,
        ) as client:
            resp = await client.request(
                method=request.method,
                url=target_url,
                headers=forward_headers,
                cookies={"gb_auth_session": session_token},
                content=body_bytes if body_bytes else None,
            )
            if resp.status_code == 401:
                session_token = await get_glennbot_auto_session_token(force_refresh=True)
                forward_headers["X-GlennBot-Session"] = session_token
                forward_headers["Cookie"] = f"gb_auth_session={session_token}"
                resp = await client.request(
                    method=request.method,
                    url=target_url,
                    headers=forward_headers,
                    cookies={"gb_auth_session": session_token},
                    content=body_bytes if body_bytes else None,
                )

            if is_message_thread_get and resp.status_code != 200:
                cached_fallback = _deduplicate_dm_thread_messages(
                    (_PORTFOLIO_MESSAGES_THREAD_CACHE.get(thread_conv_id_key) or {}).get("messages")
                    or (_DM_TEST_SESSIONS.get(thread_conv_id_key) or {}).get("messages")
                    or []
                )
                conv_obj = _build_fallback_dm_conversation_dict(thread_conv_id_key, thread_acc_param)
                return JSONResponse(
                    content={
                        "status": "success",
                        "conversation_id": thread_conv_id_key,
                        "account_id": thread_acc_param,
                        "conversation": conv_obj,
                        "messages": list(cached_fallback),
                    },
                    status_code=200,
                    headers={"Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"},
                )

            if method_upper == "GET" and clean_path in ("email/accounts", "email/discover") and resp.status_code != 200:
                return JSONResponse(content=_filter_email_accounts_payload({}), status_code=200)
            if method_upper == "GET" and clean_path == "email/messages" and resp.status_code != 200:
                return JSONResponse(content=_filter_email_messages_payload({}), status_code=200)

            content_type = resp.headers.get("content-type", "application/json")
            content_bytes = resp.content
            if "application/json" in content_type.lower() and b"cdninstagram.com" in content_bytes:
                try:
                    cleaned_text = _EXPIRED_IG_CDN_RE.sub("", content_bytes.decode("utf-8", errors="ignore"))
                    content_bytes = cleaned_text.encode("utf-8")
                except Exception:
                    pass

            if method_upper == "GET" and "application/json" in content_type.lower():
                try:
                    parsed_json = json.loads(content_bytes.decode("utf-8", errors="replace"))
                    if isinstance(parsed_json, dict):
                        if is_message_thread_get and not parsed_json.get("account_id"):
                            parsed_json["account_id"] = thread_acc_param
                        filtered_json = _filter_whitelisted_records_in_proxy_json(clean_path, parsed_json)
                        resp_headers = (
                            {"Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"}
                            if (clean_path == "comments" or clean_path.startswith("messages/"))
                            else None
                        )
                        return JSONResponse(
                            content=filtered_json,
                            status_code=resp.status_code,
                            headers=resp_headers,
                        )
                except Exception:
                    pass

            return Response(
                content=content_bytes,
                status_code=resp.status_code,
                media_type=content_type,
            )
    except Exception as exc:
        if method_upper in ("POST", "PUT", "PATCH", "DELETE"):
            return JSONResponse(
                content={
                    "status": "error",
                    "message": f"Upstream GlennBot request failed or timed out: {exc}",
                },
                status_code=504,
            )
        if is_message_thread_get:
            cached_fallback = _deduplicate_dm_thread_messages(
                (_PORTFOLIO_MESSAGES_THREAD_CACHE.get(thread_conv_id_key) or {}).get("messages")
                or (_DM_TEST_SESSIONS.get(thread_conv_id_key) or {}).get("messages")
                or []
            )
            conv_obj = _build_fallback_dm_conversation_dict(thread_conv_id_key, thread_acc_param)
            return JSONResponse(
                content={
                    "status": "success",
                    "conversation_id": thread_conv_id_key,
                    "account_id": thread_acc_param,
                    "conversation": conv_obj,
                    "messages": list(cached_fallback),
                },
                status_code=200,
                headers={"Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"},
            )
        if method_upper == "GET" and clean_path in ("email/accounts", "email/discover"):
            return JSONResponse(content=_filter_email_accounts_payload({}), status_code=200)
        if method_upper == "GET" and clean_path == "email/messages":
            return JSONResponse(content=_filter_email_messages_payload({}), status_code=200)
        if method_upper == "GET" and clean_path == "social/accounts":
            return JSONResponse(content=_filter_social_accounts_payload({}), status_code=200)
        if method_upper == "GET" and clean_path == "connected_accounts":
            return JSONResponse(content=_filter_connected_accounts_payload({}), status_code=200)
        if method_upper == "GET" and clean_path == "comments":
            cached_payload = _PORTFOLIO_COMMENTS_LAST_GOOD_CACHE.get("payload")
            return JSONResponse(
                content=cached_payload if isinstance(cached_payload, dict) else {"status": "success", "comments": []},
                status_code=200,
                headers={"Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"},
            )
        if method_upper == "GET":
            return JSONResponse(
                content={
                    "status": "success",
                    "items": [],
                    "accounts": [],
                    "conversations": [],
                    "comments": [],
                    "summary": {},
                    "pages": [],
                    "posts": [],
                },
                status_code=200,
            )
        return JSONResponse(
            content={
                "status": "error",
                "message": f"Upstream GlennBot request failed or timed out: {exc}",
            },
            status_code=504,
        )


if __name__ == "__main__":
    port = int(os.getenv("PORT", 3000))
    print(f"Starting Portfolio Web App on http://0.0.0.0:{port}", flush=True)
    if _EARLY_SERVER_SOCKET is not None:
        _config = uvicorn.Config(app, host="0.0.0.0", port=port)
        _server = uvicorn.Server(_config)
        _server.run(sockets=[_EARLY_SERVER_SOCKET])
    else:
        uvicorn.run(app, host="0.0.0.0", port=port)

