/**
 * AquaTrace - Water Pipeline Network Data
 * Defines the pipe network topology and initial sensor states
 * UNIT 1: Initial state — complete sensor snapshot of all nodes
 */

// Network topology: nodes and pipes
const networkData = {
  // Node definitions
  nodes: {
    reservoir: {
      id: 'reservoir',
      label: 'Reservoir',
      type: 'source',
      x: 0,
      y: -150
    },
    J1: {
      id: 'J1',
      label: 'Junction 1',
      type: 'junction',
      x: -150,
      y: -50
    },
    J2: {
      id: 'J2',
      label: 'Junction 2',
      type: 'junction',
      x: 0,
      y: -50
    },
    J3: {
      id: 'J3',
      label: 'Junction 3',
      type: 'junction',
      x: 150,
      y: -50
    },
    J4: {
      id: 'J4',
      label: 'Junction 4',
      type: 'junction',
      x: -150,
      y: 50
    },
    J5: {
      id: 'J5',
      label: 'Junction 5',
      type: 'junction',
      x: 0,
      y: 50
    },
    J6: {
      id: 'J6',
      label: 'Junction 6',
      type: 'junction',
      x: 150,
      y: 50
    },
    T1: {
      id: 'T1',
      label: 'Tap 1',
      type: 'tap',
      x: -150,
      y: 150
    },
    T2: {
      id: 'T2',
      label: 'Tap 2',
      type: 'tap',
      x: -50,
      y: 150
    },
    T3: {
      id: 'T3',
      label: 'Tap 3',
      type: 'tap',
      x: 50,
      y: 150
    },
    T4: {
      id: 'T4',
      label: 'Tap 4',
      type: 'tap',
      x: 150,
      y: 150
    }
  },

  // Edge definitions (normal water flow direction: source → tap)
  edges: [
    { id: 'P1', from: 'reservoir', to: 'J1', label: 'P1' },
    { id: 'P2', from: 'J1', to: 'J2', label: 'P2' },
    { id: 'P3', from: 'J2', to: 'J3', label: 'P3' },
    { id: 'P4', from: 'J1', to: 'J4', label: 'P4' },
    { id: 'P5', from: 'J2', to: 'J5', label: 'P5' },
    { id: 'P6', from: 'J3', to: 'J6', label: 'P6' },
    { id: 'P7', from: 'J4', to: 'T1', label: 'P7' },
    { id: 'P8', from: 'J5', to: 'T2', label: 'P8' },
    { id: 'P9', from: 'J5', to: 'T3', label: 'P9' },
    { id: 'P10', from: 'J6', to: 'T4', label: 'P10' }
  ]
};

// Default sensor statuses
// UNIT 1: Goal state — identify the leaking pipe segment
const defaultSensorStatus = {
  reservoir: 'normal',
  J1: 'normal',
  J2: 'normal',
  J3: 'normal',
  J4: 'normal',
  J5: 'low',           // Leak on P5 affects J5
  J6: 'normal',
  T1: 'normal',
  T2: 'no_flow',       // Downstream of leak
  T3: 'no_flow',       // Downstream of leak
  T4: 'normal'
};

// Pressure values for each status (in bar)
const pressureValues = {
  'normal': 95,
  'low': 60,
  'critical': 25,
  'no_flow': 0
};

// Predefined demo scenarios
const scenarios = {
  A: {
    name: 'Scenario A - Leak on P5 (J2→J5)',
    leakPipe: 'P5',
    description: 'Affects T2 and T3 (downstream of J5)'
  },
  B: {
    name: 'Scenario B - Leak on P3 (J2→J3)',
    leakPipe: 'P3',
    description: 'Affects T4 (via J6)'
  },
  C: {
    name: 'Scenario C - Leak on P1 (Reservoir→J1)',
    leakPipe: 'P1',
    description: 'Entire network affected'
  }
};
