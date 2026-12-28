import os
import re
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'''
        <w:tcMar {nsdecls("w")}>
            <w:top w:w="{top}" w:type="dxa"/>
            <w:bottom w:w="{bottom}" w:type="dxa"/>
            <w:left w:w="{left}" w:type="dxa"/>
            <w:right w:w="{right}" w:type="dxa"/>
        </w:tcMar>
    ''')
    tcPr.append(tcMar)

def add_callout_box(doc, text, title=None, border_color="0D9488", bg_color="F0FDFA"):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    
    cell = table.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=140, bottom=140, left=200, right=200)
    
    # Border
    tcPr = cell._tc.get_or_add_tcPr()
    borders = parse_xml(f'''
        <w:tcBorders {nsdecls("w")}>
            <w:top w:val="single" w:sz="12" w:space="0" w:color="{border_color}"/>
            <w:left w:val="single" w:sz="36" w:space="0" w:color="{border_color}"/>
            <w:bottom w:val="single" w:sz="12" w:space="0" w:color="{border_color}"/>
            <w:right w:val="single" w:sz="12" w:space="0" w:color="{border_color}"/>
        </w:tcBorders>
    ''')
    tcPr.append(borders)
    
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.15
    
    if title:
        run_title = p.add_run(title + "\n")
        run_title.bold = True
        run_title.font.name = "Calibri"
        run_title.font.size = Pt(11)
        run_title.font.color.rgb = RGBColor(13, 148, 136)
        
    run_text = p.add_run(text)
    run_text.font.name = "Consolas" if ("PASTE SCREENSHOT" in text or "---" in text) else "Calibri"
    run_text.font.size = Pt(9.5) if ("PASTE SCREENSHOT" in text or "---" in text) else Pt(10.5)
    run_text.font.color.rgb = RGBColor(30, 41, 59)
    
    doc.add_paragraph() # spacing after table

def format_inline_runs(paragraph, text):
    # Regex split by bold **text** or code `code` or italic *text*
    pattern = r'(\*\*.*?\*\*|\*.*?\*|`.*?`)'
    parts = re.split(pattern, text)
    
    for part in parts:
        if not part:
            continue
        if part.startswith('**') and part.endswith('**') and len(part) >= 4:
            r = paragraph.add_run(part[2:-2])
            r.bold = True
        elif part.startswith('*') and part.endswith('*') and len(part) >= 2:
            r = paragraph.add_run(part[1:-1])
            r.italic = True
        elif part.startswith('`') and part.endswith('`') and len(part) >= 2:
            r = paragraph.add_run(part[1:-1])
            r.font.name = 'Consolas'
            r.font.size = Pt(9.5)
            r.font.color.rgb = RGBColor(15, 118, 110)
        else:
            paragraph.add_run(part)

def build_word_document(md_path, output_paths):
    with open(md_path, 'r', encoding='utf-8') as f:
        md_text = f.read()

    doc = Document()

    # Set Margins
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        section.different_first_page_header_footer = True
        
        # Header / Footer
        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        frun = fp.add_run("Vellore Discover — Project Report | Page ")
        frun.font.name = "Calibri"
        frun.font.size = Pt(9)
        frun.font.color.rgb = RGBColor(148, 163, 184)
        
        fldSimple = parse_xml(r'<w:fldSimple %s w:instr="PAGE"/>' % nsdecls('w'))
        fp._p.append(fldSimple)

    lines = md_text.splitlines()
    i = 0
    in_code_block = False
    code_lines = []

    while i < len(lines):
        line = lines[i]

        # Handle Code Block / ASCII Boxes
        if line.strip().startswith('```'):
            if in_code_block:
                in_code_block = False
                block_content = "\n".join(code_lines)
                if "PASTE SCREENSHOT" in block_content:
                    add_callout_box(doc, block_content, title="📸 SCREENSHOT ATTACHMENT PLACEHOLDER", border_color="059669", bg_color="ECFDF5")
                elif "+---" in block_content or "Figure" in block_content or "Diagram" in block_content:
                    add_callout_box(doc, block_content, title="📊 SYSTEM ARCHITECTURE / FLOW DIAGRAM", border_color="2563EB", bg_color="F8FAFC")
                else:
                    add_callout_box(doc, block_content, title="💻 CODE / CONFIGURATION SNIPPET", border_color="475569", bg_color="F1F5F9")
                code_lines = []
            else:
                in_code_block = True
                code_lines = []
            i += 1
            continue

        if in_code_block:
            code_lines.append(line)
            i += 1
            continue

        stripped = line.strip()

        # Empty line
        if not stripped:
            i += 1
            continue

        # Horizontal Rule
        if stripped in ['---', '***', '___']:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.space_after = Pt(4)
            r = p.add_run("_______________________________________________________________________________")
            r.font.color.rgb = RGBColor(203, 213, 225)
            r.font.size = Pt(8)
            i += 1
            continue

        # Headings
        if stripped.startswith('# '):
            text = stripped[2:].strip()
            # If major chapter (e.g. 1.0, 2.0, etc.), add page break
            if any(text.startswith(f"{n}.0") for n in range(1, 11)):
                doc.add_page_break()
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(18)
            p.paragraph_format.space_after = Pt(8)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(text)
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(20)
            r.font.color.rgb = RGBColor(15, 23, 42)
            i += 1
            continue

        if stripped.startswith('## '):
            text = stripped[3:].strip()
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(text)
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(15)
            r.font.color.rgb = RGBColor(13, 148, 136) # Teal
            i += 1
            continue

        if stripped.startswith('### '):
            text = stripped[4:].strip()
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(10)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(text)
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(12.5)
            r.font.color.rgb = RGBColor(30, 41, 59)
            i += 1
            continue

        if stripped.startswith('#### '):
            text = stripped[5:].strip()
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(text)
            r.bold = True
            r.font.name = "Calibri"
            r.font.size = Pt(11.5)
            r.font.color.rgb = RGBColor(51, 65, 85)
            i += 1
            continue

        # Markdown Tables
        if stripped.startswith('|') and stripped.endswith('|'):
            table_lines = []
            while i < len(lines) and lines[i].strip().startswith('|') and lines[i].strip().endswith('|'):
                table_lines.append(lines[i].strip())
                i += 1
            
            # Parse table rows
            raw_rows = []
            for tl in table_lines:
                cols = [c.strip() for c in tl.strip('|').split('|')]
                # skip separator rows e.g. | --- | :--- |
                if all(re.match(r'^:?-+:?$', c) for c in cols):
                    continue
                raw_rows.append(cols)
                
            if raw_rows:
                num_cols = max(len(r) for r in raw_rows)
                tbl = doc.add_table(rows=len(raw_rows), cols=num_cols)
                tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
                tbl.autofit = True
                
                for row_idx, rdata in enumerate(raw_rows):
                    row = tbl.rows[row_idx]
                    is_header = (row_idx == 0)
                    for col_idx in range(num_cols):
                        cell = row.cells[col_idx]
                        val = rdata[col_idx] if col_idx < len(rdata) else ""
                        cp = cell.paragraphs[0]
                        cp.paragraph_format.space_before = Pt(4)
                        cp.paragraph_format.space_after = Pt(4)
                        cp.paragraph_format.line_spacing = 1.15
                        
                        if is_header:
                            set_cell_background(cell, "0F766E") # Dark Teal
                            set_cell_margins(cell, top=120, bottom=120, left=150, right=150)
                            run = cp.add_run(val)
                            run.bold = True
                            run.font.name = "Calibri"
                            run.font.size = Pt(10)
                            run.font.color.rgb = RGBColor(255, 255, 255)
                        else:
                            bg = "F8FAFC" if (row_idx % 2 == 1) else "FFFFFF"
                            set_cell_background(cell, bg)
                            set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
                            format_inline_runs(cp, val)
                            for r in cp.runs:
                                r.font.name = "Calibri"
                                r.font.size = Pt(9.5)
                
                doc.add_paragraph() # space after table
            continue

        # Bullet List
        if stripped.startswith('- ') or stripped.startswith('* '):
            p = doc.add_paragraph(style='List Bullet')
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            format_inline_runs(p, stripped[2:].strip())
            i += 1
            continue

        # Numbered List
        num_match = re.match(r'^(\d+)\.\s+(.*)$', stripped)
        if num_match:
            num = num_match.group(1)
            rest = num_match.group(2)
            p = doc.add_paragraph(style='List Number')
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            format_inline_runs(p, rest.strip())
            i += 1
            continue

        # Standard Paragraph
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(5)
        p.paragraph_format.line_spacing = 1.15
        format_inline_runs(p, stripped)
        i += 1

    # Save to all destination paths
    for outp in output_paths:
        os.makedirs(os.path.dirname(os.path.abspath(outp)), exist_ok=True)
        doc.save(outp)
        print(f"Successfully generated Word document: {outp} (Size: {os.path.getsize(outp)} bytes)")

if __name__ == '__main__':
    md_file = r'c:\Users\user\Documents\Multimedia_project\PROJECT_REPORT.md'
    destinations = [
        r'c:\Users\user\Documents\multimedia_reort.doc',
        r'c:\Users\user\Documents\multimedia_report.docx',
        r'c:\Users\user\Documents\Multimedia_project\multimedia_report.docx',
        r'C:\Users\user\Music\Multimedia_project\multimedia_report.docx'
    ]
    build_word_document(md_file, destinations)
