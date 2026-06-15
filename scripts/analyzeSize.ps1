# Analyze large files in the project
Write-Host "`n=== ASSETS FOLDER ==="
Get-ChildItem -Path "assets" -Recurse -File | Sort-Object Length -Descending | ForEach-Object {
    $sizeMB = [math]::Round($_.Length / 1MB, 3)
    Write-Host "$sizeMB MB  $($_.FullName)"
}

Write-Host "`n=== SRC FOLDER (binary/data files) ==="
Get-ChildItem -Path "src" -Recurse -File -Include *.png,*.jpg,*.jpeg,*.gif,*.mp3,*.wav,*.mp4,*.json,*.ttf,*.otf | Sort-Object Length -Descending | Select-Object -First 30 | ForEach-Object {
    $sizeMB = [math]::Round($_.Length / 1MB, 3)
    Write-Host "$sizeMB MB  $($_.FullName)"
}

Write-Host "`n=== ALL FILES > 100KB ==="
Get-ChildItem -Path "." -Recurse -File -Exclude node_modules*,.git* | Where-Object { $_.Length -gt 102400 } | Sort-Object Length -Descending | ForEach-Object {
    $sizeMB = [math]::Round($_.Length / 1MB, 3)
    Write-Host "$sizeMB MB  $($_.FullName)"
}

Write-Host "`n=== FONT FILES ==="
Get-ChildItem -Path "." -Recurse -File -Include *.ttf,*.otf -Exclude node_modules*,.git* | Sort-Object Length -Descending | ForEach-Object {
    $sizeKB = [math]::Round($_.Length / 1KB, 1)
    Write-Host "$sizeKB KB  $($_.Name)"
}
