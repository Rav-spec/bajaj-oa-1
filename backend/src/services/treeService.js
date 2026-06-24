const { validateEdge } = require('../utils/validator');

function processGraphData(rawData) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const seenValidEdges = new Set();
  const childToParent = new Map();
  const parentToChildren = new Map();
  const allNodes = new Set();

  if (!Array.isArray(rawData)) {
    throw new Error("Invalid request payload: 'data' must be an array");
  }

  // Phase 1: Validate, remove duplicates, and apply multi-parent rule
  for (const item of rawData) {
    const { isValid, cleaned } = validateEdge(item);
    if (!isValid) {
      invalidEntries.push(cleaned);
      continue;
    }

    if (seenValidEdges.has(cleaned)) {
      if (!duplicateEdges.includes(cleaned)) {
        duplicateEdges.push(cleaned);
      }
      continue;
    }

    const [parent, child] = cleaned.split('->');

    // Multi-parent rule: first parent wins
    if (childToParent.has(child)) {
      // Discard silently. Do not add to invalid_entries or duplicate_edges.
      continue;
    }

    // Accept valid edge
    seenValidEdges.add(cleaned);
    childToParent.set(child, parent);
    allNodes.add(parent);
    allNodes.add(child);

    if (!parentToChildren.has(parent)) {
      parentToChildren.set(parent, []);
    }
    parentToChildren.get(parent).push(child);
  }

  // Phase 2: Identify connected components (undirected)
  const adj = {};
  for (const node of allNodes) {
    adj[node] = [];
  }
  for (const edge of seenValidEdges) {
    const [u, v] = edge.split('->');
    adj[u].push(v);
    adj[v].push(u);
  }

  const visited = new Set();
  const components = [];

  for (const node of allNodes) {
    if (!visited.has(node)) {
      const comp = [];
      const queue = [node];
      visited.add(node);
      while (queue.length > 0) {
        const curr = queue.shift();
        comp.push(curr);
        for (const neighbor of adj[curr]) {
          if (!visited.has(neighbor)) {
            visited.add(neighbor);
            queue.push(neighbor);
          }
        }
      }
      components.push(comp);
    }
  }

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let deepestTreeDepth = -1;
  let largestTreeRoot = '';

  // Helper for cycle detection (directed DFS)
  function hasCycle(compNodes) {
    const localVisited = new Set();
    const recStack = new Set();

    function dfs(node) {
      localVisited.add(node);
      recStack.add(node);
      const children = parentToChildren.get(node) || [];
      for (const child of children) {
        if (!localVisited.has(child)) {
          if (dfs(child)) return true;
        } else if (recStack.has(child)) {
          return true;
        }
      }
      recStack.delete(node);
      return false;
    }

    for (const node of compNodes) {
      if (!localVisited.has(node)) {
        if (dfs(node)) return true;
      }
    }
    return false;
  }

  // Helper to build hierarchy object representation
  function buildTreeObject(node) {
    const obj = {};
    const children = parentToChildren.get(node) || [];
    // Sort children alphabetically for deterministic response
    const sortedChildren = [...children].sort();
    for (const child of sortedChildren) {
      obj[child] = buildTreeObject(child);
    }
    return obj;
  }

  // Helper to compute depth (max root-to-leaf path length in nodes)
  function getDepth(node) {
    const children = parentToChildren.get(node) || [];
    let maxChildDepth = 0;
    for (const child of children) {
      maxChildDepth = Math.max(maxChildDepth, getDepth(child));
    }
    return 1 + maxChildDepth;
  }

  // Phase 3: Process each component
  for (const comp of components) {
    // Find root nodes (in-degree 0 in the component)
    const rootsInComp = comp.filter(node => !childToParent.has(node));

    const compHasCycle = hasCycle(comp);

    let root = '';
    if (rootsInComp.length > 0) {
      // Since max in-degree is 1, a component with in-degree 0 node will have exactly one root.
      root = rootsInComp[0];
    } else {
      // Pure cycle component (all nodes have in-degree 1).
      // Choose lexicographically smallest node in component as root.
      const sortedComp = [...comp].sort();
      root = sortedComp[0];
    }

    if (compHasCycle) {
      totalCycles++;
      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      totalTrees++;
      const treeObj = {
        [root]: buildTreeObject(root)
      };
      const depth = getDepth(root);

      hierarchies.push({
        root,
        tree: treeObj,
        depth
      });

      // Update largest tree details
      if (depth > deepestTreeDepth) {
        deepestTreeDepth = depth;
        largestTreeRoot = root;
      } else if (depth === deepestTreeDepth) {
        if (!largestTreeRoot || root < largestTreeRoot) {
          largestTreeRoot = root;
        }
      }
    }
  }

  // Sort hierarchies array by root lexicographically
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  return {
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: totalTrees > 0 ? largestTreeRoot : ""
    }
  };
}

module.exports = { processGraphData };
