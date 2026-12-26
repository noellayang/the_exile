"""Embed the original, unchanged JPEG bytes for offline rendering on file://."""
from pathlib import Path
import base64,json
base=Path(__file__).resolve().parents[1]
sources={p.stem:"data:image/jpeg;base64,"+base64.b64encode(p.read_bytes()).decode("ascii") for p in sorted((base/'assets/cats').glob('*.jpg'))}
(base/'portrait-data.js').write_text("/* Original JPEG bytes, unchanged. */\nglobalThis.EXILE_PORTRAITS="+json.dumps(sources,separators=(',',':'))+";\n")
