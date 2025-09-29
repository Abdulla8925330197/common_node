BEGIN TRY

BEGIN TRAN;

-- AlterTable
ALTER TABLE [dbo].[VendorVenue] DROP CONSTRAINT [VendorVenue_PhoneNumber_df];
ALTER TABLE [dbo].[VendorVenue] ADD CONSTRAINT [VendorVenue_PhoneNumber_df] DEFAULT 'default ohne' FOR [PhoneNumber];

-- CreateTable
CREATE TABLE [dbo].[AccessModulePlacement] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ModuleID] INT NOT NULL,
    [Placement] VARCHAR(50) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModulePlacement_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModulePlacement_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessModulePlacement_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessModulePlacement_ModuleID_Placement_key] UNIQUE NONCLUSTERED ([ModuleID],[Placement])
);

-- CreateTable
CREATE TABLE [dbo].[AccessModuleTag] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ModuleID] INT NOT NULL,
    [Key] VARCHAR(100) NOT NULL,
    [Value] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModuleTag_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModuleTag_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessModuleTag_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessModuleLink] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ModuleID] INT NOT NULL,
    [Rel] VARCHAR(100) NOT NULL,
    [Href] VARCHAR(500) NOT NULL,
    [Method] VARCHAR(10) NOT NULL,
    [ContentType] VARCHAR(100) NOT NULL,
    [Authenticate] BIT NOT NULL CONSTRAINT [AccessModuleLink_Authenticate_df] DEFAULT 1,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModuleLink_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModuleLink_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessModuleLink_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessModuleNotification] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ModuleID] INT NOT NULL,
    [Type] VARCHAR(50) NOT NULL,
    [Email] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModuleNotification_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModuleNotification_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessModuleNotification_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessModule] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModule_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessModule_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [URN] VARCHAR(255) NOT NULL,
    [Description] VARCHAR(500) NOT NULL,
    [State] VARCHAR(20) NOT NULL,
    [DisplayOrder] INT NOT NULL,
    [Icon] VARCHAR(100),
    [Path] VARCHAR(500),
    [ParentID] INT,
    [Level] INT NOT NULL CONSTRAINT [AccessModule_Level_df] DEFAULT 0,
    [MaterializedPath] VARCHAR(500),
    [HasChildren] BIT NOT NULL CONSTRAINT [AccessModule_HasChildren_df] DEFAULT 0,
    [ChildrenDisplayLayoutType] VARCHAR(20),
    [ChildrenDisplayLayoutModel] TEXT,
    [FeatureGroupDisplayLayoutType] VARCHAR(20),
    [FeatureGroupDisplayLayoutModel] TEXT,
    CONSTRAINT [AccessModule_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessModule_URN_key] UNIQUE NONCLUSTERED ([URN])
);

-- AddForeignKey
ALTER TABLE [dbo].[AccessModulePlacement] ADD CONSTRAINT [AccessModulePlacement_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModulePlacement] ADD CONSTRAINT [AccessModulePlacement_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModulePlacement] ADD CONSTRAINT [AccessModulePlacement_ModuleID_fkey] FOREIGN KEY ([ModuleID]) REFERENCES [dbo].[AccessModule]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleTag] ADD CONSTRAINT [AccessModuleTag_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleTag] ADD CONSTRAINT [AccessModuleTag_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleTag] ADD CONSTRAINT [AccessModuleTag_ModuleID_fkey] FOREIGN KEY ([ModuleID]) REFERENCES [dbo].[AccessModule]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleLink] ADD CONSTRAINT [AccessModuleLink_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleLink] ADD CONSTRAINT [AccessModuleLink_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleLink] ADD CONSTRAINT [AccessModuleLink_ModuleID_fkey] FOREIGN KEY ([ModuleID]) REFERENCES [dbo].[AccessModule]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleNotification] ADD CONSTRAINT [AccessModuleNotification_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleNotification] ADD CONSTRAINT [AccessModuleNotification_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModuleNotification] ADD CONSTRAINT [AccessModuleNotification_ModuleID_fkey] FOREIGN KEY ([ModuleID]) REFERENCES [dbo].[AccessModule]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModule] ADD CONSTRAINT [AccessModule_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModule] ADD CONSTRAINT [AccessModule_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessModule] ADD CONSTRAINT [AccessModule_ParentID_fkey] FOREIGN KEY ([ParentID]) REFERENCES [dbo].[AccessModule]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
