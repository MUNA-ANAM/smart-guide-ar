@echo off
title مرافق ذكي - AR Accessibility Guide
color 0A
echo.
echo  ============================================
echo    مرافق ذكي - الواقع المعزز لذوي الاعاقة
echo    Smart Guide - AR Accessibility Navigator
echo  ============================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js غير مثبت!
    echo.
    echo يرجى تحميل Node.js من: https://nodejs.org
    echo اختر الاصدار LTS وثبته، ثم اعد تشغيل هذا الملف.
    echo.
    pause
    start https://nodejs.org
    exit
)

echo [OK] Node.js موجود
echo.

:: Install dependencies if needed
if not exist "node_modules" (
    echo [INFO] تثبيت المكتبات للمرة الاولى... قد يستغرق دقيقتين
    echo.
    npm install --legacy-peer-deps
    echo.
)

echo [INFO] جاري تشغيل التطبيق...
echo.
echo  سيفتح المتصفح تلقائياً على:
echo  http://localhost:5173
echo.
echo  لايقاف التطبيق: اضغط Ctrl+C
echo.

:: Open browser after 3 seconds
start /b cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:5173"

:: Start dev server
npm run dev
