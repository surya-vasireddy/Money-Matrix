@echo off
echo Testing MySQL connection...
echo.

mysql -u root -psurya123 -e "SELECT 'MySQL is working!' as Status;"

if %errorlevel% equ 0 (
    echo MySQL connection successful!
) else (
    echo MySQL connection failed!
    echo.
    echo Please check:
    echo 1. Is MySQL installed?
    echo 2. Is MySQL service running?
    echo 3. Is the password correct? (currently using: surya123)
)

echo.
pause 