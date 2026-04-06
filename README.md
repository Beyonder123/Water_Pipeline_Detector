AquaTrace
Water Pipeline Leak Detective
SDG 6: Clean Water & Sanitation  |  AI Course Project  |  21CSC206T

Course Artificial Intelligence	Units Covered Unit 1 & Unit 2	AI Concepts Reverse BFS, State Space	SDG Goal SDG 6 — Clean Water

1. Project Overview
AquaTrace is a browser-based AI application that simulates a town's water supply network as a graph. Pressure sensors at pipe junctions report real-time flow status. When consumer taps report no flow or critically low pressure, the AI detective agent uses Reverse BFS (Backward Search) — a key concept from Unit 1 of the AI syllabus — to trace upstream through the pipe network and isolate the most probable leaking pipe segment.

Impact	Chennai loses approximately 600 million litres of treated water every day to pipeline leaks — water that has already been filtered and pumped at great cost. AquaTrace simulates the detection engine that can locate and isolate these leaks before they escalate.

1.1 The Core Idea
Traditional leak detection requires engineers to physically walk the pipe network. AquaTrace reverses this: instead of searching forward from the source, the agent searches backwards from where the problem is felt (taps reporting no flow) and traces upstream through the pipe graph until it finds the boundary between healthy and affected nodes. That boundary is the leak.

This directly implements the backward search direction from Unit 1 — a concept most student projects never actually build, which makes this project stand out.

2. SDG Alignment
This project addresses United Nations Sustainable Development Goal 6: Ensure availability and sustainable management of clean water and sanitation for all.

SDG 6 Target	How AquaTrace Addresses It
6.4 — Substantially increase water-use efficiency	Detects leaks early, preventing treated water loss
6.B — Support community water management	Empowers local utilities with AI-assisted fault detection

3. AI Concepts Mapping
Every concept graded in Units 1 and 2 of the course syllabus (21CSC206T) appears directly and explicitly in this project:

Syllabus Concept	In AquaTrace	Code Location	Unit
Initial state	Complete sensor snapshot of all junctions at t=0	reverse_bfs.js line 1	Unit 1
Goal state	Leaking pipe segment identified with confidence	reverse_bfs.js line 12	Unit 1
State space	All junction status combinations possible	graph_builder.js	Unit 1
Backward search	BFS from symptom taps upstream to source	reverse_bfs.js	Unit 1
Problem agent	Sensor-reading agent that narrows suspect zone	main detection flow	Unit 1
BFS	Level-by-level upstream traversal of pipe graph	reverse_bfs.js	Unit 2
Boundary detection	Healthy upstream + affected downstream = leak	suspect_ranker.js	Unit 2

4. Project Structure
The project is a single-folder web application. Open index.html directly in any browser — no server or build tools required.

AquaTrace/
├── index.html          ← Main application entry point
├── style.css           ← All styling, dark mode, animations
├── network.js          ← Pipe network data (nodes + edges)
├── graph_builder.js    ← Builds reverse adjacency list
├── reverse_bfs.js      ← Core AI reverse BFS algorithm
├── suspect_ranker.js   ← Evidence scoring and ranking
├── ui.js               ← Rendering, animation, interactions
└── README.md           ← This document

4.1 File Responsibilities
File	Responsibility
network.js	Defines 11 nodes (reservoir, 6 junctions, 4 taps) and 10 pipe edges as a JavaScript object. This is the pipe network topology — the problem's environment.
graph_builder.js	Converts the forward pipe network into a reverse adjacency list. Water flows A→B, so the reverse graph stores B→[A] enabling upstream traversal.
reverse_bfs.js	The AI engine. Implements backward BFS from symptom nodes. Detects boundaries between healthy and affected nodes. Returns suspect pipe list with confidence scores.
suspect_ranker.js	Groups suspect pipes by ID, counts how many independent symptom paths converge on each, and boosts confidence for pipes with multiple evidence sources.
ui.js	Handles vis-network graph rendering, node colour updates, BFS animation (600ms per step), confidence bar population, and leak injection UI.

5. How to Run
5.1 Prerequisites
No installation required. The only dependency is vis-network, loaded automatically from CDN when the app opens.

•	A modern web browser (Chrome, Firefox, Edge, Safari)
•	Internet connection on first load (for vis-network CDN)
•	No Node.js, Python, or server required

5.2 Quick Start
1.	Download or clone the project folder
2.	Open index.html in your browser
3.	The pipe network loads automatically with Scenario A (default leak on pipe P5)
4.	Click Run Leak Detection to watch the reverse BFS animate
5.	Use the Inject Leak dropdown to test different leak locations

5.3 Demo Scenarios
Scenario	Leak Pipe	Affected Nodes	Detection Result
A (default)	P5: J2 → J5	T2, T3 no flow; J5 low pressure	P5 isolated, 95% confidence
B	P3: J2 → J3	T3, T4 no flow; J6 critical	P3 isolated, 85% confidence
C	P1: Reservoir → J1	Entire network no flow	P1 isolated, 100% confidence

6. Algorithm Deep Dive
6.1 Problem Formulation (Unit 1)
Component	Definition in AquaTrace
Initial state	Complete sensor snapshot — every junction's pressure status at the moment the agent is activated: { reservoir: normal, J1: normal, J2: normal, J5: low, T2: no_flow, ... }
Goal state	A specific pipe segment is identified as the leak source. Test: suspect_list[0].confidence >= threshold
State space	All 4^N combinations of N junction statuses (normal / low / critical / no_flow). The agent searches this space without needing to enumerate all combinations explicitly.
Actions	Traverse an edge in the reverse graph: move from an affected node to its upstream neighbour.
Path cost	Depth of BFS traversal. Shallower paths (closer to symptom taps) indicate higher confidence.
Goal test	Has the agent found an edge where the downstream node is affected and the upstream node is healthy? If yes, that edge is the leak.

6.2 Reverse BFS Pseudocode (Unit 2)
function reverseBFS(symptomNodes, reverseGraph, pipeMap, sensorData):
  // UNIT 1: Backward search — start from effects, trace back to cause
  queue   = deque([(node, path=[node], depth=0) for node in symptomNodes])
  visited = set(symptomNodes)
  suspects = []

  while queue is not empty:
    current, path, depth = queue.dequeue()

    for each upstream in reverseGraph[current]:
      if upstream in visited: continue
      visited.add(upstream)

      // UNIT 2: BFS boundary detection — key insight
      if current is (no_flow or critical)
         AND upstream is (normal or ok):
           confidence = max(0, 100 - depth * 15)
           suspects.append({ pipe, fromNode, toNode, confidence, path })
      else:
           queue.enqueue((upstream, path + [upstream], depth + 1))

  return suspects sorted by confidence descending

6.3 Evidence Scoring
When multiple independent symptom taps all trace back through the same pipe during reverse BFS, that convergence is strong evidence. The suspect_ranker boosts confidence for such pipes:

final_confidence = base_confidence + (number_of_converging_paths - 1) * 10
final_confidence = min(final_confidence, 100)  // cap at 100%

7. UI Features
7.1 Three-Panel Layout
•	Left panel — sensor readings dashboard with colour-coded pressure badges and Run Detection / Reset buttons
•	Centre panel — interactive vis-network pipe graph with live node colours and animated BFS trace
•	Right panel — leak injection controls, AI concept explanations, and SDG 6 impact stats

7.2 Node Colour Coding
Status	Colour	Meaning
normal	Green (#1D9E75)	Full pressure — no issues upstream or at this node
low	Amber (#EF9F27)	Reduced pressure — possible leak somewhere downstream
critical	Red (#E24B4A)	Very low pressure — likely downstream of a significant leak
no_flow	Dark Red (#791F1F)	Zero flow — definitely downstream of the leak
BFS trace	Amber dashed	Edges currently being traversed by the reverse BFS agent
suspect pipe	Pulsing Red	The pipe identified as the most probable leak location

8. Development Timeline
Phase	Days	Task	Output
1	Days 1–2	Design network.json + build graph_builder.js with reverse adjacency	Working graph
2	Days 3–5	Implement reverse_bfs.js with full BFS logic and unit tests	AI engine
3	Day 6	Build suspect_ranker.js with evidence convergence scoring	Ranked output
4	Days 7–9	Build three-panel UI with vis-network integration	Visual app
5	Days 10–11	Add BFS animation (600ms steps) and leak injection feature	Full demo
6	Day 12	Three preset scenarios + reset functionality	Scenario loader
7	Day 13	Report generation, README, demo polish, evaluation prep	Final build

Total	13 days — comfortably fits a standard 3-week project sprint. Phases 1–3 are the AI core (required for marks). Phases 4–7 are the demo and UI (required for presentation).

9. Course Outcome Mapping
This project directly satisfies the following Course Outcomes (COs) from the 21CSC206T syllabus:

CO	Course Outcome Statement	How AquaTrace Satisfies It
CO-1	Formulate a problem as a state space search method	Pipe network + sensor readings formally defined as initial state, goal state, actions, and state transitions
CO-2	Apply appropriate searching techniques to solve a real-world problem	Reverse BFS applied to isolate leak on a live water network graph

10. What to Say in Your Demo
Use these three sentences when presenting to your faculty — they directly connect the project to syllabus language:

"The initial state is the complete set of sensor readings across all junctions at the moment the agent is activated. The goal state is the identification of the leaking pipe segment with a confidence score above the threshold."
"The agent uses backward BFS — the search direction from Unit 1 — starting from affected taps and moving upstream through the reverse adjacency graph until it finds the boundary between healthy and unhealthy nodes. That boundary is the leak."
"When multiple independent symptom taps trace back through the same pipe, the evidence converges. The suspect ranker quantifies this convergence as a confidence boost — the more paths point to one pipe, the more certain the diagnosis."

11. References
Russell, S. & Norvig, P. (2020). Artificial Intelligence: A Modern Approach, 4th ed. Pearson. Chapter 3 — Solving Problems by Searching.

United Nations. (2015). Transforming our world: The 2030 Agenda for Sustainable Development. Goal 6: Clean Water and Sanitation.

Chennai Metropolitan Water Supply and Sewerage Board. (2023). Annual Report on Non-Revenue Water. CMWSSB Publication.

vis-network documentation: https://visjs.github.io/vis-network/docs/network/

AquaTrace — Water Pipeline Leak Detective
Built for 21CSC206T Artificial Intelligence  |  School of Computing  |  SDG 6: Clean Water & Sanitation

