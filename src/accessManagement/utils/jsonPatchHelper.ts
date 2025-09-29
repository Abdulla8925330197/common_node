import { Operation } from 'fast-json-patch';
import { CustomError } from '../../error/customError';
import { HttpStatusCode } from 'axios';

export class JsonPatchHelper {
  /**
   * Validates JSON Patch operations against restricted paths
   */
  static validateOperations(
    operations: Operation[],
    restrictedPaths: string[]
  ): void {
    for (const operation of operations) {
      // Check if the operation path matches any restricted path
      const isRestricted = restrictedPaths.some(restrictedPath => {
        // Exact match or path starts with restricted path
        return operation.path === restrictedPath || 
               operation.path.startsWith(restrictedPath + '/');
      });

      if (isRestricted) {
        throw new CustomError(
          `Cannot modify restricted field: ${operation.path}`,
          HttpStatusCode.BadRequest
        );
      }

      // Additional validation for 'move' and 'copy' operations
      if (operation.op === 'move' || operation.op === 'copy') {
        const fromRestricted = restrictedPaths.some(restrictedPath => {
          return operation.from === restrictedPath || 
                 operation.from.startsWith(restrictedPath + '/');
        });

        if (fromRestricted) {
          throw new CustomError(
            `Cannot ${operation.op} from restricted field: ${operation.from}`,
            HttpStatusCode.BadRequest
          );
        }
      }
    }
  }

  /**
   * Common restricted paths for access management entities
   */
  static readonly AUDIT_RESTRICTED_PATHS = [
    '/state',
    '/createdAt',
    '/createdBy',
    '/updatedAt',
    '/updatedBy',
    '/deletedAt',
    '/deletedBy',
    '/id',
    '/moduleId',
    '/featureGroupId',
    '/featureId',
    '/actionId',
    '/level',
    '/materializedPath',
    '/hasChildren',
    '/hasActions',
  ];

  /**
   * Sanitizes patch operations to ensure they're safe
   */
  static sanitizeOperations(operations: Operation[]): Operation[] {
    return operations.map(op => {
      // Ensure paths start with /
      if (!op.path.startsWith('/')) {
        op.path = '/' + op.path;
      }

      // Remove any attempt to use path traversal
      op.path = op.path.replace(/\.\./g, '');

      if ((op.op === 'move' || op.op === 'copy') && op.from) {
        if (!op.from.startsWith('/')) {
          op.from = '/' + op.from;
        }
        op.from = op.from.replace(/\.\./g, '');
      }

      return op;
    });
  }

  /**
   * Creates a safe object for patching by extracting only allowed fields
   */
  static createPatchableObject<T>(
    source: T,
    allowedFields: (keyof T)[]
  ): Partial<T> {
    const patchable: Partial<T> = {};
    
    for (const field of allowedFields) {
      if (source[field] !== undefined) {
        patchable[field] = source[field];
      }
    }
    
    return patchable;
  }
}