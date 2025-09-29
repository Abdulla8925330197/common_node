BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[AccessPermission] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermission_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermission_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [Description] VARCHAR(500) NOT NULL,
    [State] VARCHAR(20) NOT NULL,
    [StartDateTime] DATETIME2,
    [EndDateTime] DATETIME2,
    CONSTRAINT [AccessPermission_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionPermissionGroup] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionPermissionGroup_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionPermissionGroup_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    [PermissionGroupID] INT NOT NULL,
    CONSTRAINT [AccessPermissionPermissionGroup_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessPermissionPermissionGroup_PermissionID_PermissionGroupID_key] UNIQUE NONCLUSTERED ([PermissionID],[PermissionGroupID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionFeature] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionFeature_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionFeature_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    [FeatureID] INT NOT NULL,
    CONSTRAINT [AccessPermissionFeature_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessPermissionFeature_PermissionID_FeatureID_key] UNIQUE NONCLUSTERED ([PermissionID],[FeatureID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionFeatureAction] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionFeatureAction_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionFeatureAction_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionFeatureID] INT NOT NULL,
    [ActionID] INT NOT NULL,
    CONSTRAINT [AccessPermissionFeatureAction_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRole] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRole_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRole_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [Description] VARCHAR(500) NOT NULL,
    [State] VARCHAR(20) NOT NULL,
    [StartDate] DATETIME2,
    [EndDate] DATETIME2,
    [CategoryID] INT,
    [FunctionalAreaID] INT,
    [RetentionPolicy] VARCHAR(50),
    CONSTRAINT [AccessRole_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRoleCategory] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleCategory_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleCategory_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [HasTier] BIT NOT NULL CONSTRAINT [AccessRoleCategory_HasTier_df] DEFAULT 0,
    [HasClassification] BIT NOT NULL CONSTRAINT [AccessRoleCategory_HasClassification_df] DEFAULT 0,
    [RequiresContract] BIT NOT NULL CONSTRAINT [AccessRoleCategory_RequiresContract_df] DEFAULT 0,
    [ContractTypeID] INT,
    [ContractTypeName] VARCHAR(255),
    [ContractTypeHref] VARCHAR(500),
    [RequiresTraining] BIT NOT NULL CONSTRAINT [AccessRoleCategory_RequiresTraining_df] DEFAULT 0,
    CONSTRAINT [AccessRoleCategory_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRolePermission] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRolePermission_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRolePermission_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [RoleID] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    CONSTRAINT [AccessRolePermission_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessRolePermission_RoleID_PermissionID_key] UNIQUE NONCLUSTERED ([RoleID],[PermissionID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRolePermissionGroup] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRolePermissionGroup_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRolePermissionGroup_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [RoleID] INT NOT NULL,
    [PermissionGroupID] INT NOT NULL,
    CONSTRAINT [AccessRolePermissionGroup_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessRolePermissionGroup_RoleID_PermissionGroupID_key] UNIQUE NONCLUSTERED ([RoleID],[PermissionGroupID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRoleAlignment] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleAlignment_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleAlignment_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [RoleID] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL CONSTRAINT [AccessRoleAlignment_Type_df] DEFAULT 'CLIENT',
    [ClientID] INT,
    [StartDateTime] DATETIME2,
    [EndDateTime] DATETIME2,
    [Status] VARCHAR(20) NOT NULL,
    CONSTRAINT [AccessRoleAlignment_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRoleTag] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleTag_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleTag_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [RoleID] INT NOT NULL,
    [Key] VARCHAR(100) NOT NULL,
    [Value] VARCHAR(255) NOT NULL,
    CONSTRAINT [AccessRoleTag_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRoleNotification] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleNotification_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleNotification_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [RoleID] INT NOT NULL,
    [Type] VARCHAR(50) NOT NULL,
    [Email] VARCHAR(255) NOT NULL,
    CONSTRAINT [AccessRoleNotification_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessRoleLink] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleLink_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessRoleLink_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [RoleID] INT NOT NULL,
    [Rel] VARCHAR(100) NOT NULL,
    [Href] VARCHAR(500) NOT NULL,
    [Method] VARCHAR(10) NOT NULL,
    [ContentType] VARCHAR(100) NOT NULL,
    [Authenticate] BIT NOT NULL CONSTRAINT [AccessRoleLink_Authenticate_df] DEFAULT 1,
    CONSTRAINT [AccessRoleLink_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[ProfileAccessRole] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [ProfileAccessRole_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [ProfileAccessRole_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [ProfileID] INT NOT NULL,
    [RoleID] INT NOT NULL,
    CONSTRAINT [ProfileAccessRole_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [ProfileAccessRole_ProfileID_RoleID_key] UNIQUE NONCLUSTERED ([ProfileID],[RoleID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionRole] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionRole_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionRole_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    [RoleID] INT NOT NULL,
    CONSTRAINT [AccessPermissionRole_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessPermissionRole_PermissionID_RoleID_key] UNIQUE NONCLUSTERED ([PermissionID],[RoleID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionTag] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionTag_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionTag_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    [Key] VARCHAR(100) NOT NULL,
    [Value] VARCHAR(255) NOT NULL,
    CONSTRAINT [AccessPermissionTag_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionNotification] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionNotification_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionNotification_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    [Type] VARCHAR(50) NOT NULL,
    [Email] VARCHAR(255) NOT NULL,
    CONSTRAINT [AccessPermissionNotification_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessPermissionLink] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionLink_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessPermissionLink_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [PermissionID] INT NOT NULL,
    [Rel] VARCHAR(100) NOT NULL,
    [Href] VARCHAR(500) NOT NULL,
    [Method] VARCHAR(10) NOT NULL,
    [ContentType] VARCHAR(100) NOT NULL,
    [Authenticate] BIT NOT NULL CONSTRAINT [AccessPermissionLink_Authenticate_df] DEFAULT 1,
    CONSTRAINT [AccessPermissionLink_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_permission_state] ON [dbo].[AccessPermission]([State]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_permission_name] ON [dbo].[AccessPermission]([Name]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_permission_dates] ON [dbo].[AccessPermission]([StartDateTime], [EndDateTime]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_role_state] ON [dbo].[AccessRole]([State]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_role_name] ON [dbo].[AccessRole]([Name]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_role_dates] ON [dbo].[AccessRole]([StartDate], [EndDate]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_role_tag] ON [dbo].[AccessRoleTag]([RoleID], [Key]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_profile_access_role_profile] ON [dbo].[ProfileAccessRole]([ProfileID]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_profile_access_role_role] ON [dbo].[ProfileAccessRole]([RoleID]);

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermission] ADD CONSTRAINT [AccessPermission_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermission] ADD CONSTRAINT [AccessPermission_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionPermissionGroup] ADD CONSTRAINT [AccessPermissionPermissionGroup_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionPermissionGroup] ADD CONSTRAINT [AccessPermissionPermissionGroup_PermissionGroupID_fkey] FOREIGN KEY ([PermissionGroupID]) REFERENCES [dbo].[PermissionGroup]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionFeature] ADD CONSTRAINT [AccessPermissionFeature_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionFeature] ADD CONSTRAINT [AccessPermissionFeature_FeatureID_fkey] FOREIGN KEY ([FeatureID]) REFERENCES [dbo].[AccessFeature]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionFeatureAction] ADD CONSTRAINT [AccessPermissionFeatureAction_PermissionFeatureID_fkey] FOREIGN KEY ([PermissionFeatureID]) REFERENCES [dbo].[AccessPermissionFeature]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionFeatureAction] ADD CONSTRAINT [AccessPermissionFeatureAction_ActionID_fkey] FOREIGN KEY ([ActionID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRole] ADD CONSTRAINT [AccessRole_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRole] ADD CONSTRAINT [AccessRole_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRole] ADD CONSTRAINT [AccessRole_CategoryID_fkey] FOREIGN KEY ([CategoryID]) REFERENCES [dbo].[AccessRoleCategory]([ID]) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRole] ADD CONSTRAINT [AccessRole_FunctionalAreaID_fkey] FOREIGN KEY ([FunctionalAreaID]) REFERENCES [dbo].[FunctionalArea]([ID]) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRolePermission] ADD CONSTRAINT [AccessRolePermission_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRolePermission] ADD CONSTRAINT [AccessRolePermission_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRolePermissionGroup] ADD CONSTRAINT [AccessRolePermissionGroup_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRolePermissionGroup] ADD CONSTRAINT [AccessRolePermissionGroup_PermissionGroupID_fkey] FOREIGN KEY ([PermissionGroupID]) REFERENCES [dbo].[PermissionGroup]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRoleAlignment] ADD CONSTRAINT [AccessRoleAlignment_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRoleAlignment] ADD CONSTRAINT [AccessRoleAlignment_ClientID_fkey] FOREIGN KEY ([ClientID]) REFERENCES [dbo].[Client]([ID]) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRoleTag] ADD CONSTRAINT [AccessRoleTag_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRoleNotification] ADD CONSTRAINT [AccessRoleNotification_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessRoleLink] ADD CONSTRAINT [AccessRoleLink_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ProfileAccessRole] ADD CONSTRAINT [ProfileAccessRole_ProfileID_fkey] FOREIGN KEY ([ProfileID]) REFERENCES [dbo].[Profile]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ProfileAccessRole] ADD CONSTRAINT [ProfileAccessRole_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionRole] ADD CONSTRAINT [AccessPermissionRole_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionRole] ADD CONSTRAINT [AccessPermissionRole_RoleID_fkey] FOREIGN KEY ([RoleID]) REFERENCES [dbo].[AccessRole]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionTag] ADD CONSTRAINT [AccessPermissionTag_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionNotification] ADD CONSTRAINT [AccessPermissionNotification_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessPermissionLink] ADD CONSTRAINT [AccessPermissionLink_PermissionID_fkey] FOREIGN KEY ([PermissionID]) REFERENCES [dbo].[AccessPermission]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
