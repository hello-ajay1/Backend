@echo off
echo ========================================
echo Backend Deployment Script
echo ========================================
echo.

echo Step 1: Checking files...
if exist "routes\bussinessRoutes.js" (
    echo ✓ Business routes file found
) else (
    echo ✗ Business routes file missing
    pause
    exit /b 1
)

if exist "scripts\migrateBusinessData.js" (
    echo ✓ Migration script found
) else (
    echo ✗ Migration script missing
    pause
    exit /b 1
)

if exist "package.json" (
    echo ✓ Package.json found
) else (
    echo ✗ Package.json missing
    pause
    exit /b 1
)

echo.
echo Step 2: Files ready for deployment
echo.
echo CRITICAL FILES TO UPLOAD:
echo - routes/bussinessRoutes.js (UPDATED)
echo - scripts/migrateBusinessData.js (NEW)
echo - package.json (UPDATED)
echo - server.js
echo - models/Bussiness.js
echo.
echo Step 3: After uploading to server, run:
echo 1. npm install
echo 2. npm run migrate
echo 3. npm start (or restart your server)
echo.
echo Press any key to continue...
pause
