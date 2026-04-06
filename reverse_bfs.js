class ReverseBFS {
 
  static findSuspects(sensorData, reverseGraph, pipeMap) {
    
    const symptomNodes = Object.entries(sensorData)
      .filter(([node, status]) => status === 'no_flow' || status === 'critical')
      .map(([node]) => node);

    if (symptomNodes.length === 0) {
      return []; // No symptoms, no suspects
    }

    const queue = [];
    const visited = new Set();

    for (const symptomNode of symptomNodes) {
      queue.push({
        currentNode: symptomNode,
        path: [symptomNode],
        depth: 0
      });
      visited.add(symptomNode);
    }

    const suspects = [];

    // Step 3: Process BFS queue
    while (queue.length > 0) {
      const { currentNode, path, depth } = queue.shift();

      // Get upstream neighbors from reverse graph
      const upstreamNeighbors = reverseGraph[currentNode] || [];

      for (const neighbor of upstreamNeighbors) {
        const upstreamNode = neighbor.node;
        const pipeId = neighbor.pipeId;

        if (visited.has(upstreamNode)) {
          continue;
        }

        visited.add(upstreamNode);

        const currentStatus = sensorData[currentNode];
        const upstreamStatus = sensorData[upstreamNode];

        if (
          (currentStatus === 'no_flow' || currentStatus === 'critical') &&
          (upstreamStatus === 'normal' || upstreamStatus === 'low')
        ) {
          // FOUND A SUSPECT: this pipe is where the leak likely is
          const baseConfidence = Math.max(0, 100 - depth * 15);
          
          suspects.push({
            pipeId: pipeId,
            fromNode: upstreamNode,
            toNode: currentNode,
            depth: depth,
            pathCount: 1, // Will be aggregated later by suspect_ranker
            confidence: baseConfidence,
            path: path,
            symptomPath: [...path, upstreamNode]
          });
        }
        
        queue.push({
          currentNode: upstreamNode,
          path: [...path, upstreamNode],
          depth: depth + 1
        });
      }
    }

    return suspects;
  }

  static generateTracePath(suspects) {
    const tracePaths = [];
    
    for (const suspect of suspects) {
      const edges = [];
      const path = suspect.symptomPath;
      
      // Create edges from the path
      for (let i = path.length - 1; i > 0; i--) {
        edges.push({
          from: path[i],
          to: path[i - 1],
          isSuspect: false
        });
      }
      
      tracePaths.push({
        edges: edges,
        suspectPipe: suspect.pipeId,
        fromNode: suspect.fromNode,
        toNode: suspect.toNode
      });
    }
    
    return tracePaths;
  }
}
