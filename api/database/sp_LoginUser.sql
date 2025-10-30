-- SQL Server Stored Procedure for User Login
-- Execute as: exec [sp_LoginUser] 'username','password'

CREATE OR ALTER PROCEDURE [dbo].[sp_LoginUser]
    @Name NVARCHAR(255),
    @Password NVARCHAR(255),
    @Status VARCHAR(10) OUTPUT,
    @StatusMsg NVARCHAR(MAX) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @UserId INT;
    DECLARE @StoredPassword NVARCHAR(255);
    
    BEGIN TRY
        -- Check if user exists
        SELECT 
            @UserId = UserId,
            @StoredPassword = Password
        FROM Users
        WHERE Name = @Name;
        
        -- If user not found
        IF @UserId IS NULL
        BEGIN
            SET @Status = '401';
            SET @StatusMsg = 'Invalid username or password';
            RETURN;
        END
        
        -- Check password (Note: In production, use hashed passwords!)
        IF @StoredPassword = @Password
        BEGIN
            SET @Status = '200';
            SET @StatusMsg = 'Login successful';
            
            -- Return user data (without password)
            SELECT 
                UserId,
                Name
            FROM Users
            WHERE UserId = @UserId;
        END
        ELSE
        BEGIN
            SET @Status = '401';
            SET @StatusMsg = 'Invalid username or password';
        END
    END TRY
    BEGIN CATCH
        SET @Status = '500';
        SET @StatusMsg = ERROR_MESSAGE();
    END CATCH
END
GO

-- Test the procedure:
-- DECLARE @Status VARCHAR(10), @StatusMsg NVARCHAR(MAX);
-- EXEC [sp_LoginUser] 'poruvai', '2255', @Status OUTPUT, @StatusMsg OUTPUT;
-- SELECT @Status AS Status, @StatusMsg AS StatusMsg;
