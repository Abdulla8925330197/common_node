BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureGroup] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroup_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroup_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [URN] VARCHAR(255) NOT NULL,
    [Description] VARCHAR(500) NOT NULL,
    [State] VARCHAR(20) NOT NULL,
    [DisplayOrder] INT NOT NULL,
    [Icon] VARCHAR(100),
    [Path] VARCHAR(500),
    [ModuleID] INT NOT NULL,
    [ParentID] INT,
    [Level] INT NOT NULL CONSTRAINT [AccessFeatureGroup_Level_df] DEFAULT 0,
    [MaterializedPath] VARCHAR(500),
    [HasChildren] BIT NOT NULL CONSTRAINT [AccessFeatureGroup_HasChildren_df] DEFAULT 0,
    [ChildrenDisplayLayoutType] VARCHAR(20),
    [ChildrenDisplayLayoutModel] TEXT,
    [FeatureDisplayLayoutType] VARCHAR(50),
    [FeatureDisplayLayoutModel] TEXT,
    [ActionDisplayLayoutType] VARCHAR(20) CONSTRAINT [AccessFeatureGroup_ActionDisplayLayoutType_df] DEFAULT 'STACK',
    [ActionDisplayLayoutModel] TEXT,
    CONSTRAINT [AccessFeatureGroup_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessFeatureGroup_URN_key] UNIQUE NONCLUSTERED ([URN])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeature] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeature_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeature_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [URN] VARCHAR(255) NOT NULL,
    [Description] VARCHAR(500) NOT NULL,
    [State] VARCHAR(20) NOT NULL,
    [DisplayOrder] INT NOT NULL,
    [PermissionKey] VARCHAR(255) NOT NULL,
    [Icon] VARCHAR(100),
    [Path] VARCHAR(500),
    [Required] BIT NOT NULL CONSTRAINT [AccessFeature_Required_df] DEFAULT 0,
    [FeatureGroupID] INT NOT NULL,
    [ActionDisplayLayoutType] VARCHAR(20),
    [ActionDisplayLayoutModel] NVARCHAR(max),
    CONSTRAINT [AccessFeature_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessFeature_URN_key] UNIQUE NONCLUSTERED ([URN])
);

-- CreateTable
CREATE TABLE [dbo].[AccessAction] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessAction_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessAction_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    [Type] VARCHAR(20) NOT NULL,
    [Name] VARCHAR(255) NOT NULL,
    [Description] VARCHAR(500) NOT NULL,
    [URN] VARCHAR(255) NOT NULL,
    [Property] VARCHAR(255) NOT NULL,
    [ValueType] VARCHAR(20) NOT NULL,
    [DefaultValue] VARCHAR(255),
    [State] VARCHAR(20) NOT NULL,
    [PermissionKey] VARCHAR(255) NOT NULL,
    [Path] VARCHAR(500),
    [DisplayOrder] INT NOT NULL,
    [Required] BIT NOT NULL CONSTRAINT [AccessAction_Required_df] DEFAULT 0,
    [FeatureID] INT NOT NULL,
    CONSTRAINT [AccessAction_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessAction_URN_key] UNIQUE NONCLUSTERED ([URN])
);

-- CreateTable
CREATE TABLE [dbo].[AccessActionLink] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ActionID] INT NOT NULL,
    [Rel] VARCHAR(100) NOT NULL,
    [Href] VARCHAR(500) NOT NULL,
    [Method] VARCHAR(10) NOT NULL,
    [ContentType] VARCHAR(100) NOT NULL,
    [Authenticate] BIT NOT NULL CONSTRAINT [AccessActionLink_Authenticate_df] DEFAULT 1,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionLink_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionLink_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessActionLink_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessActionDependency] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ActionID] INT NOT NULL,
    [DependencyKey] VARCHAR(255) NOT NULL,
    [DependencyID] INT NOT NULL,
    [Effect] VARCHAR(20) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionDependency_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionDependency_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessActionDependency_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessActionDependency_ActionID_DependencyID_key] UNIQUE NONCLUSTERED ([ActionID],[DependencyID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessActionConflict] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ActionID] INT NOT NULL,
    [ConflictID] INT NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionConflict_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionConflict_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessActionConflict_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessActionConflict_ActionID_ConflictID_key] UNIQUE NONCLUSTERED ([ActionID],[ConflictID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessActionNotification] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ActionID] INT NOT NULL,
    [Type] VARCHAR(50) NOT NULL,
    [Email] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionNotification_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionNotification_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessActionNotification_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessActionTags] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [ActionID] INT NOT NULL,
    [Key] VARCHAR(100) NOT NULL,
    [Value] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionTags_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessActionTags_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessActionTags_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureGroupPlacement] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureGroupID] INT NOT NULL,
    [Placement] VARCHAR(50) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupPlacement_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupPlacement_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureGroupPlacement_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessFeatureGroupPlacement_FeatureGroupID_Placement_key] UNIQUE NONCLUSTERED ([FeatureGroupID],[Placement])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureGroupTag] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureGroupID] INT NOT NULL,
    [Key] VARCHAR(100) NOT NULL,
    [Value] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupTag_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupTag_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureGroupTag_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureGroupLink] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureGroupID] INT NOT NULL,
    [Rel] VARCHAR(100) NOT NULL,
    [Href] VARCHAR(500) NOT NULL,
    [Method] VARCHAR(10) NOT NULL,
    [ContentType] VARCHAR(100) NOT NULL,
    [Authenticate] BIT NOT NULL CONSTRAINT [AccessFeatureGroupLink_Authenticate_df] DEFAULT 1,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupLink_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupLink_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureGroupLink_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeaturePlacement] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureID] INT NOT NULL,
    [Placement] VARCHAR(50) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeaturePlacement_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeaturePlacement_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeaturePlacement_pkey] PRIMARY KEY CLUSTERED ([ID]),
    CONSTRAINT [AccessFeaturePlacement_FeatureID_Placement_key] UNIQUE NONCLUSTERED ([FeatureID],[Placement])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureTag] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureID] INT NOT NULL,
    [Key] VARCHAR(100) NOT NULL,
    [Value] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureTag_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureTag_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureTag_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureLink] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureID] INT NOT NULL,
    [Rel] VARCHAR(100) NOT NULL,
    [Href] VARCHAR(500) NOT NULL,
    [Method] VARCHAR(10) NOT NULL,
    [ContentType] VARCHAR(100) NOT NULL,
    [Authenticate] BIT NOT NULL CONSTRAINT [AccessFeatureLink_Authenticate_df] DEFAULT 1,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureLink_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureLink_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureLink_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureNotification] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureID] INT NOT NULL,
    [Type] VARCHAR(50) NOT NULL,
    [Email] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureNotification_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureNotification_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureNotification_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateTable
CREATE TABLE [dbo].[AccessFeatureGroupNotification] (
    [ID] INT NOT NULL IDENTITY(1,1),
    [FeatureGroupID] INT NOT NULL,
    [Type] VARCHAR(50) NOT NULL,
    [Email] VARCHAR(255) NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupNotification_CreatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [CreatedBy] INT NOT NULL,
    [UpdatedAt] DATETIME2 NOT NULL CONSTRAINT [AccessFeatureGroupNotification_UpdatedAt_df] DEFAULT CURRENT_TIMESTAMP,
    [UpdatedBy] INT NOT NULL,
    CONSTRAINT [AccessFeatureGroupNotification_pkey] PRIMARY KEY CLUSTERED ([ID])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_feature_state] ON [dbo].[AccessFeature]([State]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_feature_group_id] ON [dbo].[AccessFeature]([FeatureGroupID]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_feature_permission_key] ON [dbo].[AccessFeature]([PermissionKey]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_feature_urn] ON [dbo].[AccessFeature]([URN]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_action_state] ON [dbo].[AccessAction]([State]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_action_feature] ON [dbo].[AccessAction]([FeatureID]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_action_permission_key] ON [dbo].[AccessAction]([PermissionKey]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [idx_access_action_urn] ON [dbo].[AccessAction]([URN]);

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroup] ADD CONSTRAINT [AccessFeatureGroup_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroup] ADD CONSTRAINT [AccessFeatureGroup_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroup] ADD CONSTRAINT [AccessFeatureGroup_ModuleID_fkey] FOREIGN KEY ([ModuleID]) REFERENCES [dbo].[AccessModule]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroup] ADD CONSTRAINT [AccessFeatureGroup_ParentID_fkey] FOREIGN KEY ([ParentID]) REFERENCES [dbo].[AccessFeatureGroup]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeature] ADD CONSTRAINT [AccessFeature_FeatureGroupID_fkey] FOREIGN KEY ([FeatureGroupID]) REFERENCES [dbo].[AccessFeatureGroup]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeature] ADD CONSTRAINT [AccessFeature_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeature] ADD CONSTRAINT [AccessFeature_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessAction] ADD CONSTRAINT [AccessAction_FeatureID_fkey] FOREIGN KEY ([FeatureID]) REFERENCES [dbo].[AccessFeature]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessAction] ADD CONSTRAINT [AccessAction_CreatedBy_fkey] FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessAction] ADD CONSTRAINT [AccessAction_UpdatedBy_fkey] FOREIGN KEY ([UpdatedBy]) REFERENCES [dbo].[Profile]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionLink] ADD CONSTRAINT [AccessActionLink_ActionID_fkey] FOREIGN KEY ([ActionID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionDependency] ADD CONSTRAINT [AccessActionDependency_ActionID_fkey] FOREIGN KEY ([ActionID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionDependency] ADD CONSTRAINT [AccessActionDependency_DependencyID_fkey] FOREIGN KEY ([DependencyID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionConflict] ADD CONSTRAINT [AccessActionConflict_ActionID_fkey] FOREIGN KEY ([ActionID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionConflict] ADD CONSTRAINT [AccessActionConflict_ConflictID_fkey] FOREIGN KEY ([ConflictID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionNotification] ADD CONSTRAINT [AccessActionNotification_ActionID_fkey] FOREIGN KEY ([ActionID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessActionTags] ADD CONSTRAINT [AccessActionTags_ActionID_fkey] FOREIGN KEY ([ActionID]) REFERENCES [dbo].[AccessAction]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroupPlacement] ADD CONSTRAINT [AccessFeatureGroupPlacement_FeatureGroupID_fkey] FOREIGN KEY ([FeatureGroupID]) REFERENCES [dbo].[AccessFeatureGroup]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroupTag] ADD CONSTRAINT [AccessFeatureGroupTag_FeatureGroupID_fkey] FOREIGN KEY ([FeatureGroupID]) REFERENCES [dbo].[AccessFeatureGroup]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroupLink] ADD CONSTRAINT [AccessFeatureGroupLink_FeatureGroupID_fkey] FOREIGN KEY ([FeatureGroupID]) REFERENCES [dbo].[AccessFeatureGroup]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeaturePlacement] ADD CONSTRAINT [AccessFeaturePlacement_FeatureID_fkey] FOREIGN KEY ([FeatureID]) REFERENCES [dbo].[AccessFeature]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureTag] ADD CONSTRAINT [AccessFeatureTag_FeatureID_fkey] FOREIGN KEY ([FeatureID]) REFERENCES [dbo].[AccessFeature]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureLink] ADD CONSTRAINT [AccessFeatureLink_FeatureID_fkey] FOREIGN KEY ([FeatureID]) REFERENCES [dbo].[AccessFeature]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureNotification] ADD CONSTRAINT [AccessFeatureNotification_FeatureID_fkey] FOREIGN KEY ([FeatureID]) REFERENCES [dbo].[AccessFeature]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AccessFeatureGroupNotification] ADD CONSTRAINT [AccessFeatureGroupNotification_FeatureGroupID_fkey] FOREIGN KEY ([FeatureGroupID]) REFERENCES [dbo].[AccessFeatureGroup]([ID]) ON DELETE CASCADE ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
