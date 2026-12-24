"""Browser checks against the static build. Run: python3 tools/check.py (after npm run build). Screenshots go to /tmp/shots."""
import functools, http.server, json, os, threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 4173), functools.partial(Quiet, directory="out"))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:4173/"; axe = open("node_modules/axe-core/axe.min.js").read(); report = {}; os.makedirs("/tmp/shots", exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for name, opts in [("desktop", dict(viewport={"width": 1280, "height": 800})), ("mobile", dict(viewport={"width": 375, "height": 740}, is_mobile=True, has_touch=True)),
                       ("tablet", dict(viewport={"width": 820, "height": 1100})), ("reduced", dict(viewport={"width": 1280, "height": 800}, reduced_motion="reduce"))]:
        ctx = b.new_context(**opts); page = ctx.new_page(); errors, external = [], []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None); page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: external.append(r.url) if not r.url.startswith(URL) and not r.url.startswith(("data:", "blob:")) else None)
        page.goto(URL, wait_until="load"); page.wait_for_timeout(6000); r = report[name] = {}
        r["canvas"] = page.locator(".hero canvas").count(); page.screenshot(path=f"/tmp/shots/{name}-hero.png")
        page.get_by_role("button", name="4. Alert").click(); page.locator(".replay").scroll_into_view_if_needed(); page.wait_for_timeout(5000); page.screenshot(path=f"/tmp/shots/{name}-replay.png")
        r["step"] = page.locator(".replay [role=status]").inner_text()[:30]
        r["broken_images"] = page.evaluate("Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().then(() => 0, () => 1) })).then(a => a.reduce((x, y) => x + y, 0))")
        r["overflow_px"] = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        r["dead_anchors"] = page.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a => a.getAttribute('href')).filter(h => !document.querySelector(h))")
        page.add_script_tag(content=axe); r["axe"] = page.evaluate("axe.run().then(r => r.violations.map(v => [v.id, v.nodes.length, v.nodes[0].target.join(' ')]))")
        page.evaluate("scrollTo({top:0,behavior:'instant'})"); page.wait_for_timeout(500); page.screenshot(path=f"/tmp/shots/{name}-full.png", full_page=True)
        r["cv"] = page.request.get(URL + "Rajul_Gupta_CV.pdf").status; r["errors"], r["external"] = errors[:4], external[:4]; ctx.close()
    b.close()
print(json.dumps(report))
