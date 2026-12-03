from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from pptx import Presentation
from lxml import etree

src = Path(r"C:\Users\quang\Downloads\Company Profile _ Phương Nam Import Equipment.pptx")
fixed = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp\fixed.pptx")
with ZipFile(src) as zin, ZipFile(fixed, "w", ZIP_DEFLATED) as zout:
    for info in zin.infolist():
        data = zin.read(info.filename)
        if info.filename == "ppt/presentation.xml":
            xml = data.decode("utf-8")
            xml = xml.replace('<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">', '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">', 1)
            data = xml.encode("utf-8")
        if info.filename == "ppt/slides/slide3.xml":
            xml = data.decode("utf-8")
            xml = xml.replace('<p:sld ', '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ', 1)
            data = xml.encode("utf-8")
        if info.filename == "[Content_Types].xml":
            xml = data.decode("utf-8-sig")
            xml = xml.replace('<Types ', '<Types ', 1).replace('<Default Extension="jpeg"', '<Default Extension="jpg" ContentType="image/jpeg" /><Default Extension="jpeg"', 1)
            data = xml.encode("utf-8")
        zout.writestr(info, data)

with ZipFile(fixed) as z:
    bad = []
    for name in z.namelist():
        if name.endswith(".xml") or name.endswith(".rels"):
            try:
                etree.fromstring(z.read(name))
            except Exception as exc:
                bad.append((name, str(exc)))
    print("BAD_XML", bad[:20])
p = Presentation(fixed)
print("SLIDES", len(p.slides), "SIZE", p.slide_width/914400, p.slide_height/914400)
for n in (4, 10, len(p.slides)):
    slide = p.slides[n-1]
    print("\nSLIDE", n)
    for i, sh in enumerate(slide.shapes):
        box = tuple(round(x/914400, 2) for x in (sh.left, sh.top, sh.width, sh.height))
        txt = " ".join(sh.text.split()) if sh.has_text_frame else ""
        print(i, sh.shape_type, box, repr(txt[:180]), "IMAGE" if sh.shape_type == 13 else "")
        if n in (4, 10, 14) and i in (1, 2, 5, 6, 7, 9, 10, 14, 15, 16, 29):
            try:
                fill = sh.fill.fore_color.rgb
            except Exception:
                fill = None
            try:
                line = sh.line.color.rgb
            except Exception:
                line = None
            print("   STYLE", "fill", fill, "line", line)

for slide_no in (5, 7):
    slide = p.slides[slide_no-1]
    for idx, sh in enumerate(slide.shapes):
        if sh.shape_type == 13:
            ext = sh.image.ext
            image_path = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp") / f"slide{slide_no}-picture{idx}.{ext}"
            image_path.write_bytes(sh.image.blob)
            print("EXTRACTED", image_path, "FRAME", tuple(round(v/914400, 2) for v in (sh.left, sh.top, sh.width, sh.height)))
