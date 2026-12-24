# Creates .env with random passwords. Run once, before the first "docker compose up".
Set-Location $PSScriptRoot
if (Test-Path .env) { Write-Host ".env already exists, nothing changed."; exit 0 }
function Rand($n) { -join ((48..57) + (65..90) + (97..122) | Get-Random -Count $n | ForEach-Object { [char]$_ }) }
$admin = Rand 14
@"
POSTGRES_PASSWORD=$(Rand 24)
ADMIN_PASSWORD=$admin
SESSION_SECRET=$(Rand 48)
"@ | Set-Content -Encoding ascii .env
Write-Host "Created .env"
Write-Host "Admin password (http://localhost:3002/admin): $admin"
Write-Host "You can change it any time in .env, then run: docker compose up -d"
