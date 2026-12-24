"""Browser checks against the static build. Run: python3 tools/check.py (after npm run build)."""
import functools, http.server, json, threading
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

handler = functools.partial(Quiet, directory="out")
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 4173), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = "http://127.0.0.1:4173/"
axe = open("node_modules/axe-core/axe.min.js").read()
report = {}

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for name, opts in [("desktop", dict(viewport={"width": 1280, "height": 800})),
                       ("mobile", dict(viewport={"width": 375, "height": 740}, is_mobile=True, has_touch=True)),
                       ("reduced", dict(viewport={"width": 1280, "height": 800}, reduced_motion="reduce"))]:
        ctx = b.new_context(**opts)
        page = ctx.new_page()
        errors, external = [], []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: external.append(r.url) if not r.url.startswith(URL) and not r.url.startswith(("data:", "blob:")) else None)
        page.goto(URL, wait_until="networkidle")
        page.wait_for_timeout(2500)
        r = report[name] = {}
        r["canvas"] = page.locator("canvas").count()
        r["overflow_px"] = page.evaluate("document.documentElement.scrollWidth - innerWidth")
        page.screenshot(path=f"/tmp/{name}-top.png")
        if name != "reduced":
            for i in (2, 3, 4):
                page.evaluate(f"""(() => {{ const e = document.querySelector('[data-step="{i}"]');
                  scrollTo({{top: e.getBoundingClientRect().top + scrollY - innerHeight * {0.5 if name == 'desktop' else 0.62}, behavior: 'instant'}}) }})()""")
                page.wait_for_timeout(2500)
                page.screenshot(path=f"/tmp/{name}-step{i}.png")
                r[f"step{i}_label"] = page.locator(".stage-bar strong").inner_text()
        page.evaluate("document.querySelector('.shots').closest('article').scrollIntoView({behavior:'instant'})")
        page.wait_for_timeout(1200)
        page.screenshot(path=f"/tmp/{name}-projects.png")
        r["broken_images"] = page.evaluate("Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().then(() => 0, () => 1) })).then(a => a.reduce((x, y) => x + y, 0))")
        page.evaluate("document.querySelector('#lab').scrollIntoView({behavior:'instant'})")
        page.wait_for_timeout(500)
        page.screenshot(path=f"/tmp/{name}-lab.png")
        counts = []
        for t in (1, 5, 10):
            page.locator("input[type=range]").first.fill(str(t))
            counts.append(page.locator("table tbody tr").count())
        r["rows_at_threshold_1_5_10"] = counts
        term = page.get_by_label("Terminal command")
        for cmd in ("help", "constructor", "<img src=x onerror=alert(1)>"):
            term.fill(cmd); term.press("Enter")
        r["terminal_tail"] = page.locator("[role=log] p").all_inner_texts()[-4:]
        r["terminal_injected_img"] = page.locator("[role=log] img").count()
        page.get_by_role("button", name="Sound").click()
        r["sound_panel_box"] = page.locator("#sound-panel").bounding_box()
        r["header_height"] = page.locator("header").bounding_box()["height"]
        page.screenshot(path=f"/tmp/{name}-sound.png")
        r["sound_boxes_checked_on_open"] = page.locator("#sound-panel input[type=checkbox]:checked").count()
        page.get_by_label("Ambient tone").check(); page.get_by_label("Click sounds").check()
        page.get_by_role("button", name="Play introduction").click()
        page.keyboard.press("Escape")
        r["sound_closed_by_escape"] = page.locator("#sound-panel").count() == 0
        page.add_script_tag(content=axe)
        res = page.evaluate("axe.run().then(r => r.violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes[0].target.join(' ')]))")
        r["axe_violations"] = res
        r["cv_status"] = page.request.get(URL + "Rajul_Gupta_CV.pdf").status
        r["errors"], r["external_requests"] = errors, external
        ctx.close()
    b.close()
srv.shutdown()
print(json.dumps(report, indent=1))
