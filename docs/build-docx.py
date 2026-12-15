#!/usr/bin/env python3
"""Minimal MD->DOCX builder using stdlib only. Handles: front-matter,
h1-h3, paragraphs (**bold**), tables, lists, images, hr."""
import re, zipfile, os, struct, html, sys

MD = sys.argv[1] if len(sys.argv) > 1 else "MANUAL-PENGGUNA.md"
OUT = sys.argv[2] if len(sys.argv) > 2 else MD.replace(".md", ".docx")
BASE = os.path.dirname(os.path.abspath(MD))
W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'

def esc(t): return html.escape(t, quote=True)

def png_size(path):
    with open(path, "rb") as f:
        f.seek(16)
        w, h = struct.unpack(">II", f.read(8))
    return w, h

def runs(text):
    out = []
    for i, part in enumerate(re.split(r"\*\*(.+?)\*\*", text)):
        if not part: continue
        bold = i % 2 == 1
        rpr = "<w:rPr><w:b/></w:rPr>" if bold else ""
        out.append(f'<w:r>{rpr}<w:t xml:space="preserve">{esc(part)}</w:t></w:r>')
    return "".join(out) or '<w:r><w:t xml:space="preserve"></w:t></w:r>'

def para(text, style=None, indent=0):
    ppr = ""
    if style: ppr += f'<w:pStyle w:val="{style}"/>'
    if indent: ppr += f'<w:ind w:left="{indent}"/>'
    return f'<w:p><w:pPr>{ppr}</w:pPr>{runs(text)}</w:p>'

def table(rows):
    xml = ['<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/>'
           '<w:tblBorders><w:top w:val="single" w:sz="4"/><w:left w:val="single" w:sz="4"/>'
           '<w:bottom w:val="single" w:sz="4"/><w:right w:val="single" w:sz="4"/>'
           '<w:insideH w:val="single" w:sz="4"/><w:insideV w:val="single" w:sz="4"/></w:tblBorders></w:tblPr>']
    for ri, cells in enumerate(rows):
        xml.append("<w:tr>")
        for c in cells:
            shade = '<w:shd w:fill="DCE6F1"/>' if ri == 0 else ""
            xml.append(f'<w:tc><w:tcPr>{shade}</w:tcPr><w:p><w:pPr></w:pPr>{runs(c)}</w:p></w:tc>')
        xml.append("</w:tr>")
    xml.append("</w:tbl>")
    return "".join(xml)

def image(rid, path, alt):
    w, h = png_size(path)
    maxw = int(6.0 * 914400)
    cx = maxw if w * 9525 > maxw else w * 9525
    cy = int(cx * h / w)
    return (f'<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:drawing>'
            f'<wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">'
            f'<wp:extent cx="{cx}" cy="{cy}"/><wp:docPr id="{rid+10}" name="{esc(alt)}"/>'
            f'<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
            f'<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:nvPicPr><pic:cNvPr id="{rid+10}" name="{esc(alt)}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="rId{rid}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>'
            f'</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>')

body, media, rels, rid = [], [], [], 1
lines = open(os.path.join(BASE, os.path.basename(MD)), encoding="utf-8").read().splitlines()
i = 0
if lines and lines[0].strip() == "---":
    while i < len(lines) and lines[i].strip() != "---" or i == 0: i += 1
    i += 1

while i < len(lines):
    ln = lines[i].rstrip()
    s = ln.strip()
    if not s:
        i += 1; continue
    if re.match(r"^-{3,}$", s):
        body.append('<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:color="AAAAAA"/></w:pBdr></w:pPr></w:p>'); i += 1; continue
    m = re.match(r"^(#{1,3})\s+(.*)", s)
    if m:
        body.append(para(m.group(2).replace("**", ""), f"Heading{len(m.group(1))}")); i += 1; continue
    m = re.match(r"^!\[(.*?)\]\((.*?)\)", s)
    if m:
        p = os.path.join(BASE, m.group(2))
        if os.path.exists(p):
            media.append((rid, p)); rels.append(rid)
            body.append(image(rid, p, m.group(1))); rid += 1
        else:
            body.append(para(f"[Gambar tidak dijumpai: {m.group(2)}]"))
        i += 1; continue
    if s.startswith("|"):
        rows = []
        while i < len(lines) and lines[i].strip().startswith("|"):
            cells = [c.strip() for c in lines[i].strip().strip("|").split("|")]
            if not all(re.match(r"^:?-{3,}:?$", c) for c in cells): rows.append(cells)
            i += 1
        body.append(table(rows)); continue
    if re.match(r"^[-*]\s+", s):
        body.append(para("• " + re.sub(r"^[-*]\s+", "", s), indent=360)); i += 1; continue
    if re.match(r"^\d+\.\s+", s):
        body.append(para(s, indent=360)); i += 1; continue
    if s.startswith("- [ ]"):
        body.append(para("☐ " + s[5:].strip(), indent=360)); i += 1; continue
    buf = [s]; i += 1
    while i < len(lines) and lines[i].strip() and not re.match(r"^(#{1,3}|!|\||-|>\s|\d+\.)", lines[i].strip()):
        buf.append(lines[i].strip()); i += 1
    body.append(para(" ".join(buf)))

doc = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document {W_NS}><w:body>{"".join(body)}
<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:bottom="1134" w:left="1134" w:right="1134"/></w:sectPr>
</w:body></w:document>'''

ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'
rels_xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
doc_rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + "".join(
    f'<Relationship Id="rId{r}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/img{r}.png"/>' for r in rels) + "</Relationships>"
styles = f'''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles {W_NS}>
<w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="1F3864"/><w:sz w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="1F3864"/><w:sz w:val="26"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:color w:val="2E5395"/><w:sz w:val="23"/></w:rPr></w:style>
<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/></w:style>
</w:styles>'''

with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("[Content_Types].xml", ct)
    z.writestr("_rels/.rels", rels_xml)
    z.writestr("word/document.xml", doc)
    z.writestr("word/styles.xml", styles)
    z.writestr("word/_rels/document.xml.rels", doc_rels)
    for r, p in media:
        z.write(p, f"word/media/img{r}.png")
print("OK ->", OUT, f"({len(media)} images)")
