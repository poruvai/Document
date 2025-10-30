-- Test Script for sp_LoginUser
-- Run this after creating the stored procedure

-- Test 1: Successful Login (if user exists)
DECLARE @Status VARCHAR(10), @StatusMsg NVARCHAR(MAX);
EXEC [sp_LoginUser] 'poruvai', '2255', @Status OUTPUT, @StatusMsg OUTPUT;
SELECT @Status AS Status, @StatusMsg AS StatusMsg;
GO

-- Test 2: Invalid Password
DECLARE @Status VARCHAR(10), @StatusMsg NVARCHAR(MAX);
EXEC [sp_LoginUser] 'poruvai', 'wrongpassword', @Status OUTPUT, @StatusMsg OUTPUT;
SELECT @Status AS Status, @StatusMsg AS StatusMsg;
GO

-- Test 3: User Not Found
DECLARE @Status VARCHAR(10), @StatusMsg NVARCHAR(MAX);
EXEC [sp_LoginUser] 'nonexistentuser', 'password', @Status OUTPUT, @StatusMsg OUTPUT;
SELECT @Status AS Status, @StatusMsg AS StatusMsg;
GO

-- Check Users Table (to verify test data)
SELECT UserId, Name FROM Users;
GO
