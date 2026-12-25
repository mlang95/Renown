# word_pdf.ps1 - open a .docx in Microsoft Word, build its contents page, index and page numbers, save it, and write the PDF beside it.
#   powershell -NoProfile -ExecutionPolicy Bypass -File word_pdf.ps1 -Docx in.docx [-Pdf out.pdf]
param([Parameter(Mandatory=$true)][string]$Docx, [string]$Pdf = "")
$ErrorActionPreference = "Stop"
$Docx = (Resolve-Path $Docx).Path
if (-not $Pdf) { $Pdf = [IO.Path]::ChangeExtension($Docx, ".pdf") } else { $Pdf = [IO.Path]::GetFullPath($Pdf) }
$tmp = [IO.Path]::Combine([IO.Path]::GetTempPath(), "book_" + [Guid]::NewGuid().ToString("N") + ".docx")
$w = New-Object -ComObject Word.Application; $w.Visible = $false; $w.DisplayAlerts = 0
try {
  $d = $w.Documents.Open($Docx, $false, $false, $false)
  [void]$d.Fields.Update()
  # a chapter title may not be left at the foot of a page: Word does not keep a heading with text that is in the next section
  $d.Repaginate()
  $r = $d.Content; $f = $r.Find; $f.ClearFormatting(); $f.Style = $d.Styles.Item(-2); $f.Text = ""; $f.Forward = $true; $f.Wrap = 0; $f.Format = $true
  while ($f.Execute()) {
    if ($r.Information(6) -gt 570) { $r.ParagraphFormat.PageBreakBefore = $true; $d.Repaginate() }
    $r.Collapse(0)
  }
  foreach ($i in $d.Indexes) { $i.Update() }
  foreach ($t in $d.TablesOfContents) { $t.Update() }
  $d.Repaginate()
  # the breaks above were set on the way down: drop each one the final layout no longer needs
  $heads = @(); $r = $d.Content; $f = $r.Find; $f.ClearFormatting(); $f.Style = $d.Styles.Item(-2); $f.Text = ""; $f.Forward = $true; $f.Wrap = 0; $f.Format = $true
  while ($f.Execute()) { $heads += $r.Duplicate; $r.Collapse(0) }
  foreach ($h in $heads) {
    if ($h.ParagraphFormat.PageBreakBefore) { $h.ParagraphFormat.PageBreakBefore = $false; $d.Repaginate() }
    if ($h.Information(6) -gt 570) { $h.ParagraphFormat.PageBreakBefore = $true; $d.Repaginate() }
  }
  foreach ($i in $d.Indexes) { $i.Update() }
  foreach ($t in $d.TablesOfContents) { $t.UpdatePageNumbers() }
  $d.SaveAs2($tmp, 16)
  $d.ExportAsFixedFormat($Pdf, 17, $false, 0, 0, 1, 1, 0, $true, $true, 1)     # 1 = bookmarks from the headings
  $pages = $d.ComputeStatistics(2)
  $d.Close($false)
  Copy-Item -LiteralPath $tmp -Destination $Docx -Force; Remove-Item -LiteralPath $tmp -Force
  Write-Output "wrote $Pdf ($pages pages)"
} finally { $w.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($w) }
