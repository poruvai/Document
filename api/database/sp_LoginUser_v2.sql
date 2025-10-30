-- SQL Server Stored Procedure for User Login (Version 2)
-- This version uses RETURN codes and SELECT for messages instead of OUTPUT params
-- Execute as: exec [sp_LoginUser] 'username','password'

CREATE OR ALTER PROCEDURE [dbo].[sp_LoginUser]
    @Name NVARCHAR(255),
    @Password NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @UserId INT;
    DECLARE @StoredPassword NVARCHAR(255);
    DECLARE @Status VARCHAR(10);
    DECLARE @StatusMsg NVARCHAR(MAX);
    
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
            
            -- Return error status
            SELECT @Status AS Status, @StatusMsg AS StatusMsg;
            RETURN;
        END
        
        -- Check password (Note: In production, use hashed passwords!)
        IF @StoredPassword = @Password
        BEGIN
            SET @Status = '200';
            SET @StatusMsg = 'Login successful';
            
            -- Return success status and user data
            SELECT @Status AS Status, @StatusMsg AS StatusMsg;
            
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
            
            -- Return error status
            SELECT @Status AS Status, @StatusMsg AS StatusMsg;
        END
    END TRY
    BEGIN CATCH
        SET @Status = '500';
        SET @StatusMsg = ERROR_MESSAGE();
        
        -- Return error status
        SELECT @Status AS Status, @StatusMsg AS StatusMsg;
    END CATCH
END
GO

-- Test the procedure:
-- EXEC [sp_LoginUser] 'poruvai', '2255';
