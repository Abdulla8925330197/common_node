/*
  Warnings:

  - A unique constraint covering the columns `[Name]` on the table `State` will be added. If there are existing duplicate values, this will fail.

*/
BEGIN TRY

BEGIN TRAN;

-- AlterTable
ALTER TABLE [dbo].[State] ADD [Abbreviation] VARCHAR(255);

-- CreateIndex
ALTER TABLE [dbo].[State] ADD CONSTRAINT [State_Name_key] UNIQUE NONCLUSTERED ([Name]);

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
