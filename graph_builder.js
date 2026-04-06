/**
 * AquaTrace - Graph Builder
 * Constructs forward and reverse adjacency lists from network topology
 * UNIT 1: State space — all possible junction status combinations
 */

class GraphBuilder {
  /**
   * Build both forward and reverse adjacency lists from network edges
   */
  static buildGraphs(edges) {
    const forwardGraph = {};
    const reverseGraph = {};
    const pipeMap = {};

    // Initialize all nodes in both graphs
    for (const edge of edges) {
      if (!forwardGraph[edge.from]) forwardGraph[edge.from] = [];
      if (!forwardGraph[edge.to]) forwardGraph[edge.to] = [];
      if (!reverseGraph[edge.from]) reverseGraph[edge.from] = [];
      if (!reverseGraph[edge.to]) reverseGraph[edge.to] = [];
      
      // Map pipe IDs to their connections
      pipeMap[edge.id] = {
        pipeId: edge.id,
        fromNode: edge.from,
        toNode: edge.to
      };
    }

    // Build forward graph (normal flow direction)
    for (const edge of edges) {
      forwardGraph[edge.from].push({
        node: edge.to,
        pipeId: edge.id
      });
    }

    // Build reverse graph (opposite direction for backward search)
    for (const edge of edges) {
      reverseGraph[edge.to].push({
        node: edge.from,
        pipeId: edge.id
      });
    }

    return { forwardGraph, reverseGraph, pipeMap };
  }

  /**
   * Find all downstream nodes from a given starting node
   * Used for leak injection logic
   */
  static findDownstream(startNode, forwardGraph) {
    const downstream = new Set();
    const queue = [startNode];
    const visited = new Set([startNode]);

    while (queue.length > 0) {
      const current = queue.shift();
      
      if (forwardGraph[current]) {
        for (const neighbor of forwardGraph[current]) {
          if (!visited.has(neighbor.node)) {
            visited.add(neighbor.node);
            downstream.add(neighbor.node);
            queue.push(neighbor.node);
          }
        }
      }
    }

    return downstream;
  }

  /**
   * Find all upstream nodes from a given starting node
   * Used for understanding network topology
   */
  static findUpstream(startNode, reverseGraph) {
    const upstream = new Set();
    const queue = [startNode];
    const visited = new Set([startNode]);

    while (queue.length > 0) {
      const current = queue.shift();
      
      if (reverseGraph[current]) {
        for (const neighbor of reverseGraph[current]) {
          if (!visited.has(neighbor.node)) {
            visited.add(neighbor.node);
            upstream.add(neighbor.node);
            queue.push(neighbor.node);
          }
        }
      }
    }

    return upstream;
  }
}
