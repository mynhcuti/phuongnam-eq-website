from io import BytesIO
from pathlib import Path
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.util import Inches, Pt
from PIL import Image

src = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp\fixed.pptx")
out = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp\draft\Company Profile - Phuong Nam refreshed.pptx")
out.parent.mkdir(parents=True, exist_ok=True)
deck = Presentation(src)

NAVY = RGBColor(0x0A, 0x16, 0x28)
GOLD = RGBColor(0xC8, 0x96, 0x0C)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

def rgb(hex_color):
    return RGBColor.from_string(hex_color)

def no_line(shape):
    shape.line.fill.background()

def crop_picture(slide, path, left, top, width, height):
    pic = slide.shapes.add_picture(str(path), Inches(left), Inches(top), Inches(width), Inches(height))
    with Image.open(path) as image:
        image_ar = image.width / image.height
    frame_ar = width / height
    if image_ar > frame_ar:
        crop = (1 - frame_ar / image_ar) / 2
        pic.crop_left = crop
        pic.crop_right = crop
    else:
        crop = (1 - image_ar / frame_ar) / 2
        pic.crop_top = crop
        pic.crop_bottom = crop
    return pic

def recolor_text(shape, color, size=None, bold=None, name=None):
    for p in shape.text_frame.paragraphs:
        for run in p.runs:
            run.font.color.rgb = color
            if size is not None:
                run.font.size = Pt(size)
            if bold is not None:
                run.font.bold = bold
            if name:
                run.font.name = name

# Slide 4 — insert relevant product and field images into the three capability cards.
slide4 = deck.slides[3]
card_specs = [
    ("slide5-image1.jpg", 6),
    ("slide5-image2.jpg", 11),
    ("slide7-image1.jpg", 16),
]
asset_dir = Path(r"C:\Users\quang\Máy tính\CodeeeWorkspace\PhuongNam\tmp\assets")
for image_name, bg_index in card_specs:
    card = slide4.shapes[bg_index]
    left = card.left / Inches(1)
    top = card.top / Inches(1)
    width = card.width / Inches(1)
    crop_picture(slide4, asset_dir / image_name, left + width - 1.48, top + 0.22, 1.28, 0.82)

# Slide 10 — turn each step number into a prominent numbered node and use the bottom rail as a technical-input summary.
slide10 = deck.slides[9]
for idx in (7, 13, 19, 25):
    shape = slide10.shapes[idx]
    shape.left = Inches(shape.left / Inches(1) - 0.03)
    shape.top = Inches(2.69)
    shape.width = Inches(0.62)
    shape.height = Inches(0.62)
    geom = shape._element.spPr.prstGeom
    geom.set("prst", "ellipse")
    shape.fill.solid()
    shape.fill.fore_color.rgb = NAVY
    shape.line.color.rgb = GOLD
    shape.line.width = Pt(1.5)
    frame = shape.text_frame
    frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    frame.margin_left = frame.margin_right = Inches(0)
    frame.margin_top = frame.margin_bottom = Inches(0)
    for p in frame.paragraphs:
        p.alignment = PP_ALIGN.CENTER
        for run in p.runs:
            run.font.color.rgb = WHITE
            run.font.bold = True
            run.font.size = Pt(13)

summary = slide10.shapes[30]
summary.fill.background()
no_line(summary)
summary_band = slide10.shapes[29]
summary_band.fill.solid()
summary_band.fill.fore_color.rgb = NAVY
no_line(summary_band)
summary.text_frame.clear()
summary.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
summary.text_frame.margin_left = Inches(0.2)
summary.text_frame.margin_right = Inches(0.15)
p = summary.text_frame.paragraphs[0]
p.alignment = PP_ALIGN.CENTER
run = p.add_run()
run.text = "ĐẦU VÀO KỸ THUẬT   "
run.font.name = "Aptos"
run.font.size = Pt(11)
run.font.bold = True
run.font.color.rgb = GOLD
run = p.add_run()
run.text = "Ứng dụng  •  tải trọng  •  kích thước  •  bản vẽ"
run.font.name = "Aptos"
run.font.size = Pt(11)
run.font.color.rgb = WHITE

# Slide 14 — create a stronger closing panel while preserving all verified contact details.
slide14 = deck.slides[13]
panel = slide14.shapes[6]
panel.fill.solid()
panel.fill.fore_color.rgb = NAVY
for idx in (7, 9, 11):
    recolor_text(slide14.shapes[idx], GOLD, bold=True)
for idx in (8, 10, 12, 13):
    recolor_text(slide14.shapes[idx], WHITE)

title = slide14.shapes[1]
title.text = "Bắt đầu từ nhu cầu kỹ thuật của bạn"
recolor_text(title, NAVY, bold=True)

# Keep the existing real factory photograph and give the contact panel a clear call to action.
cta = slide14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.98), Inches(5.75), Inches(5.94), Inches(0.34))
cta.fill.solid()
cta.fill.fore_color.rgb = GOLD
no_line(cta)
cta.text = "MỜI TRAO ĐỔI NHU CẦU KỸ THUẬT"
cta.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
cta.text_frame.margin_left = cta.text_frame.margin_right = Inches(0.08)
cta.text_frame.margin_top = cta.text_frame.margin_bottom = Inches(0)
for p in cta.text_frame.paragraphs:
    p.alignment = PP_ALIGN.CENTER
    for run in p.runs:
        run.font.name = "Aptos"
        run.font.size = Pt(10)
        run.font.bold = True
        run.font.color.rgb = NAVY

# Omit the stale folio on the closing slide so the legal appendix and ending page remain unambiguous.
slide14.shapes[5].text = ""

deck.save(out)
print(out)
print("slide_count", len(deck.slides))
print("slide4_images_added", sum(1 for sh in slide4.shapes if sh.shape_type == 13))
print("slide10_steps", [slide10.shapes[i].text.strip() for i in (7,13,19,25)])
print("slide14_folio", repr(slide14.shapes[5].text))
