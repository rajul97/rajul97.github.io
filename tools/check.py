"""Browser checks against the static build. Run: python3 tools/check.py [url] (after npm run build). Screenshots go to /tmp/shots."""
import functools, http.server, json, os, sys, threading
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
        ctx = b.new_context(**opts); page = ctx.new_page(); page.set_default_timeout(60000); errors, external = [], []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None); page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: external.append(r.url) if not r.url.startswith(URL) and not r.url.startswith(("data:", "blob:")) else None)
        page.goto(URL, wait_until="load"); page.wait_for_timeout(7000 if name != "reduced" else 800)
        r = report[name] = {}; shot = lambda n: page.screenshot(path=f"/tmp/shots/{name}-{n}.png")
        def go(sel, wait=600): page.evaluate("s => document.querySelector(s).scrollIntoView({behavior:'instant'})", sel); page.wait_for_timeout(wait)
        r["hero_canvas"] = page.locator(".hero canvas").count(); shot("hero")
        go("#overview"); shot("overview"); go("#about"); shot("about")
        go(".world-stage", 7000 if name != "reduced" else 500); r["world_canvas"] = page.locator(".world canvas").count(); shot("world")
        for z in ("Server racks", "Analyst desk") if name == "desktop" else ("Network table",):
            page.locator(".world-list").get_by_role("button", name=z).click(); page.wait_for_timeout(5000 if name != "reduced" else 200); shot("zone-" + z.split()[0])
        r["zone_link"] = page.locator(".world-panel a").get_attribute("href")
        if name == "desktop":  # pick an object in the 3D scene itself
            page.get_by_role("button", name="Back to the room").click(); page.wait_for_timeout(5000)
            box = page.locator(".world canvas").bounding_box(); page.mouse.click(box["x"] + box["width"] * .5, box["y"] + box["height"] * .62); page.wait_for_timeout(2500)
            r["picked_in_3d"] = page.locator(".world-panel h3").all_inner_texts()
        go("#soc"); page.locator(".queue button").nth(1).click(); page.get_by_label("Status").select_option("Investigating")
        page.get_by_role("button", name="Decide first").click(); r["soc_verdict"] = page.locator(".verdict").inner_text()[:60]; shot("soc")
        page.get_by_role("group", name="Filter by severity").get_by_role("button", name="Medium").click(); r["soc_medium"] = page.locator(".queue li").count()
        go("#investigation"); shot("inv"); page.get_by_role("button", name="4. The alert").click(); go(".replay", 5000 if name != "reduced" else 300); shot("replay")
        go("#explorer"); counts = []
        for t in (1, 5, 10): page.get_by_label("Accounts threshold").fill(str(t)); counts.append(page.locator("table tbody tr").count())
        r["rows_at_threshold_1_5_10"] = counts; page.get_by_label("Accounts threshold").fill("5"); shot("explorer")
        go("#code"); page.locator(".parts button").nth(1).click(); r["code_highlight"] = page.locator(".ln.on").count(); shot("code")
        term = page.get_by_label("Terminal command")
        for c in ("help", "constructor", "<img src=x onerror=alert(1)>"): term.fill(c); term.press("Enter")
        r["terminal_injected_img"] = page.locator("[role=log] img").count(); r["terminal_last"] = page.locator("[role=log] p").last.inner_text()
        go("#projects"); shot("projects"); go("#skills"); page.get_by_role("button", name="Python", exact=True).last.click(); r["skill"] = page.locator(".skillmap article h3").inner_text(); shot("skills")
        go("#certifications"); page.locator(".front").nth(1).click(); page.wait_for_timeout(900); shot("certs"); go("#experience"); shot("experience"); go("#contact"); shot("contact")
        r["broken_images"] = page.evaluate("Promise.all([...document.images].map(i => { i.loading = 'eager'; return i.decode().then(() => 0, () => 1) })).then(a => a.reduce((x, y) => x + y, 0))")
        page.get_by_role("button", name="Sound", exact=True).click(); r["sound_on_at_open"] = page.locator("#sound-panel input[type=checkbox]:checked").count()
        r["audio_sources_before_click"] = page.locator("audio, video").count()
        page.get_by_label("Room ambience").check(); page.get_by_label("Interface sounds").check(); page.wait_for_timeout(2500)
        r["ambience_meter"] = page.locator(".meter span").evaluate("e => e.style.transform"); shot("sound")
        page.get_by_label("Volume").fill("0.7"); page.get_by_role("button", name="Play guided tour").click(); page.wait_for_timeout(300); page.get_by_role("button", name="Stop all").click()
        r["after_stop_all"] = page.locator("#sound-panel input[type=checkbox]:checked").count(); page.keyboard.press("Escape"); r["sound_closed_by_escape"] = page.locator("#sound-panel").count() == 0
        r["overflow_px"] = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        r["dead_anchors"] = page.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a => a.getAttribute('href')).filter(h => !document.querySelector(h))")
        page.add_script_tag(content=axe); r["axe"] = page.evaluate("axe.run().then(r => r.violations.map(v => [v.id, v.impact, v.nodes.length, v.nodes[0].target.join(' ')]))")
        r["cv_status"] = page.request.get(URL + "Rajul_Gupta_CV.pdf").status; r["errors"], r["external"] = errors[:4], external[:4]; ctx.close()
    b.close()
print(json.dumps(report, indent=1))
