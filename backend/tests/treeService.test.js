const { processGraphData } = require('../src/services/treeService');

describe('Tree Service Tests', () => {
  test('Duplicates Rule: removes duplicates and populates duplicate_edges list', () => {
    const data = ["A->B", "A->B", "A->B"];
    const result = processGraphData(data);
    expect(result.duplicate_edges).toEqual(["A->B"]);
    expect(result.hierarchies).toHaveLength(1);
    expect(result.hierarchies[0].root).toBe("A");
    expect(result.hierarchies[0].depth).toBe(2);
  });

  test('Cycles Rule: connected component containing a cycle returns has_cycle: true', () => {
    const data = ["A->B", "B->C", "C->A"];
    const result = processGraphData(data);
    expect(result.hierarchies).toHaveLength(1);
    expect(result.hierarchies[0]).toEqual({
      root: "A",
      tree: {},
      has_cycle: true
    });
    expect(result.summary.total_cycles).toBe(1);
    expect(result.summary.total_trees).toBe(0);
  });

  test('Multi-parent Rule: first parent wins, subsequent discarded silently', () => {
    const data = ["A->D", "B->D"];
    const result = processGraphData(data);
    expect(result.invalid_entries).toEqual([]);
    expect(result.duplicate_edges).toEqual([]);
    expect(result.hierarchies).toHaveLength(1);
    expect(result.hierarchies[0].root).toBe("A");
    expect(result.hierarchies[0].depth).toBe(2);
  });

  test('Invalid nodes format rule: trims and collects invalid entries', () => {
    const data = ["hello", "1->2", "AB->C", "A-B", "A->", "A->A", ""];
    const result = processGraphData(data);
    expect(result.invalid_entries).toEqual(["hello", "1->2", "AB->C", "A-B", "A->", "A->A", ""]);
  });

  test('Multiple independent trees', () => {
    const data = ["A->B", "C->D"];
    const result = processGraphData(data);
    expect(result.summary.total_trees).toBe(2);
    expect(result.hierarchies).toHaveLength(2);
    expect(result.hierarchies[0].root).toBe("A");
    expect(result.hierarchies[1].root).toBe("C");
  });

  test('Largest tree root tie-breaker: deepest tree wins, tie -> lexicographically smaller root', () => {
    // Case 1: Tree 1: A->B->C (depth 3), Tree 2: X->Y (depth 2). Deepest wins: A.
    const data1 = ["A->B", "B->C", "X->Y"];
    const result1 = processGraphData(data1);
    expect(result1.summary.largest_tree_root).toBe("A");

    // Case 2: Tree 1: C->D (depth 2), Tree 2: A->B (depth 2). Tie in depth (2). Lexicographically smaller wins: A.
    const data2 = ["C->D", "A->B"];
    const result2 = processGraphData(data2);
    expect(result2.summary.largest_tree_root).toBe("A");
  });
});
