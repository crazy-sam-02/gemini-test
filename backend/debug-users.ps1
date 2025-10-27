# Quick Debug Script for User Registration Issues
# Save this as debug-users.ps1 and run in PowerShell

Write-Host "=== Scholar Shield Quiz - User Debug Tool ===" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:4000"

# Function to check all users
function Get-AllUsers {
    Write-Host "Fetching all users from database..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/debug/all-users" -Method GET
        Write-Host "Total Users: $($response.totalUsers)" -ForegroundColor Green
        if ($response.users.Count -gt 0) {
            $response.users | Format-Table -AutoSize
        } else {
            Write-Host "No users found in database" -ForegroundColor Gray
        }
        return $response
    } catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}

# Function to clear all users
function Clear-AllUsers {
    Write-Host "⚠️  WARNING: This will delete ALL users!" -ForegroundColor Red
    $confirm = Read-Host "Type 'YES' to confirm"
    if ($confirm -eq "YES") {
        try {
            $response = Invoke-RestMethod -Uri "$baseUrl/api/debug/clear-users" -Method DELETE
            Write-Host "✓ Deleted $($response.deletedCount) users" -ForegroundColor Green
        } catch {
            Write-Host "Error: $_" -ForegroundColor Red
        }
    } else {
        Write-Host "Cancelled" -ForegroundColor Gray
    }
}

# Function to delete specific user
function Remove-UserByEmail {
    param([string]$email)
    Write-Host "Deleting user with email: $email" -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/debug/delete-user?email=$email" -Method DELETE
        Write-Host "✓ Deleted $($response.deletedCount) user(s)" -ForegroundColor Green
    } catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
}

# Function to test registration
function Test-Registration {
    $testUser = @{
        name = "Test User $(Get-Random -Minimum 1000 -Maximum 9999)"
        email = "test$(Get-Random -Minimum 1000 -Maximum 9999)@example.com"
        password = "password123"
        role = "student"
        semester = "6"
        section = "A"
        year = 3
        dept = "CSE"
        enrollmentNumber = "EN$(Get-Random -Minimum 100000 -Maximum 999999)"
        registerNumber = "REG$(Get-Random -Minimum 100000 -Maximum 999999)"
    }
    
    Write-Host "Testing registration with:" -ForegroundColor Yellow
    Write-Host "  Email: $($testUser.email)"
    Write-Host "  Enrollment: $($testUser.enrollmentNumber)"
    Write-Host "  Register: $($testUser.registerNumber)"
    
    try {
        $body = $testUser | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "$baseUrl/api/auth/register" -Method POST -Body $body -ContentType "application/json"
        Write-Host "✓ Registration successful!" -ForegroundColor Green
        Write-Host "User ID: $($response.user.id)" -ForegroundColor Gray
        return $response
    } catch {
        $errorDetails = $_.ErrorDetails.Message | ConvertFrom-Json
        Write-Host "✗ Registration failed: $($errorDetails.error)" -ForegroundColor Red
    }
}

# Main menu
while ($true) {
    Write-Host ""
    Write-Host "=== Choose an option ===" -ForegroundColor Cyan
    Write-Host "1. View all users"
    Write-Host "2. Clear all users (⚠️  DANGER)"
    Write-Host "3. Delete user by email"
    Write-Host "4. Test registration"
    Write-Host "5. Exit"
    Write-Host ""
    
    $choice = Read-Host "Enter choice (1-5)"
    
    switch ($choice) {
        "1" { Get-AllUsers }
        "2" { Clear-AllUsers }
        "3" { 
            $email = Read-Host "Enter email to delete"
            Remove-UserByEmail -email $email
        }
        "4" { Test-Registration }
        "5" { 
            Write-Host "Goodbye!" -ForegroundColor Cyan
            exit 
        }
        default { Write-Host "Invalid choice" -ForegroundColor Red }
    }
}
