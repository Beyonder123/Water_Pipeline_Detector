
class SuspectRanker {
  /**
   * Aggregate suspects by pipe and calculate final confidence
   * Multiple symptom paths pointing to same pipe increases confidence
   */
  static rankSuspects(rawSuspects) {
    if (rawSuspects.length === 0) {
      return [];
    }

    // Group suspects by pipe ID
    const grouped = {};

    for (const suspect of rawSuspects) {
      if (!grouped[suspect.pipeId]) {
        grouped[suspect.pipeId] = {
          pipeId: suspect.pipeId,
          fromNode: suspect.fromNode,
          toNode: suspect.toNode,
          baseConfidence: suspect.confidence,
          pathCount: 0,
          paths: []
        };
      }
      grouped[suspect.pipeId].pathCount += 1;
      grouped[suspect.pipeId].paths.push(suspect.symptomPath);
    }

    // Calculate final confidence for each unique pipe
    const ranked = Object.values(grouped).map(group => {
      // Final confidence = base + (path_count - 1) * 10, capped at 100
      const finalConfidence = Math.min(
        100,
        group.baseConfidence + (group.pathCount - 1) * 10
      );

      return {
        pipeId: group.pipeId,
        fromNode: group.fromNode,
        toNode: group.toNode,
        confidence: finalConfidence,
        pathCount: group.pathCount,
        paths: group.paths
      };
    });

    // Sort by confidence descending
    ranked.sort((a, b) => b.confidence - a.confidence);

    // Return top 3 suspects
    return ranked.slice(0, 3);
  }

  /**
   * Format suspects for display in the UI
   */
  static formatForDisplay(rankedSuspects, pipeNames = {}) {
    return rankedSuspects.map(suspect => {
      const pipeName = pipeNames[suspect.pipeId] || suspect.pipeId;
      return {
        pipeId: suspect.pipeId,
        pipeName: pipeName,
        connection: `${suspect.fromNode} → ${suspect.toNode}`,
        confidence: Math.round(suspect.confidence),
        evidencePaths: suspect.pathCount,
        severity: suspect.confidence >= 80 ? 'Critical' : 
                 suspect.confidence >= 60 ? 'High' : 
                 suspect.confidence >= 40 ? 'Medium' : 'Low'
      };
    });
  }
}
