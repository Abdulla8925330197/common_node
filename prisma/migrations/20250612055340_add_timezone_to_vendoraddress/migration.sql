BEGIN TRY

BEGIN TRAN;

-- AlterTable
ALTER TABLE [dbo].[VendorAddressDetails] ADD [TimezoneID] INT;

-- AddForeignKey
ALTER TABLE [dbo].[VendorAddressDetails] ADD CONSTRAINT [VendorAddressDetails_TimezoneID_fkey] FOREIGN KEY ([TimezoneID]) REFERENCES [dbo].[TimeZone]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
