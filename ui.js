/**
 * AquaTrace - UI Management
 * Handles rendering, animations, and user interactions
 */

class AquaTraceUI {
  constructor() {
    this.currentSensorStatus = { ...defaultSensorStatus };
    this.network = null;
    this.graphs = null;
    this.isDetecting = false;
    this.animationQueue = [];
  }

  /**
   * Initialize the entire UI
   */
  initialize() {
    this.setupEventListeners();
    this.renderSensorReadings();
    this.initializeNetwork();
    this.setupScenarioButtons();
  }

  /**
   * Set up event listeners for buttons
   */
  setupEventListeners() {
    document.getElementById('btn-detect').addEventListener('click', () => this.runLeakDetection());
    document.getElementById('btn-reset').addEventListener('click', () => this.resetNetwork());
    document.getElementById('pipe-select').addEventListener('change', (e) => this.injectLeak(e.target.value));
  }

  /**
   * Initialize the vis-network graph
   */
  initializeNetwork() {
    const nodes = [];
    const edges = [];

    // Create vis-network nodes
    for (const [nodeId, nodeData] of Object.entries(networkData.nodes)) {
      const status = this.currentSensorStatus[nodeId];
      const nodeType = nodeData.type;
      
      nodes.push({
        id: nodeId,
        label: nodeData.label,
        x: nodeData.x,
        y: nodeData.y,
        shape: nodeType === 'source' ? 'box' : nodeType === 'tap' ? 'square' : 'circle',
        color: this.getNodeColor(status),
        title: this.getNodeTooltip(nodeId, status),
        font: { size: 12, color: '#ffffff', bold: { size: 14 } },
        borderWidth: 2,
        borderWidthSelected: 3
      });
    }

    // Create vis-network edges
    for (const edgeData of networkData.edges) {
      edges.push({
        id: edgeData.id,
        from: edgeData.from,
        to: edgeData.to,
        label: edgeData.label,
        smooth: { type: 'cubicBezier' },
        width: 4,
        color: { color: '#378ADD' }, // --color-pipe-normal
        arrows: 'to',
        font: { size: 11, align: 'middle' }
      });
    }

    // Build graphs for algorithm
    this.graphs = GraphBuilder.buildGraphs(networkData.edges);

    // Create vis-network
    const container = document.getElementById('network-graph');
    const data = { nodes: new vis.DataSet(nodes), edges: new vis.DataSet(edges) };
    const options = {
      physics: { enabled: false },
      interaction: {
        hover: true,
        navigationButtons: true,
        keyboard: true
      }
    };

    this.network = new vis.Network(container, data, options);
    this.network.on('click', (params) => {
      if (params.nodes.length > 0) {
        const nodeId = params.nodes[0];
        console.log(`Clicked node: ${nodeId}`);
      }
    });

    // Fit to bounds on load
    setTimeout(() => {
      this.network.fit({ animation: { duration: 500, easingFunction: 'easeInOutQuad' } });
    }, 100);
  }

  /**
   * Get color for node based on sensor status
   */
  getNodeColor(status) {
    const colorMap = {
      'normal': {
        background: '#1D9E75',
        border: '#085041'
      },
      'low': {
        background: '#EF9F27',
        border: '#854F0B'
      },
      'critical': {
        background: '#E24B4A',
        border: '#A32D2D'
      },
      'no_flow': {
        background: '#791F1F',
        border: '#501313'
      }
    };

    return colorMap[status] || colorMap['normal'];
  }

  /**
   * Get tooltip text for node
   */
  getNodeTooltip(nodeId, status) {
    const pressure = pressureValues[status];
    return `${nodeId}\nStatus: ${status}\nPressure: ${pressure} bar`;
  }

  /**
   * Render sensor readings in left panel
   */
  renderSensorReadings() {
    const container = document.getElementById('sensor-readings');
    container.innerHTML = '';

    for (const [nodeId, status] of Object.entries(this.currentSensorStatus)) {
      const pressure = pressureValues[status];
      const row = document.createElement('div');
      row.className = 'sensor-row';
      row.innerHTML = `
        <span class="sensor-node-name">${nodeId}</span>
        <span class="sensor-badge ${status}"></span>
        <span class="sensor-pressure">${pressure}b</span>
      `;
      container.appendChild(row);
    }
  }

  /**
   * Set up scenario buttons
   */
  setupScenarioButtons() {
    const container = document.getElementById('scenario-buttons');
    container.innerHTML = '';

    for (const [key, scenario] of Object.entries(scenarios)) {
      const btn = document.createElement('button');
      btn.className = 'btn-secondary btn-scenario';
      btn.textContent = `${key}. ${scenario.name.split(' - ')[0]}`;
      btn.title = scenario.description;
      btn.addEventListener('click', () => this.loadScenario(scenario.leakPipe));
      container.appendChild(btn);
    }
  }

  /**
   * Load a predefined scenario by injecting a leak on a specific pipe
   */
  loadScenario(leakPipeId) {
    const pipeData = networkData.edges.find(e => e.id === leakPipeId);
    if (!pipeData) return;

    this.injectLeakOnPipe(leakPipeId);
  }

  /**
   * Inject leak: update sensor statuses based on broken pipe
   */
  injectLeak(pipeId) {
    if (!pipeId) return;
    this.injectLeakOnPipe(pipeId);
  }

  /**
   * Internal method to inject leak on a pipe
   */
  injectLeakOnPipe(pipeId) {
    if (!pipeId) return;

    // Reset to defaults
    this.currentSensorStatus = { ...defaultSensorStatus };

    // Find the broken pipe
    const brokenPipe = networkData.edges.find(e => e.id === pipeId);
    if (!brokenPipe) return;

    // All nodes downstream of the broken pipe's destination get no_flow
    const downstreamNodes = GraphBuilder.findDownstream(brokenPipe.to, this.graphs.forwardGraph);
    downstreamNodes.forEach(node => {
      this.currentSensorStatus[node] = 'no_flow';
    });

    // The immediate upstream junction gets low
    this.currentSensorStatus[brokenPipe.to] = 'low';

    // Update UI
    this.renderSensorReadings();
    this.updateNetworkVisualization();
    this.clearDetectionReport();

    console.log(`Leak injected on ${pipeId}`);
  }

  /**
   * Update node colors in the graph based on current sensor status
   */
  updateNetworkVisualization() {
    if (!this.network) return;

    const nodes = this.network.body.data.nodes;
    for (const [nodeId, status] of Object.entries(this.currentSensorStatus)) {
      if (nodes.get(nodeId)) {
        nodes.update({
          id: nodeId,
          color: this.getNodeColor(status),
          title: this.getNodeTooltip(nodeId, status)
        });
      }
    }
  }

  /**
   * Main leak detection logic
   */
  async runLeakDetection() {
    if (this.isDetecting) return;
    this.isDetecting = true;

    // Clear previous results
    this.clearDetectionReport();
    
    // Show status message
    const statusMsg = document.getElementById('status-message');
    statusMsg.textContent = 'Scanning for symptoms...';

    // Flash symptom nodes
    await this.flashSymptomNodes();

    statusMsg.textContent = 'Agent starting backward search...';

    // Run reverse BFS algorithm
    const suspects = ReverseBFS.findSuspects(
      this.currentSensorStatus,
      this.graphs.reverseGraph,
      this.graphs.pipeMap
    );

    if (suspects.length === 0) {
      statusMsg.textContent = 'No leaks detected. Network operating normally.';
      this.isDetecting = false;
      return;
    }

    // Rank by evidence convergence
    const rankedSuspects = SuspectRanker.rankSuspects(suspects);

    // Animate BFS traversal for top suspect
    await this.animateBFSTraversal(suspects, rankedSuspects);

    // Display results
    this.displayDetectionReport(rankedSuspects);

    statusMsg.textContent = `Leak isolated at ${rankedSuspects[0].pipeId} with ${Math.round(rankedSuspects[0].confidence)}% confidence`;

    this.isDetecting = false;
  }

  /**
   * Flash all symptom nodes (no_flow or critical)
   */
  async flashSymptomNodes() {
    const symptomNodes = Object.entries(this.currentSensorStatus)
      .filter(([_, status]) => status === 'no_flow' || status === 'critical')
      .map(([node, _]) => node);

    if (symptomNodes.length === 0) return;

    // Add pulse animation via CSS by temporarily changing node appearance
    const nodes = this.network.body.data.nodes;
    const originalColors = {};

    // Store original and apply bright red
    for (const nodeId of symptomNodes) {
      const nodeData = nodes.get(nodeId);
      if (nodeData) {
        originalColors[nodeId] = nodeData.color;
        nodes.update({
          id: nodeId,
          color: { background: '#ff4444', border: '#cc0000', highlight: { background: '#ff6666', border: '#dd0000' } }
        });
      }
    }

    await new Promise(resolve => setTimeout(resolve, 1000));

    // Restore original colors
    for (const nodeId of symptomNodes) {
      if (nodes.get(nodeId)) {
        nodes.update({
          id: nodeId,
          color: originalColors[nodeId]
        });
      }
    }
  }

  /**
   * Animate the BFS traversal path on the graph
   */
  async animateBFSTraversal(suspects, rankedSuspects) {
    const edges = this.network.body.data.edges;
    const nodes = this.network.body.data.nodes;

    // For the top suspect, show the trace
    if (suspects.length > 0) {
      const suspect = suspects[0];
      const currentPath = suspect.symptomPath || [suspect.toNode];

      // Highlight path edges in amber
      for (let j = currentPath.length - 1; j > 0; j--) {
        const fromNode = currentPath[j];
        const toNode = currentPath[j - 1];

        // Find edge between these nodes
        const edgeData = networkData.edges.find(
          e => (e.from === fromNode && e.to === toNode) || (e.from === toNode && e.to === fromNode)
        );

        if (edgeData && edges.get(edgeData.id)) {
          edges.update({
            id: edgeData.id,
            color: { color: '#EF9F27' }, // --color-pipe-trace
            width: 6
          });

          // Highlight node
          if (nodes.get(fromNode)) {
            const nodeData = nodes.get(fromNode);
            nodes.update({
              id: fromNode,
              borderWidth: 4,
              color: { background: '#ff9900', border: '#cc6600', highlight: { background: '#ffaa00', border: '#dd7700' } }
            });
          }
        }

        // Wait for animation delay
        await new Promise(resolve => setTimeout(resolve, 600));
      }
    }

    // Highlight top suspect pipe in red with glow effect
    if (rankedSuspects.length > 0) {
      const topSuspect = rankedSuspects[0];
      const suspectEdges = networkData.edges.filter(e => e.id === topSuspect.pipeId);
      
      for (const edgeData of suspectEdges) {
        if (edges.get(edgeData.id)) {
          edges.update({
            id: edgeData.id,
            color: { color: '#E24B4A' }, // --color-pipe-suspect
            width: 8,
            smooth: { type: 'cubicBezier', forceDirection: false }
          });
        }
      }
    }
  }

  /**
   * Display ranked suspects in detection report
   */
  displayDetectionReport(rankedSuspects) {
    const reportContainer = document.getElementById('detection-report');
    reportContainer.innerHTML = '';

    const formatted = SuspectRanker.formatForDisplay(rankedSuspects);

    for (const suspect of formatted) {
      const item = document.createElement('div');
      item.className = 'report-item';
      
      const barWidth = suspect.confidence;
      item.innerHTML = `
        <div class="report-pipe-name">${suspect.pipeName}</div>
        <div class="report-connection">${suspect.connection}</div>
        <div class="confidence-bar-container">
          <div class="confidence-bar" style="--bar-width: ${barWidth}%;">${barWidth}%</div>
        </div>
        <div class="confidence-label">
          <span>${suspect.evidencePaths} evidence path(s)</span>
          <span class="severity-tag severity-${suspect.severity.toLowerCase()}">${suspect.severity}</span>
        </div>
      `;
      
      reportContainer.appendChild(item);
    }
  }

  /**
   * Clear detection report
   */
  clearDetectionReport() {
    const reportContainer = document.getElementById('detection-report');
    reportContainer.innerHTML = '';
    const statusMsg = document.getElementById('status-message');
    statusMsg.textContent = 'Ready to detect leaks';
  }

  /**
   * Reset network to default state
   */
  resetNetwork() {
    this.currentSensorStatus = { ...defaultSensorStatus };
    this.renderSensorReadings();
    this.updateNetworkVisualization();
    this.clearDetectionReport();

    // Reset edge colors
    if (this.network) {
      const edges = this.network.body.data.edges;
      for (const edgeData of networkData.edges) {
        if (edges.get(edgeData.id)) {
          edges.update({
            id: edgeData.id,
            color: { color: '#378ADD' }, // --color-pipe-normal
            width: 4
          });
        }
      }
    }

    console.log('Network reset to default state');
  }

  /**
   * Populate the leak injection dropdown
   */
  populatePipeSelect() {
    const select = document.getElementById('pipe-select');
    select.innerHTML = '<option value="">Select a pipe to inject leak...</option>';

    for (const edge of networkData.edges) {
      const option = document.createElement('option');
      option.value = edge.id;
      option.textContent = `${edge.label} (${edge.from} → ${edge.to})`;
      select.appendChild(option);
    }
  }
}

// Global UI instance
let ui;

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  ui = new AquaTraceUI();
  ui.initialize();
  ui.populatePipeSelect();
  ui.loadScenario('P5'); // Load default scenario
});
