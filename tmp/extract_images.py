from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import posixpath
import xml.etree.ElementTree as ET
from PIL import Image

pptx = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp\fixed.pptx")
out = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp\assets")
out.mkdir(parents=True, exist_ok=True)
ns = {"p": "http://schemas.openxmlformats.org/presentationml/2006/main", "a": "http://schemas.openxmlformats.org/drawingml/2006/main", "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships", "rel": "http://schemas.openxmlformats.org/package/2006/relationships"}
with ZipFile(pptx) as z:
    for slide_no in (5, 6, 7, 8, 14):
        rel_path = f"ppt/slides/_rels/slide{slide_no}.xml.rels"
        rel_root = ET.fromstring(z.read(rel_path))
        rels = {r.attrib["Id"]: r.attrib["Target"] for r in rel_root.findall("rel:Relationship", ns) if r.attrib.get("Type", "").endswith("/image")}
        root = ET.fromstring(z.read(f"ppt/slides/slide{slide_no}.xml"))
        for idx, pic in enumerate(root.findall(".//p:pic", ns), start=1):
            rid = pic.find(".//a:blip", ns).attrib["{"+ns["r"]+"}embed"]
            target = rels[rid].lstrip("/")
            data = z.read(target)
            img = Image.open(BytesIO(data)).convert("RGB")
            dest = out / f"slide{slide_no}-image{idx}.jpg"
            img.save(dest, quality=92)
            print(dest, img.size, target)
