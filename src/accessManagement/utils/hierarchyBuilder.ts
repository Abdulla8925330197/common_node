export interface HierarchyNode<T = any> {
  data: T;
  children: HierarchyNode<T>[];
}

export interface HierarchyOptions {
  placements?: string[];
  includeDeleted?: boolean;
  maxDepth?: number;
}

export class HierarchyBuilder {
  /**
   * Build tree structure from flat list with parent-child relationships
   */
  static buildTree<T extends { id: number; parentId: number | null }>(
    items: T[],
    orderBy?: (a: T, b: T) => number
  ): HierarchyNode<T>[] {
    const itemMap: Map<number, HierarchyNode<T>> = new Map<number, HierarchyNode<T>>();
    const roots: HierarchyNode<T>[] = [];

    // First pass: create all nodes
    items.forEach(item => {
      itemMap.set(item.id, { data: item, children: [] });
    });

    // Second pass: build relationships
    items.forEach(item => {
      const node = itemMap.get(item.id)!;
      
      if (item.parentId === null) {
        roots.push(node);
      } else {
        const parent = itemMap.get(item.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          // Orphaned node - treat as root
          roots.push(node);
        }
      }
    });

    // Sort if orderBy function provided
    if (orderBy) {
      const sortNodes = (nodes: HierarchyNode<T>[]): void => {
        nodes.sort((a: HierarchyNode<T>, b: HierarchyNode<T>) => orderBy(a.data, b.data));
        nodes.forEach((node: HierarchyNode<T>) => sortNodes(node.children));
      };
      sortNodes(roots);
    }

    return roots;
  }

  /**
   * Flatten tree structure back to array
   */
  static flattenTree<T>(nodes: HierarchyNode<T>[]): T[] {
    const result: T[] = [];
    
    const traverse = (node: HierarchyNode<T>): void => {
      result.push(node.data);
      node.children.forEach((child: HierarchyNode<T>) => traverse(child));
    };
    
    nodes.forEach((node: HierarchyNode<T>) => traverse(node));
    return result;
  }

  /**
   * Find node in tree by predicate
   */
  static findNode<T>(
    nodes: HierarchyNode<T>[],
    predicate: (data: T) => boolean
  ): HierarchyNode<T> | null {
    for (const node of nodes) {
      if (predicate(node.data)) {
        return node;
      }
      const found: HierarchyNode<T> | null = this.findNode(node.children, predicate);
      if (found) {
        return found;
      }
    }
    return null;
  }

  /**
   * Get ancestors of a node
   */
  static getAncestors<T extends { id: number; parentId: number | null }>(
    items: T[],
    nodeId: number
  ): T[] {
    const itemMap: Map<number, T> = new Map<number, T>(items.map((item: T) => [item.id, item]));
    const ancestors: T[] = [];
    
    let currentId: number | null = nodeId;
    while (currentId !== null) {
      const item: T | undefined = itemMap.get(currentId);
      if (!item) break;
      
      if (item.id !== nodeId) {
        ancestors.push(item);
      }
      currentId = item.parentId;
    }
    
    return ancestors.reverse();
  }

  /**
   * Get descendants of a node
   */
  static getDescendants<T extends { id: number; parentId: number | null }>(
    items: T[],
    nodeId: number
  ): T[] {
    const tree: HierarchyNode<T>[] = this.buildTree(items);
    const node: HierarchyNode<T> | null = this.findNode(tree, data => data.id === nodeId);
    
    if (!node) return [];
    
    // Flatten children only (not including the node itself)
    return this.flattenTree(node.children);
  }

  /**
   * Calculate depth of each node
   */
  static calculateDepths<T extends { id: number; parentId: number | null }>(
    items: T[]
  ): Map<number, number> {
    const depths: Map<number, number> = new Map<number, number>();
    const itemMap: Map<number, T> = new Map<number, T>(items.map((item: T) => [item.id, item]));
    
    const calculateDepth = (id: number): number => {
      if (depths.has(id)) {
        return depths.get(id)!;
      }
      
      const item: T | undefined = itemMap.get(id);
      if (!item || item.parentId === null) {
        depths.set(id, 0);
        return 0;
      }
      
      const parentDepth: number = calculateDepth(item.parentId);
      const depth: number = parentDepth + 1;
      depths.set(id, depth);
      return depth;
    };
    
    items.forEach((item: T) => calculateDepth(item.id));
    return depths;
  }

  /**
   * Build materialized path for nodes
   */
  static buildMaterializedPaths<T extends { id: number; parentId: number | null }>(
    items: T[]
  ): Map<number, string> {
    const paths: Map<number, string> = new Map<number, string>();
    const itemMap: Map<number, T> = new Map<number, T>(items.map((item: T) => [item.id, item]));
    
    const buildPath = (id: number): string => {
      if (paths.has(id)) {
        return paths.get(id)!;
      }
      
      const item: T | undefined = itemMap.get(id);
      if (!item || item.parentId === null) {
        const path: string = `/${id}`;
        paths.set(id, path);
        return path;
      }
      
      const parentPath: string = buildPath(item.parentId);
      const path: string = `${parentPath}/${id}`;
      paths.set(id, path);
      return path;
    };
    
    items.forEach((item: T) => buildPath(item.id));
    return paths;
  }

  /**
   * Filter nodes by placement
   */
  static filterByPlacement<T extends { id: number; placements?: { placement: string }[] }>(
    items: T[],
    placements: string[]
  ): T[] {
    return items.filter((item: T) => 
      item.placements?.some((p: { placement: string }) => placements.includes(p.placement))
    );
  }

  /**
   * Prune tree to max depth
   */
  static pruneToDepth<T>(
    nodes: HierarchyNode<T>[],
    maxDepth: number,
    currentDepth: number = 0
  ): HierarchyNode<T>[] {
    if (currentDepth >= maxDepth) {
      return nodes.map((node: HierarchyNode<T>) => ({ ...node, children: [] }));
    }
    
    return nodes.map((node: HierarchyNode<T>) => ({
      ...node,
      children: this.pruneToDepth(node.children, maxDepth, currentDepth + 1)
    }));
  }
}