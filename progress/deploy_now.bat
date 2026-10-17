@echo off
cd /d "C:\Users\eng_a\Documents\Genba Ikigai\progress"

echo ===================================================
echo  Step 1: npm run build
echo ===================================================
call npm run build
if errorlevel 1 (
    echo BUILD FAILED. Check errors above.
    pause
    exit /b 1
)

echo.
echo ===================================================
echo  Step 2: firebase deploy (functions)
echo ===================================================
firebase deploy --only functions

echo.
echo ===================================================
echo  Step 3: firebase deploy (hosting:progress)
echo ===================================================
firebase deploy --only hosting:progress

echo.
echo ===================================================
echo  Step 4: trigger manual sync (9-min timeout now)
echo  This will run in background - window stays open.
echo ===================================================
curl.exe -v -m 600 -X POST -H "Content-Type: application/json" -d "{}" https://us-central1-genba-d778a.cloudfunctions.net/manualSync

echo.
echo ===================================================
echo  ALL DONE. Hard refresh your browser (Ctrl+Shift+R)
echo ===================================================
pause
