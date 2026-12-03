from pathlib import Path
from zipfile import ZipFile
import html, re
from pptx import Presentation

p = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\output\Company Profile - Phuong Nam refreshed v3.pptx")
with ZipFile(p) as z:
    slide_parts = [n for n in z.namelist() if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)]
    note_parts = [n for n in z.namelist() if re.fullmatch(r"ppt/notesSlides/notesSlide\d+\.xml", n)]
    print("file_bytes", p.stat().st_size, "slides", len(slide_parts), "notes", len(note_parts))
    for number in (4, 10, 14):
        data = z.read(f"ppt/slides/slide{number}.xml").decode("utf-8")
        text = " | ".join(html.unescape(x) for x in re.findall(r"<a:t>(.*?)</a:t>", data))
        print("slide", number, "pictures", data.count("<p:pic"), "text", text[:700])

deck = Presentation(p)
for number in (4, 10, 14):
    slide = deck.slides[number-1]
    print("shape_types", number, [str(sh.shape_type) for sh in slide.shapes])
