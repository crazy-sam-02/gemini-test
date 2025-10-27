# Clear Browser Storage PowerShell Script
# This script helps clear browser data for testing

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Browser Storage Cleanup Tool" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

$message = @"
To clear your browser storage for the quiz app, choose one of these methods:

METHOD 1: Browser DevTools (EASIEST)
-----------------------------------------
1. Open your browser to http://localhost:8080
2. Press F12 to open DevTools
3. Go to 'Application' tab (Chrome) or 'Storage' tab (Firefox)
4. Click 'Clear storage' or 'Clear site data'
5. Check all boxes and click 'Clear data'
6. Press F5 to refresh

METHOD 2: Browser Console
-----------------------------------------
1. Open your browser to http://localhost:8080
2. Press F12 and go to 'Console' tab
3. Copy and paste this command:

   localStorage.clear(); sessionStorage.clear(); location.reload(true);

4. Press Enter

METHOD 3: Hard Refresh
-----------------------------------------
Press: Ctrl + Shift + R  (or Ctrl + F5)

METHOD 4: Private/Incognito Mode
-----------------------------------------
Open the app in a private/incognito window for a clean slate

"@

Write-Host $message -ForegroundColor Yellow
Write-Host ""
Write-Host "Would you like to:" -ForegroundColor Green
Write-Host "1. Open browser console instructions in notepad" -ForegroundColor White
Write-Host "2. Copy clear command to clipboard" -ForegroundColor White
Write-Host "3. Exit" -ForegroundColor White
Write-Host ""

$choice = Read-Host "Enter choice (1-3)"

switch ($choice) {
    "1" {
        $content = @"
// Paste this in your browser console (F12 -> Console tab)

console.log('🧹 Clearing all storage...');
localStorage.clear();
console.log('✓ localStorage cleared');
sessionStorage.clear();
console.log('✓ sessionStorage cleared');
document.cookie.split(";").forEach(c => {
  document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
});
console.log('✓ Cookies cleared');
location.reload(true);
console.log('✓ Page reloading...');
"@
        $tempFile = [System.IO.Path]::GetTempFileName() + ".js"
        $content | Out-File -FilePath $tempFile -Encoding UTF8
        notepad $tempFile
    }
    "2" {
        $command = "localStorage.clear(); sessionStorage.clear(); location.reload(true);"
        Set-Clipboard -Value $command
        Write-Host ""
        Write-Host "✓ Command copied to clipboard!" -ForegroundColor Green
        Write-Host "Now:" -ForegroundColor Yellow
        Write-Host "1. Open http://localhost:8080 in your browser" -ForegroundColor White
        Write-Host "2. Press F12 to open DevTools" -ForegroundColor White
        Write-Host "3. Go to Console tab" -ForegroundColor White
        Write-Host "4. Paste (Ctrl+V) and press Enter" -ForegroundColor White
        Write-Host ""
    }
    "3" {
        Write-Host "Goodbye!" -ForegroundColor Cyan
        exit
    }
    default {
        Write-Host "Invalid choice" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
