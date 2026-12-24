"""Investigation facility: models five zones, bakes the lighting into textures and exports one GLB.
Run: python3 blender/scripts/world.py [still samples] [bake samples]"""
import bpy, math, os, random, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "renders"); TEX = os.path.join(HERE, "..", "textures"); EXP = os.path.join(HERE, "..", "exports"); os.makedirs(EXP, exist_ok=True)
SS = int(sys.argv[1]) if len(sys.argv) > 1 else 48; BS = int(sys.argv[2]) if len(sys.argv) > 2 else 0
random.seed(4); D = bpy.data; O = bpy.ops
O.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.use_denoising = True; S.cycles.max_bounces = 5; S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.view_settings.exposure = .8
w = D.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.010, .012, .013, 1)
def mat(name, col, rough=.6, emit=0, metal=0):
    m = D.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*col, 1); b.inputs["Emission Strength"].default_value = emit
    return m
FLOOR, WALL, GRAPH, STEEL, WOOD, PAPER = mat("floor", (.050, .054, .055), .35), mat("wall", (.085, .09, .09), .8), mat("graph", (.03, .033, .034), .4), mat("steel", (.24, .25, .25), .35, 0, .3), mat("wood", (.16, .095, .055), .5), mat("paper", (.62, .60, .54), .8)
LIME, AMBER, WARM, WHITE = mat("lime", (.40, .80, .10), .5, 1.9), mat("amber", (1, .36, .04), .5, 2.6), mat("warm", (1, .74, .46), .5, 5), mat("white", (.85, .95, .88), .5, 2.4)
zones = {}; zone = "room"
def add(o, m, bev=0):
    o.data.materials.clear(); o.data.materials.append(m); zones.setdefault(zone, []).append(o)
    if bev: b = o.modifiers.new("b", "BEVEL"); b.width = bev; b.segments = 2; bpy.context.view_layer.objects.active = o; O.object.modifier_apply(modifier="b")
    return o
def box(loc, size, m, bev=0, rot=(0, 0, 0)):
    O.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; O.object.transform_apply(location=False, rotation=False, scale=True); return add(o, m, bev)
def cyl(loc, r, h, m, v=24, rot=(0, 0, 0), bev=0): O.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=v, location=loc, rotation=rot); return add(bpy.context.object, m, bev)
def ball(loc, r, m): O.mesh.primitive_uv_sphere_add(radius=r, segments=16, ring_count=10, location=loc); o = add(bpy.context.object, m); O.object.shade_smooth(); return o
def rod(a, b, r, m):
    from mathutils import Vector as V
    a, b = V(a), V(b); d = b - a; q = d.to_track_quat("Z", "Y").to_euler(); return cyl((a + b) / 2, r, d.length, m, 6, q)
screens = []
sm = D.materials.new("screens"); sm.use_nodes = True; b = sm.node_tree.nodes["Principled BSDF"]; ti = sm.node_tree.nodes.new("ShaderNodeTexImage"); ti.image = D.images.load(os.path.join(TEX, "screens.png")); sm.node_tree.links.new(ti.outputs[0], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 2.6; b.inputs["Base Color"].default_value = (0, 0, 0, 1)
def screen(loc, wd, ht, idx, rz=0, rx=90):
    e = (math.radians(rx), 0, math.radians(rz)); fw = (math.sin(e[2]), -math.cos(e[2]))
    box((loc[0] - fw[0] * .03, loc[1] - fw[1] * .03, loc[2]), (wd + .07, .05, ht + .07), GRAPH, .012, (math.radians(rx - 90), 0, e[2]))
    O.mesh.primitive_plane_add(size=1, location=(loc[0] + fw[0] * .008, loc[1] + fw[1] * .008, loc[2]), rotation=e); o = bpy.context.object; o.scale = (wd, ht, 1); O.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(sm); u0, v0 = (idx % 2) * .5, .5 - (idx // 2) * .5
    for l in o.data.uv_layers[0].data: l.uv = (u0 + l.uv[0] * .5, v0 + l.uv[1] * .5)
    screens.append(o)
def light(loc, power, size, col, tgt=None, kind="AREA"):
    l = D.lights.new("l", kind); l.energy = power; l.color = col
    if kind == "AREA": l.size = size
    if kind == "SPOT": l.spot_size = math.radians(size); l.spot_blend = .7; l.shadow_soft_size = .15
    o = D.objects.new("l", l); S.collection.objects.link(o); o.location = loc
    if tgt: e = D.objects.new("t", None); S.collection.objects.link(e); e.location = tgt; c = o.constraints.new("TRACK_TO"); c.target = e; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"

# ---------- room (x: -7..7, y: -4..5, back wall at y=5)
box((0, .5, -.05), (14, 9, .1), FLOOR)
box((0, 5.05, 2.1), (14, .1, 4.3), WALL); box((-7.05, .5, 2.1), (.1, 9, 4.3), WALL); box((7.05, .5, 2.1), (.1, 9, 4.3), WALL)
for x in (-6, -4, -2, 0, 2, 6): box((x, 4.95, 2.1), (.12, .12, 4.2), GRAPH, .02)
for x in (-3.5, 0, 3.5): box((x, .5, 4.1), (.18, 9, .22), GRAPH, .02); box((x, .5, 3.975), (.05, 7, .03), WHITE)
for z in (3.55, 3.75): cyl((0, 4.75, z), .05, 13.8, STEEL, 12, (0, math.radians(90), 0))
for x in range(-6, 7, 1): box((x, .5, .002), (.012, 9, .006), GRAPH)
for y in range(-3, 5): box((0, y, .002), (14, .012, .006), GRAPH)

zone = "servers"
for i in range(4):
    x = -6.1 + i * 1.02; y = 4.15
    box((x, y, 1.25), (.92, 1.1, 2.5), GRAPH, .02); box((x, y - .555, 1.25), (.80, .02, 2.36), STEEL)
    for r in range(13):
        z = .24 + r * .17; box((x, y - .575, z), (.74, .03, .13), GRAPH, .006)
        for c in range(6): box((x - .30 + c * .075, y - .594, z), (.045, .008, .07), STEEL)
        for c in range(3):
            hot = i == 2 and r == 7; box((x + .22 + c * .045, y - .596, z), (.022, .012, .022), AMBER if hot else LIME if random.random() < .72 else GRAPH)
    box((x, y, 2.56), (.7, .8, .06), STEEL)
for i in range(4): rod((-6.1 + i * 1.02, 4.3, 2.58), (-6.1 + i * 1.02, 4.7, 3.55), .03, GRAPH)

zone = "network"
cyl((0, .9, .42), .5, .84, GRAPH, 32, bev=.02); cyl((0, .9, .90), 1.35, .12, STEEL, 48, bev=.02); cyl((0, .9, .967), 1.22, .015, GRAPH, 48)
nodes = [(0, .9, 1.95, .13)] + [(math.cos(a) * r, .9 + math.sin(a) * r * .8, 1.45 + .42 * math.sin(a * 2.3 + r), .055 if i % 3 else .085) for i, (a, r) in enumerate([(k * .57 + .2, .62 + (k % 3) * .27) for k in range(14)])]
for i, n in enumerate(nodes): ball(n[:3], n[3], AMBER if i == 5 else LIME if i % 2 == 0 else WHITE)
for i in range(1, len(nodes)):
    rod(nodes[0][:3], nodes[i][:3], .008, AMBER if i == 5 else STEEL)
    if i > 1: rod(nodes[i - 1][:3], nodes[i][:3], .006, STEEL)
for i in range(1, len(nodes), 2): rod(nodes[i][:3], (nodes[i][0], nodes[i][1], .975), .004, LIME)

zone = "code"
box((4.7, 1.0, .74), (2.9, 1.1, .06), WOOD, .012)
for sx in (-1.3, 1.3):
    for sy in (-.45, .45): box((4.7 + sx, 1.0 + sy, .36), (.06, .06, .72), GRAPH)
for i, (dx, rz) in enumerate(((-.98, 22), (0, 0), (.98, -22))):
    yy = 1.32 - (abs(dx) * .17); screen((4.7 + dx, yy, 1.24), .92, .575, [0, 1, 2][i], rz); box((4.7 + dx, yy + .07, .92), (.06, .05, .34), GRAPH); box((4.7 + dx, yy + .05, .78), (.3, .2, .02), GRAPH)
box((4.6, .74, .785), (.62, .2, .025), GRAPH, .008)
for r in range(4):
    for c in range(14): box((4.33 + c * .041, .67 + r * .044, .802), (.034, .036, .012), STEEL)
box((5.1, .74, .785), (.07, .11, .03), GRAPH, .012); cyl((5.7, .82, .83), .05, .12, PAPER, 20); box((3.65, .8, .785), (.26, .36, .03), PAPER)
cyl((4.7, .02, .48), .27, .08, GRAPH, 24, bev=.02); cyl((4.7, .02, .24), .035, .42, STEEL, 12); box((4.7, -.24, .92), (.5, .07, .62), GRAPH, .03)
for a in range(5): rod((4.7, .02, .07), (4.7 + .3 * math.cos(a * 1.2566), .02 + .3 * math.sin(a * 1.2566), .04), .02, STEEL)

zone = "evidence"
box((-4.5, .3, .80), (2.5, 1.0, .06), STEEL, .012); box((-4.5, .3, .28), (2.35, .9, .03), STEEL)
for sx in (-1.15, 1.15):
    for sy in (-.42, .42): box((-4.5 + sx, .3 + sy, .39), (.05, .05, .78), GRAPH)
box((-5.25, .4, .92), (.62, .42, .18), GRAPH, .03); box((-5.25, .66, 1.12), (.62, .06, .40), GRAPH, .03, (math.radians(-14), 0, 0)); box((-5.25, .4, 1.013), (.52, .32, .01), PAPER)
for i in range(3): box((-5.42 + i * .17, .4, 1.03), (.11, .2, .03), STEEL, .008)
for i in range(3): box((-4.62 + i * .3, .12, .845), (.23, .3, .012), PAPER, 0, (0, 0, math.radians(-8 + i * 7))); box((-4.62 + i * .3, .20, .853), (.15, .05, .004), AMBER if i == 1 else GRAPH, 0, (0, 0, math.radians(-8 + i * 7)))
box((-3.75, .5, .85), (.44, .30, .02), GRAPH, .006); screen((-3.75, .69, 1.0), .42, .27, 1, 0, 78)
cyl((-4.5, .66, .85), .09, .03, GRAPH, 20); rod((-4.5, .66, .85), (-4.62, .66, 1.5), .012, STEEL); rod((-4.62, .66, 1.5), (-4.42, .30, 1.62), .012, STEEL); cyl((-4.42, .28, 1.58), .10, .08, GRAPH, 20); cyl((-4.42, .28, 1.535), .08, .008, WARM, 20)
for i in range(3): box((-5.2 + i * .62, .3, .44), (.5, .6, .28), GRAPH if i % 2 else WOOD, .015)

zone = "credentials"
for i in range(6):
    x = 2.75 + (i % 3) * 1.32; z = 2.72 - (i // 3) * 1.05
    box((x, 4.93, z), (1.12, .05, .84), GRAPH, .012); box((x, 4.90, z), (1.0, .02, .72), PAPER); box((x - .30, 4.885, z + .14), (.2, .012, .2), LIME if i < 2 else STEEL)
    for k in range(3): box((x + .14, 4.885, z + .2 - k * .12), (.46 - k * .08, .008, .035), GRAPH)
    box((x, 4.885, z - .24), (.8, .008, .02), STEEL)
box((4.07, 4.72, 3.30), (4.0, .10, .06), GRAPH); box((4.07, 4.72, 3.262), (3.9, .06, .012), WARM)

light((0, .5, 3.8), 95, 4.5, (.86, 1, .92), (0, .9, 0)); light((4.7, .5, 3.7), 60, 1.2, (1, .86, .7), (4.7, 1, .7)); light((-4.42, .28, 1.5), 32, 95, (1, .78, .52), (-4.45, .22, .8), "SPOT")
light((-4.6, 2.2, 3.5), 70, 1.6, (.72, .95, 1), (-4.6, 4.2, 1.3)); light((4.1, 3.4, 3.7), 80, 1.6, (1, .88, .74), (4.1, 5, 2.2)); light((0, -3.8, 2.6), 60, 4, (.7, .85, 1), (0, 2, 1)); light((0, .9, 1.7), 14, .4, (.6, 1, .3), None, "POINT")

cam = D.cameras.new("c"); cam.lens = 24; c = D.objects.new("c", cam); S.collection.objects.link(c); c.location = (0, -7.2, 2.7); c.rotation_euler = (math.radians(82), 0, 0); S.camera = c
S.cycles.samples = SS; S.render.resolution_x, S.render.resolution_y = 1600, 900; S.render.filepath = os.path.join(OUT, "world.png"); O.render.render(write_still=True)
if not BS: sys.exit()

# ---------- join per zone, unwrap into two shared atlases, bake light, export
S.view_settings.exposure = .8; joined = {}
def join(objs, name):
    O.object.select_all(action="DESELECT")
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: O.object.join()
    o = bpy.context.object; o.name = o.data.name = name; O.object.transform_apply(location=True, rotation=True, scale=True); return o
for k, v in zones.items(): joined[k] = join(v, k)
scr = join(screens, "screens")
def bake(names, img, size):
    O.object.select_all(action="DESELECT")
    for n in names: joined[n].select_set(True)
    bpy.context.view_layer.objects.active = joined[names[0]]
    O.object.mode_set(mode="EDIT"); O.mesh.select_all(action="SELECT"); O.uv.smart_project(angle_limit=math.radians(66), island_margin=.0012, area_weight=0, scale_to_bounds=False)
    O.uv.select_all(action="SELECT"); O.uv.average_islands_scale(); O.uv.pack_islands(margin=.0012); O.object.mode_set(mode="OBJECT")
    im = D.images.new(img, size, size, float_buffer=True)
    for n in names:
        for m in joined[n].data.materials:
            t = m.node_tree.nodes.get("BAKE") or m.node_tree.nodes.new("ShaderNodeTexImage"); t.name = "BAKE"; t.image = im; m.node_tree.nodes.active = t
    S.cycles.samples = BS; S.render.bake.margin = 6; O.object.bake(type="COMBINED")
    S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGB"; im.save_render(os.path.join(EXP, img + ".png"), scene=S); print("BAKED", img)
bake(["room"], "bake-room", 1536); bake(["servers", "network", "code", "evidence", "credentials"], "bake-props", 3072)
for o in list(joined.values()) + [scr]: o.data.materials.clear()
O.object.select_all(action="DESELECT")
for o in list(joined.values()) + [scr]: o.select_set(True)
O.export_scene.gltf(filepath=os.path.join(EXP, "world.glb"), export_format="GLB", use_selection=True, export_materials="NONE", export_normals=False, export_animations=False)
print("EXPORTED", os.path.getsize(os.path.join(EXP, "world.glb")))
