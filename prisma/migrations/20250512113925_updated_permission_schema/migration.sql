/*
  Warnings:

  - A unique constraint covering the columns `[Name]` on the table `Permission` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[Name]` on the table `PermissionGroup` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[Name]` on the table `Role` will be added. If there are existing duplicate values, this will fail.

*/
BEGIN TRY

BEGIN TRAN;

-- AlterTable
ALTER TABLE [dbo].[Permission] ALTER COLUMN [Name] VARCHAR(255) NOT NULL;

-- CreateIndex
ALTER TABLE [dbo].[Permission] ADD CONSTRAINT [Permission_Name_key] UNIQUE NONCLUSTERED ([Name]);

-- CreateIndex
ALTER TABLE [dbo].[PermissionGroup] ADD CONSTRAINT [PermissionGroup_Name_key] UNIQUE NONCLUSTERED ([Name]);

-- CreateIndex
ALTER TABLE [dbo].[Role] ADD CONSTRAINT [Role_Name_key] UNIQUE NONCLUSTERED ([Name]);

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
