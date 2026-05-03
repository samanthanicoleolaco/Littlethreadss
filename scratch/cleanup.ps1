$p = 'c:\Users\USER\littlereads\resources\js\pages\AdminPage.tsx'
$c = Get-Content $p
$newContent = @()
for ($i = 0; $i -lt $c.Length; $i++) {
    if ($i -ge 1292 -and $i -le 1447) {
        continue
    }
    $newContent += $c[$i]
}
$newContent | Set-Content $p
