import json
import os
import re
import subprocess


with open("test_report_data.json", "r", encoding="utf-8") as f:
    data = json.load(f)


def escape_html(value):
    return str(value).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def format_inline_markdown(value):
    value = escape_html(value)
    value = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", value)
    value = re.sub(r"\*(.+?)\*", r"<em>\1</em>", value)
    return value


def format_report(value):
    output = []
    in_list = False

    for raw_line in value.splitlines():
        line = raw_line.strip()
        if not line:
            if in_list:
                output.append("</ul>")
                in_list = False
            continue

        heading = re.match(r"^#{1,4}\s+(.+)", line)
        bold_heading = re.match(r"^\*\*(.+?)\*\*:?$", line)
        bullet = re.match(r"^[-*•]\s+(.+)", line)
        numbered = re.match(r"^(\d+\.)\s+(.+)", line)

        if heading or bold_heading:
            if in_list:
                output.append("</ul>")
                in_list = False
            title = heading.group(1) if heading else bold_heading.group(1).rstrip(":")
            output.append(
                f'<div style="break-inside:avoid;margin-bottom:12px">'
                f'<h4 style="break-after:avoid;color:#0f766e;border-bottom:1px solid #ccfbf1">'
                f'{escape_html(title)}</h4></div>'
            )
        elif bullet or numbered:
            if not in_list:
                output.append('<ul style="margin:4px 0 8px 18px;padding:0">')
                in_list = True
            item = bullet.group(1) if bullet else numbered.group(2)
            output.append(f"<li>{format_inline_markdown(item)}</li>")
        else:
            if in_list:
                output.append("</ul>")
                in_list = False
            output.append(
                f'<p style="margin:4px 0">{format_inline_markdown(line)}</p>'
            )

    if in_list:
        output.append("</ul>")
    return "\n".join(output)


patient_name = data["patient_name"]
report_html = format_report(data["clinical_report"])

html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>{escape_html(patient_name)}_Clinical_Report</title>
  <style>
    @page {{ size:A4; margin:12mm 12mm 14mm 12mm; }}
    body {{ margin:0; background:#fff; color:#0f172a;
      font-family:Arial,sans-serif; font-size:11.5px; line-height:1.55;
      -webkit-print-color-adjust:exact; print-color-adjust:exact; }}
  </style>
</head>
<body>
  <div style="width:100%;box-sizing:border-box">
    <header style="border-bottom:2px solid #0d9488;padding-bottom:8px;margin-bottom:12px">
      <h1 style="color:#0d9488;margin:0;font-size:18px">MediBridge AI - Clinical Intake Report</h1>
      <p><strong>Patient:</strong> {escape_html(patient_name)}</p>
      <p style="color:#92400e;font-weight:700">Pending Doctor Verification</p>
    </header>
    <main>{report_html}</main>
    <p style="color:#92400e;border-top:1px solid #fef3c7;padding-top:8px;margin-top:16px">
      AI-generated intake summary based on unverified patient statements.
      Review and verify all information before clinical intervention.
    </p>
  </div>
</body>
</html>
"""

with open("test_export_preview.html", "w", encoding="utf-8") as f:
    f.write(html_content)

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
output_pdf = "Ramesh_Kumar_Clinical_Report.pdf"
html_path = "file:/// " + os.path.abspath("test_export_preview.html").replace("\\", "/")
html_path = html_path.replace("file:/// /", "file:///")

command = [
    edge_path,
    "--headless",
    "--disable-gpu",
    "--run-all-compositor-stages-before-draw",
    f"--print-to-pdf={output_pdf}",
    html_path,
]

result = subprocess.run(command, capture_output=True, text=True)
if os.path.exists(output_pdf):
    size = os.path.getsize(output_pdf)
    print(f"SUCCESS: Generated {output_pdf} ({size} bytes)")
    print(f"Transcript included: {'Consultation Transcript' in html_content}")
else:
    print(f"FAILED: Edge return code {result.returncode}")
