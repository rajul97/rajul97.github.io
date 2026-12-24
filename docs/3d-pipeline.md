# 3D pipeline

Needs Python 3.13 and `pip install bpy pillow opencv-python-headless mediapipe scipy`. Blender runs from Python; no Blender MCP is used.

1. `python3 blender/scripts/textures.py` draws code and screen textures.
2. `python3 blender/scripts/portrait_cutout.py` cuts the photo out and builds a depth map from 478 face points. It is written for the current photo; a new photo needs a new check of edges. Facial features are not edited.
3. `python3 blender/scripts/portrait.py <folder> 40` lights the relief and projects the code.
4. `python3 blender/scripts/world.py 64 48` models the room, bakes light and exports the GLB.
5. `python3 blender/scripts/publish_assets.py <folder>` writes WebP and GLB files to `public/`.

Look at each render before publishing it. In the browser the code is animated by a shader that bends it with the same depth map. It is a 2.5D portrait, not a full head model.
