$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$publicDir = Join-Path $projectRoot "public"
$copyDir = Join-Path (Join-Path $projectRoot "out") "static"
$indexFile = Join-Path $copyDir "index.html"

if (-not (Test-Path (Join-Path $publicDir "index.html"))) {
    throw "Could not find index.html in $publicDir"
}

if (Test-Path $copyDir) {
    Remove-Item $copyDir -Recurse -Force
}
New-Item -ItemType Directory -Path (Split-Path -Parent $copyDir) -Force | Out-Null
Copy-Item $publicDir $copyDir -Recurse

# a page opened straight from disk can't load these files, so write them into the copy
$dataTags = foreach ($file in "data/projects.json", "media.json") {
    $json = [IO.File]::ReadAllText((Join-Path $publicDir $file)).Replace("</", "<\/")
    "<script type=`"application/json`" data-json=`"$file`">$json</script>"
}
$drawing = [IO.File]::ReadAllText((Join-Path $publicDir "assets/bike.svg"))
$dataTags += "<script type=`"image/svg+xml`" data-svg=`"assets/bike.svg`">$drawing</script>"
$page = [IO.File]::ReadAllText($indexFile)
[IO.File]::WriteAllText($indexFile, $page.Replace("</body>", ($dataTags -join "`n") + "`n</body>"))

Write-Host "Opening $indexFile"
Start-Process $indexFile
