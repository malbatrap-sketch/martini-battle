import base64
import json
import mimetypes
import os
import re

SRC_DIR = "/home/antigravity/martini-battle"
OUT_HTML = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/14565ded-c40f-4bad-9147-3b2883405bbf/martini-battle.html"

def encode_file(path):
    mime, _ = mimetypes.guess_type(path)
    if not mime:
        mime = "application/octet-stream"
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return f"data:{mime};base64,{b64}"

assets_dir = os.path.join(SRC_DIR, "assets")
asset_map = {}
for name in sorted(os.listdir(assets_dir)):
    if name.startswith("_"):
        continue
    full = os.path.join(assets_dir, name)
    if os.path.isfile(full):
        asset_map[f"assets/{name}"] = encode_file(full)

with open(os.path.join(SRC_DIR, "index.html"), "r", encoding="utf-8") as f:
    html = f.read()
with open(os.path.join(SRC_DIR, "styles.css"), "r", encoding="utf-8") as f:
    css = f.read()
with open(os.path.join(SRC_DIR, "rig_atlases.js"), "r", encoding="utf-8") as f:
    rig_atlases_js = f.read()
with open(os.path.join(SRC_DIR, "rig.js"), "r", encoding="utf-8") as f:
    rig_js = f.read()
with open(os.path.join(SRC_DIR, "sprites.js"), "r", encoding="utf-8") as f:
    sprites_js = f.read()
with open(os.path.join(SRC_DIR, "cafe_game.js"), "r", encoding="utf-8") as f:
    cafe_js = f.read()
with open(os.path.join(SRC_DIR, "game.js"), "r", encoding="utf-8") as f:
    js = f.read()

# Inline CSS
html = re.sub(r'<link rel="stylesheet" href="styles\.css[^"]*" />', f"<style>\n{css}\n</style>", html)

# Replace static src="assets/..." attributes directly in HTML
def repl_src(m):
    key = m.group(1)
    return f'src="{asset_map.get(key, key)}"'
html = re.sub(r'src="(assets/[^"?]+)(?:\?[^"]*)?"', repl_src, html)

# Inject embedded asset map + inline JS
assets_script = f"<script>window.__MB_ASSETS__ = {json.dumps(asset_map)};</script>\n<script>\n{rig_atlases_js}\n</script>\n<script>\n{rig_js}\n</script>\n<script>\n{sprites_js}\n</script>\n<script>\n{cafe_js}\n</script>\n<script>\n{js}\n</script>"
html = re.sub(r'<script src="rig_atlases\.js[^"]*"></script>\s*<script src="rig\.js[^"]*"></script>\s*<script src="sprites\.js[^"]*"></script>\s*<script src="cafe_game\.js[^"]*"></script>\s*<script src="game\.js[^"]*"></script>', lambda _: assets_script, html)

os.makedirs(os.path.dirname(OUT_HTML), exist_ok=True)
with open(OUT_HTML, "w", encoding="utf-8") as f:
    f.write(html)

size_kb = os.path.getsize(OUT_HTML) // 1024
print(f"Built {OUT_HTML} ({size_kb} KB, {len(asset_map)} embedded assets)")
