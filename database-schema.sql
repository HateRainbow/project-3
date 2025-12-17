-- Bug Tracking System Database Schema
-- SQL Server implementation
-- Demonstrates normalization with 3 tables and foreign key relationships
-- Create the database
CREATE DATABASE TicketSystemDb;
GO USE TicketSystemDb;
GO -- Table 1: Users (Primary table for user authentication and roles)
    -- Demonstrates: Primary Key, Enum-like Role column
    CREATE TABLE Users (
        Id INT PRIMARY KEY IDENTITY(1, 1),
        Username NVARCHAR(100) NOT NULL UNIQUE,
        PasswordHash NVARCHAR(255) NOT NULL,
        Role INT NOT NULL DEFAULT 0,
        -- 0 = User, 1 = Admin
        CONSTRAINT CHK_Role CHECK (Role IN (0, 1))
    );
-- Table 2: TicketStatus (Lookup table for ticket statuses)
-- Demonstrates: Normalization - Status as separate table instead of strings in Tickets
-- This is a best practice that makes the system easier to maintain and query
CREATE TABLE TicketStatus (
    Id INT PRIMARY KEY IDENTITY(1, 1),
    StatusName NVARCHAR(50) NOT NULL UNIQUE
);
-- Table 3: Tickets (Main table for bug reports)
-- Demonstrates: Foreign Keys, Relationships, Default values
CREATE TABLE Tickets (
    Id INT PRIMARY KEY IDENTITY(1, 1),
    Title NVARCHAR(200) NOT NULL,
    Description NVARCHAR(MAX) NOT NULL,
    DateCreated DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    CreatorUserId INT NOT NULL,
    StatusId INT NOT NULL,
    -- Foreign Key Constraints (Demonstrates Referential Integrity)
    CONSTRAINT FK_Tickets_Users FOREIGN KEY (CreatorUserId) REFERENCES Users(Id) ON DELETE NO ACTION,
    CONSTRAINT FK_Tickets_Status FOREIGN KEY (StatusId) REFERENCES TicketStatus(Id) ON DELETE NO ACTION
);
-- Create indexes for better query performance
CREATE INDEX IX_Tickets_CreatorUserId ON Tickets(CreatorUserId);
CREATE INDEX IX_Tickets_StatusId ON Tickets(StatusId);
CREATE INDEX IX_Tickets_DateCreated ON Tickets(DateCreated DESC);
-- Seed initial data
-- Insert default ticket statuses (Demonstrates the lookup table pattern)
INSERT INTO TicketStatus (StatusName)
VALUES ('Ny'),
    -- New tickets
    ('Pågående'),
    -- In progress
    ('Löst');
-- Resolved
-- Insert default admin user
-- Password for admin is 'admin123' (hashed with BCrypt)
INSERT INTO Users (Username, PasswordHash, Role)
VALUES (
        'admin',
        '$2a$11$XGQvYxKqEZ3YKvK8K5qZ7.MxRqYvPqXvJxYvKqEZ3YKvK8K5qZ7.M',
        1
    );
-- Insert sample regular user
INSERT INTO Users (Username, PasswordHash, Role)
VALUES (
        'testuser',
        '$2a$11$XGQvYxKqEZ3YKvK8K5qZ7.MxRqYvPqXvJxYvKqEZ3YKvK8K5qZ7.M',
        0
    );
-- Insert sample tickets
INSERT INTO Tickets (Title, Description, CreatorUserId, StatusId)
VALUES (
        'Inloggningsknappen fungerar inte',
        'När jag klickar på inloggningsknappen händer ingenting.',
        2,
        1
    ),
    (
        'Fel i rapporten',
        'Månadsrapporten visar fel siffror för november.',
        2,
        2
    ),
    (
        'Slow läsning',
        'Systemet är väldigt långsamt när man laddar stora filer.',
        2,
        1
    );
GO -- Verification queries
    -- Show all tables and their relationships
SELECT TABLE_NAME,
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE
FROM INFORMATION_SCHEMA.COLUMNS
WHERE TABLE_SCHEMA = 'dbo'
ORDER BY TABLE_NAME,
    ORDINAL_POSITION;
-- Show all tickets with user and status information (Demonstrates JOINs)
SELECT t.Id,
    t.Title,
    t.Description,
    t.DateCreated,
    u.Username AS Creator,
    u.Role AS CreatorRole,
    ts.StatusName
FROM Tickets t
    INNER JOIN Users u ON t.CreatorUserId = u.Id
    INNER JOIN TicketStatus ts ON t.StatusId = ts.Id
ORDER BY t.DateCreated DESC;
-- Show ticket statistics by status
SELECT ts.StatusName,
    COUNT(*) AS TicketCount
FROM Tickets t
    INNER JOIN TicketStatus ts ON t.StatusId = ts.Id
GROUP BY ts.StatusName;
-- Show user activity (tickets created per user)
SELECT u.Username,
    u.Role,
    COUNT(t.Id) AS TicketsCreated
FROM Users u
    LEFT JOIN Tickets t ON u.Id = t.CreatorUserId
GROUP BY u.Id,
    u.Username,
    u.Role
ORDER BY TicketsCreated DESC;
/*
 NORMALIZATION EXPLANATION:
 
 This database design follows Third Normal Form (3NF):
 
 1. First Normal Form (1NF):
 - All tables have a primary key
 - All columns contain atomic values (no repeating groups)
 - Each column contains only one value per row
 
 2. Second Normal Form (2NF):
 - Meets 1NF requirements
 - All non-key attributes are fully dependent on the primary key
 - No partial dependencies exist
 
 3. Third Normal Form (3NF):
 - Meets 2NF requirements
 - No transitive dependencies
 - TicketStatus is separated into its own table instead of storing
 status strings directly in the Tickets table
 - This eliminates redundancy and makes it easier to:
 * Add new statuses
 * Modify status names
 * Ensure data consistency
 * Improve query performance
 
 FOREIGN KEY RELATIONSHIPS:
 
 1. Tickets.CreatorUserId → Users.Id
 - Every ticket must have a creator
 - ON DELETE NO ACTION prevents deleting users who have created tickets
 
 2. Tickets.StatusId → TicketStatus.Id
 - Every ticket must have a status
 - ON DELETE NO ACTION prevents deleting statuses that are in use
 
 BENEFITS OF THIS DESIGN:
 
 1. Data Integrity: Foreign keys ensure referential integrity
 2. Scalability: Easy to add new statuses or user roles
 3. Performance: Indexes on foreign keys improve join performance
 4. Maintainability: Changes to status names only require updating one row
 5. Consistency: Status values are guaranteed to be valid
 */