@echo off
echo Setting up Money Matrix database...
echo.

mysql -u root -psurya123 < setup_database.sql

if %errorlevel% equ 0 (
    echo Database setup completed successfully!
) else (
    echo Error setting up database. Please make sure MySQL is running and the password is correct.
)

pause 