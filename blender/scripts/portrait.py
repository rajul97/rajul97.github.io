"""Turns the portrait cutout and its depth map into a lit 3D relief and wraps code round it.
The photo supplies the colour; Blender only adds light and the code layer. Facial shape is not edited.
Run: python3 blender/scripts/portrait.py <folder with cut.png and depth.png> [samples]"""
import bpy, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "renders"); TEX = os.path.join(HERE, "..", "textures")
SRC = os.path.abspath(sys.argv[1]); SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 48
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = SAMPLES; S.cycles.use_denoising = True; S.render.film_transparent = True
photo = bpy.data.images.load(os.path.join(SRC, "cut.png")); depth = bpy.data.images.load(os.path.join(SRC, "depth.png")); depth.colorspace_settings.name = "Non-Color"
W, H = photo.size; S.render.resolution_x, S.render.resolution_y = W, H; S.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)
asp = H / W
bpy.ops.mesh.primitive_grid_add(x_subdivisions=420, y_subdivisions=int(420 * asp), size=2); ob = bpy.context.object; ob.scale = (1, asp, 1); bpy.ops.object.transform_apply(scale=True)
t = bpy.data.textures.new("d", "IMAGE"); t.image = depth; t.extension = "EXTEND"
m = ob.modifiers.new("relief", "DISPLACE"); m.texture = t; m.texture_coords = "UV"; m.strength = .75; m.mid_level = 0
sm = ob.modifiers.new("s", "SMOOTH"); sm.factor = .5; sm.iterations = 6
for p in ob.data.polygons: p.use_smooth = True
mat = bpy.data.materials.new("m"); mat.use_nodes = True; nt = mat.node_tree; N = nt.nodes.new; L = nt.links.new; b = nt.nodes["Principled BSDF"]
def M(op, a, bb):
    n = N("ShaderNodeMath"); n.operation = op
    for i, v in enumerate((a, bb)):
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: L(v, n.inputs[i])
    return n.outputs[0]
im = N("ShaderNodeTexImage"); im.image = photo; 
shade = N("ShaderNodeMapRange"); shade.interpolation_type = "SMOOTHSTEP"; shade.inputs[1].default_value = -.28; shade.inputs[2].default_value = .34; shade.inputs[3].default_value = 1; shade.inputs[4].default_value = .30
dim = N("ShaderNodeMix"); dim.data_type = "RGBA"; dim.blend_type = "MULTIPLY"; dim.inputs["Factor"].default_value = 1; L(im.outputs["Color"], dim.inputs[6]); L(shade.outputs[0], dim.inputs[7]); L(dim.outputs[2], b.inputs["Base Color"]); L(im.outputs["Alpha"], b.inputs["Alpha"]); b.inputs["Roughness"].default_value = .62; b.inputs["Specular IOR Level"].default_value = .25
# Code coordinates follow the surface: horizontal position is bent by relief height, so lines curve at cheek and temple.
g = N("ShaderNodeNewGeometry"); sp = N("ShaderNodeSeparateXYZ"); L(g.outputs["Position"], sp.inputs[0])
X, Y, Z = sp.outputs[0], sp.outputs[1], sp.outputs[2]; L(X, shade.inputs[0])
ang = M("ARCTAN2", M("ADD", X, .13), M("ADD", Z, .45)); u = M("MULTIPLY", ang, .62)
v = M("ADD", M("MULTIPLY", Y, .62), M("MULTIPLY", Z, .16)); co = N("ShaderNodeCombineXYZ"); L(u, co.inputs[0]); L(v, co.inputs[1])
code = N("ShaderNodeTexImage"); code.image = bpy.data.images.load(os.path.join(TEX, "code.png")); L(co.outputs[0], code.inputs[0])
fade = N("ShaderNodeMapRange"); fade.inputs[1].default_value = -.02; fade.inputs[2].default_value = .32; L(X, fade.inputs[0])
k = M("MULTIPLY", M("MULTIPLY", code.outputs["Color"], fade.outputs[0]), 0); knode = k.node
# Emission = part of the photo (keeps true skin tone) + code light
mixc = N("ShaderNodeMix"); mixc.data_type = "RGBA"; mixc.blend_type = "ADD"; mixc.inputs["Factor"].default_value = 1
sc = N("ShaderNodeMix"); sc.data_type = "RGBA"; sc.blend_type = "MULTIPLY"; sc.inputs["Factor"].default_value = 1; L(dim.outputs[2], sc.inputs[6]); sc.inputs[7].default_value = (.30, .30, .30, 1)
cc = N("ShaderNodeMix"); cc.data_type = "RGBA"; cc.inputs[6].default_value = (0, 0, 0, 1); cc.inputs[7].default_value = (.50, .80, .15, 1); L(k, cc.inputs["Factor"])
L(sc.outputs[2], mixc.inputs[6]); L(cc.outputs[2], mixc.inputs[7]); L(mixc.outputs[2], b.inputs["Emission Color"]); b.inputs["Emission Strength"].default_value = 1
ob.data.materials.append(mat)
def area(loc, power, size, col, tgt=(-.1, .1, .4)):
    l = bpy.data.lights.new("a", "AREA"); l.energy = power; l.size = size; l.color = col; o = bpy.data.objects.new("a", l); S.collection.objects.link(o); o.location = loc
    e = bpy.data.objects.new("t", None); S.collection.objects.link(e); e.location = tgt; c = o.constraints.new("TRACK_TO"); c.target = e; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
area((-2.4, 1.2, 2.6), 62, 1.2, (1, .95, .88)); area((2.9, .7, .3), 60, .5, (.90, 1, .84)); area((-.6, 3.0, .6), 14, .9, (.8, .9, 1))
cam = bpy.data.cameras.new("c"); cam.type = "ORTHO"; cam.ortho_scale = 2 * max(1, asp); c = bpy.data.objects.new("c", cam); S.collection.objects.link(c); c.location = (0, 0, 6); S.camera = c
S.render.image_settings.color_mode = "RGBA"
for name, s in (("base", 0), ("code", 1)):
    knode.inputs[1].default_value = s; S.render.filepath = os.path.join(OUT, f"portrait-{name}.png"); bpy.ops.render.render(write_still=True)
