import { Router } from 'express';
import moduleRoutes from './accessModule/routes/accessModuleRoutes';
import featureGroupRoutes from './accessFeatureGroup/routes/accessFeatureGroupRoutes';
import featureRoutes from './accessFeature/routes/accessFeatureRoutes';
import permissionRoutes from './accessPermission/routes/permissionRoutes';
import accessRoleRoutes from './accessRole/routes/accessRoleRoutes';
import userRoleRoutes from './accessRole/routes/userRoleRoutes';
import profileAccessRoleRoutes from './accessRole/routes/profileAccessRoleRoutes';
import userMenuRoutes from './userMenu/routes/userMenuRoutes';


const router = Router();

// Module routes
router.use('/modules', moduleRoutes);

// Feature group routes
router.use('/featureGroups', featureGroupRoutes);

// Feature routes
router.use('/features', featureRoutes);

// Permission routes
router.use('/permissions', permissionRoutes);

// Role routes
router.use('/roles', accessRoleRoutes);

// User routes
router.use('/users', userRoleRoutes);

// User menu routes
router.use('/users', userMenuRoutes);

// Profile routes (for role management)
router.use('/profiles', profileAccessRoleRoutes);

export default router;