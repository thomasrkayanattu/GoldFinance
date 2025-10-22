Write-Host "Updating user to Admin role..." -ForegroundColor Cyan
Write-Host ""

$updateScript = @"
db.users.updateOne(
  { email: 'admin@gmail.com' },
  { `$set: { role: 'admin', kycStatus: 'approved' } }
)
print('Admin role updated successfully!')
print('Login with: admin@gmail.com / admin123')
"@

$updateScript | mongosh goldfinance --quiet

Write-Host ""
Write-Host "Done! You can now login as admin." -ForegroundColor Green
Write-Host ""
