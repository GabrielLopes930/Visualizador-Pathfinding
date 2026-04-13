import React, { useEffect, useRef, useState } from 'react';

const ROWS = 20;
const COLS = 45;
const START_ROW = 10;
const START_COL = 5;
const FINISH_ROW = 10;
const FINISH_COL = 40;
const WEIGHT_VALUE = 5;
const DEFAULT_SCENARIO = 'warehouse';

const ALGO_INFO = {
  BFS: {
    label: 'Busca em Largura',
    short: 'BFS',
    accent: '#38bdf8',
    desc: 'Expande os vertices por camadas e encontra o menor numero de passos em grafos sem peso.',
    complexity: 'O(V + E)',
    optimal: 'Sim, em grafos sem peso',
    icon: 'B',
    pseudocode: [
      'enfileira o no inicial',
      'remove o primeiro da fila',
      'visita vizinhos ainda nao visitados',
      'repete ate encontrar o destino ou esgotar a fila',
    ],
  },
  DFS: {
    label: 'Busca em Profundidade',
    short: 'DFS',
    accent: '#a78bfa',
    desc: 'Avanca o maximo possivel em um ramo antes de retroceder.',
    complexity: 'O(V + E)',
    optimal: 'Nao',
    icon: 'D',
    pseudocode: [
      'empilha o no inicial',
      'remove o topo da pilha',
      'empilha vizinhos ainda nao visitados',
      'retrocede quando o ramo termina',
    ],
  },
  Dijkstra: {
    label: 'Dijkstra',
    short: 'Dijkstra',
    accent: '#34d399',
    desc: 'Sempre expande o no de menor custo acumulado e lida com pesos positivos.',
    complexity: 'O((V + E) log V) com fila de prioridade',
    optimal: 'Sim',
    icon: 'Dj',
    pseudocode: [
      'define distancia inicial como 0',
      'escolhe o no aberto de menor custo',
      'relaxa os custos dos vizinhos',
      'para quando o destino e removido da fila',
    ],
  },
  AStar: {
    label: 'A*',
    short: 'A*',
    accent: '#fbbf24',
    desc: 'Usa custo acumulado mais heuristica de Manhattan para chegar mais rapido ao alvo.',
    complexity: 'O(E log V) com fila de prioridade',
    optimal: 'Sim, com heuristica admissivel',
    icon: 'A*',
    pseudocode: [
      'define g(n) do inicio como 0',
      'calcula f(n) = g(n) + h(n)',
      'expande o no com menor f(n)',
      'atualiza predecessores e custos ate alcancar o destino',
    ],
  },
};

const SCENARIOS = {
  warehouse: {
    label: 'Centro logistico',
    summary: 'Planejamento de rota para um robo entre corredores, bloqueios e piso lento.',
    graphNote: 'Cada celula e um vertice. Arestas ligam vizinhos nas quatro direcoes. Corredores lentos sao arestas de maior custo.',
    apply: (grid) => {
      addBorderWalls(grid);
      addVerticalMaze(grid, [8, 14, 20, 26, 32, 38], [3, 7, 11, 15]);
      addWeightsRect(grid, 2, 2, 5, 8);
      addWeightsRect(grid, 14, 24, 17, 34);
      addWeightsRect(grid, 6, 30, 9, 40);
      carvePolyline(grid, [
        [START_ROW, START_COL],
        [START_ROW, 12],
        [7, 12],
        [7, 22],
        [11, 22],
        [11, FINISH_COL],
      ]);
      openArea(grid, START_ROW, START_COL, 1);
      openArea(grid, FINISH_ROW, FINISH_COL, 1);
    },
  },
  city: {
    label: 'Malha urbana',
    summary: 'Roteamento em uma cidade com ruas interditadas e trechos congestionados.',
    graphNote: 'Vertices representam cruzamentos da malha. Pesos representam tempo maior de travessia em vias lentas.',
    apply: (grid) => {
      addBorderWalls(grid);
      addHorizontalWalls(grid, [4, 8, 12, 16], [6, 15, 24, 33, 40]);
      addVerticalWalls(grid, [10, 18, 28, 36], [2, 6, 10, 14, 17]);
      addWeightsRect(grid, 9, 3, 13, 11);
      addWeightsRect(grid, 1, 18, 5, 25);
      addWeightsRect(grid, 13, 30, 18, 42);
      carvePolyline(grid, [
        [START_ROW, START_COL],
        [START_ROW, 9],
        [6, 9],
        [6, 17],
        [10, 17],
        [10, 27],
        [14, 27],
        [14, 34],
        [10, 34],
        [FINISH_ROW, FINISH_COL],
      ]);
      openArea(grid, START_ROW, START_COL, 1);
      openArea(grid, FINISH_ROW, FINISH_COL, 1);
    },
  },
  rescue: {
    label: 'Area de resgate',
    summary: 'Busca de trajeto em ambiente parcialmente colapsado com zonas de risco.',
    graphNote: 'Paredes representam areas inacessiveis. Zonas de risco recebem peso maior para penalizar a passagem.',
    apply: (grid) => {
      addBorderWalls(grid);
      addHorizontalWalls(grid, [5, 9, 13, 17], [4, 12, 20, 27, 35, 41]);
      addVerticalMaze(grid, [6, 12, 18, 24, 30, 36], [2, 6, 10, 14, 18]);
      addWeightsRect(grid, 7, 14, 11, 20);
      addWeightsRect(grid, 2, 29, 6, 36);
      addWeightsRect(grid, 14, 8, 18, 15);
      carvePolyline(grid, [
        [START_ROW, START_COL],
        [START_ROW, 11],
        [6, 11],
        [6, 19],
        [10, 19],
        [10, 29],
        [14, 29],
        [14, 37],
        [FINISH_ROW, 37],
        [FINISH_ROW, FINISH_COL],
      ]);
      openArea(grid, START_ROW, START_COL, 1);
      openArea(grid, FINISH_ROW, FINISH_COL, 1);
    },
  },
  manual: {
    label: 'Manual',
    summary: 'Tabuleiro livre para montar seu proprio grafo e testar hipoteses.',
    graphNote: 'Use paredes para remover arestas e pesos para simular custos diferentes.',
    apply: () => {},
  },
};

function createNode(col, row) {
  return {
    col,
    row,
    isStart: row === START_ROW && col === START_COL,
    isFinish: row === FINISH_ROW && col === FINISH_COL,
    distance: Infinity,
    fScore: Infinity,
    gScore: Infinity,
    isVisited: false,
    isWall: false,
    isWeight: false,
    previousNode: null,
  };
}

function createInitialGrid() {
  return Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLS }, (_, col) => createNode(col, row))
  );
}

function cloneGrid(grid) {
  return grid.map((row) => row.map((node) => ({ ...node })));
}

function resetSearchState(grid) {
  return grid.map((row) =>
    row.map((node) => ({
      ...node,
      isVisited: false,
      previousNode: null,
      distance: Infinity,
      gScore: Infinity,
      fScore: Infinity,
    }))
  );
}

function addBorderWalls(grid) {
  for (let row = 0; row < ROWS; row += 1) {
    setWall(grid, row, 0);
    setWall(grid, row, COLS - 1);
  }

  for (let col = 0; col < COLS; col += 1) {
    setWall(grid, 0, col);
    setWall(grid, ROWS - 1, col);
  }
}

function addVerticalMaze(grid, columns, gaps) {
  columns.forEach((col, index) => {
    for (let row = 1; row < ROWS - 1; row += 1) {
      if (row !== gaps[index % gaps.length]) {
        setWall(grid, row, col);
      }
    }
  });
}

function addVerticalWalls(grid, columns, gaps) {
  columns.forEach((col, index) => {
    for (let row = 1; row < ROWS - 1; row += 1) {
      if (row !== gaps[index % gaps.length] && row !== gaps[(index + 1) % gaps.length]) {
        setWall(grid, row, col);
      }
    }
  });
}

function addHorizontalWalls(grid, rows, gaps) {
  rows.forEach((row, index) => {
    for (let col = 1; col < COLS - 1; col += 1) {
      if (col !== gaps[index % gaps.length] && col !== gaps[(index + 2) % gaps.length]) {
        setWall(grid, row, col);
      }
    }
  });
}

function addWeightsRect(grid, rowStart, colStart, rowEnd, colEnd) {
  for (let row = rowStart; row <= rowEnd; row += 1) {
    for (let col = colStart; col <= colEnd; col += 1) {
      setWeight(grid, row, col);
    }
  }
}

function setWall(grid, row, col) {
  const node = grid[row]?.[col];
  if (!node || node.isStart || node.isFinish) return;
  node.isWall = true;
  node.isWeight = false;
}

function setWeight(grid, row, col) {
  const node = grid[row]?.[col];
  if (!node || node.isStart || node.isFinish || node.isWall) return;
  node.isWeight = true;
}

function openCell(grid, row, col) {
  const node = grid[row]?.[col];
  if (!node) return;
  node.isWall = false;
  node.isWeight = false;
}

function carvePolyline(grid, points) {
  for (let index = 0; index < points.length - 1; index += 1) {
    const [startRow, startCol] = points[index];
    const [endRow, endCol] = points[index + 1];

    const rowStep = startRow <= endRow ? 1 : -1;
    for (let row = startRow; row !== endRow + rowStep; row += rowStep) {
      openCell(grid, row, startCol);
    }

    const colStep = startCol <= endCol ? 1 : -1;
    for (let col = startCol; col !== endCol + colStep; col += colStep) {
      openCell(grid, endRow, col);
    }
  }
}

function openArea(grid, centerRow, centerCol, radius) {
  for (let row = centerRow - radius; row <= centerRow + radius; row += 1) {
    for (let col = centerCol - radius; col <= centerCol + radius; col += 1) {
      openCell(grid, row, col);
    }
  }
}

function buildScenarioGrid(scenarioKey) {
  const nextGrid = createInitialGrid();
  SCENARIOS[scenarioKey].apply(nextGrid);
  return nextGrid;
}

function getNeighbors(node, grid) {
  const neighbors = [];
  const { row, col } = node;

  if (row > 0) neighbors.push(grid[row - 1][col]);
  if (row < ROWS - 1) neighbors.push(grid[row + 1][col]);
  if (col > 0) neighbors.push(grid[row][col - 1]);
  if (col < COLS - 1) neighbors.push(grid[row][col + 1]);

  return neighbors.filter((neighbor) => !neighbor.isWall);
}

function runBFS(grid, start, finish) {
  const visited = [];
  const queue = [start];
  start.isVisited = true;

  while (queue.length > 0) {
    const node = queue.shift();
    visited.push(node);

    if (node === finish) return visited;

    for (const neighbor of getNeighbors(node, grid)) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.previousNode = node;
        queue.push(neighbor);
      }
    }
  }

  return visited;
}

function runDFS(grid, start, finish) {
  const visited = [];
  const stack = [start];
  start.isVisited = true;

  while (stack.length > 0) {
    const node = stack.pop();
    visited.push(node);

    if (node === finish) return visited;

    for (const neighbor of getNeighbors(node, grid).reverse()) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.previousNode = node;
        stack.push(neighbor);
      }
    }
  }

  return visited;
}

function runDijkstra(grid, start, finish) {
  const visited = [];
  const queue = [start];
  start.distance = 0;

  while (queue.length > 0) {
    queue.sort((a, b) => a.distance - b.distance);
    const node = queue.shift();

    if (node.isVisited || node.isWall) continue;
    if (node.distance === Infinity) return visited;

    node.isVisited = true;
    visited.push(node);

    if (node === finish) return visited;

    for (const neighbor of getNeighbors(node, grid)) {
      const stepCost = neighbor.isWeight ? WEIGHT_VALUE : 1;
      const candidateDistance = node.distance + stepCost;

      if (candidateDistance < neighbor.distance) {
        neighbor.distance = candidateDistance;
        neighbor.previousNode = node;
        if (!neighbor.isVisited) queue.push(neighbor);
      }
    }
  }

  return visited;
}

function manhattan(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function runAStar(grid, start, finish) {
  const visited = [];
  const open = [start];
  start.gScore = 0;
  start.fScore = manhattan(start, finish);

  while (open.length > 0) {
    open.sort((a, b) => a.fScore - b.fScore);
    const node = open.shift();

    if (node.isVisited || node.isWall) continue;

    node.isVisited = true;
    visited.push(node);

    if (node === finish) return visited;

    for (const neighbor of getNeighbors(node, grid)) {
      const stepCost = neighbor.isWeight ? WEIGHT_VALUE : 1;
      const tentativeGScore = node.gScore + stepCost;

      if (tentativeGScore < neighbor.gScore) {
        neighbor.previousNode = node;
        neighbor.gScore = tentativeGScore;
        neighbor.fScore = tentativeGScore + manhattan(neighbor, finish);
        if (!neighbor.isVisited) open.push(neighbor);
      }
    }
  }

  return visited;
}

function reconstructPath(finish) {
  if (!finish.previousNode && !finish.isStart) {
    return finish.isFinish ? [] : [finish];
  }

  const path = [];
  let current = finish;

  while (current) {
    path.unshift(current);
    current = current.previousNode;
  }

  return path;
}

function getCellClass(node) {
  if (node.isStart) return 'cell cell-start';
  if (node.isFinish) return 'cell cell-finish';
  if (node.isWall) return 'cell cell-wall';
  if (node.isWeight) return 'cell cell-weight';
  return 'cell';
}

function calculatePathCost(path) {
  return path.reduce((sum, node) => {
    if (node.isStart) return sum;
    return sum + (node.isWeight ? WEIGHT_VALUE : 1);
  }, 0);
}

function runSelectedAlgorithm(name, grid, start, finish) {
  if (name === 'BFS') return runBFS(grid, start, finish);
  if (name === 'DFS') return runDFS(grid, start, finish);
  if (name === 'Dijkstra') return runDijkstra(grid, start, finish);
  return runAStar(grid, start, finish);
}

function getAnimationTiming(speed) {
  return {
    visit: Math.max(4, 70 - speed),
    path: Math.max(15, 105 - speed),
  };
}

function executeAlgorithmRun(algorithm, grid, start, finish, scenarioKey) {
  const startedAt = Date.now();
  const visited = runSelectedAlgorithm(algorithm, grid, start, finish);
  const elapsedMs = Date.now() - startedAt;
  const path = reconstructPath(finish);
  const found = path.length > 0;

  return {
    visited,
    path,
    result: {
      algorithm,
      found,
      visited: visited.length,
      expanded: visited.length,
      pathLen: found ? Math.max(0, path.length - 1) : 0,
      ms: elapsedMs,
      cost: found ? calculatePathCost(path) : 0,
      scenario: scenarioKey,
      scenarioLabel: SCENARIOS[scenarioKey].label,
    },
  };
}

const SearchVisualizer = () => {
  const [scenario, setScenario] = useState(DEFAULT_SCENARIO);
  const [grid, setGrid] = useState(() => buildScenarioGrid(DEFAULT_SCENARIO));
  const [mouse, setMouse] = useState({ down: false, mode: null });
  const [algorithm, setAlgorithm] = useState('BFS');
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState(null);
  const [drawMode, setDrawMode] = useState('wall');
  const [speed, setSpeed] = useState(42);
  const [expandedCount, setExpandedCount] = useState(0);
  const [compareStats, setCompareStats] = useState({});
  const timersRef = useRef([]);

  const scenarioInfo = SCENARIOS[scenario];
  const algoInfo = ALGO_INFO[algorithm];

  const clearTimers = () => {
    timersRef.current.forEach((timerId) => clearTimeout(timerId));
    timersRef.current = [];
  };

  const schedule = (callback, delay) => {
    const timerId = window.setTimeout(callback, delay);
    timersRef.current.push(timerId);
  };

  useEffect(() => () => clearTimers(), []);

  function paintGrid(nextGrid) {
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const cell = document.getElementById(`n-${row}-${col}`);
        if (cell) {
          cell.className = getCellClass(nextGrid[row][col]);
        }
      }
    }
  }

  function applyScenario(nextScenario) {
    if (running) return;
    clearTimers();
    const nextGrid = buildScenarioGrid(nextScenario);
    setScenario(nextScenario);
    setGrid(nextGrid);
    setStats(null);
    setExpandedCount(0);
    paintGrid(nextGrid);
  }

  function clearBoard() {
    if (running) return;
    applyScenario('manual');
  }

  function clearPath() {
    if (running) return;
    clearTimers();
    const nextGrid = resetSearchState(cloneGrid(grid));
    setGrid(nextGrid);
    setStats(null);
    setExpandedCount(0);
    paintGrid(nextGrid);
  }

  function visualize() {
    if (running) return;

    clearTimers();
    setRunning(true);
    setStats(null);
    setExpandedCount(0);

    const workingGrid = resetSearchState(cloneGrid(grid));
    setGrid(workingGrid);
    paintGrid(workingGrid);

    const start = workingGrid[START_ROW][START_COL];
    const finish = workingGrid[FINISH_ROW][FINISH_COL];
    const { visited, path, result } = executeAlgorithmRun(algorithm, workingGrid, start, finish, scenario);

    animate(visited, path, result);
  }

  function animate(visited, path, result) {
    const timing = getAnimationTiming(speed);

    visited.forEach((node, index) => {
      schedule(() => {
        if (!node.isStart && !node.isFinish) {
          const cell = document.getElementById(`n-${node.row}-${node.col}`);
          if (cell) cell.className = 'cell cell-visited';
        }
        setExpandedCount(index + 1);
      }, timing.visit * index);
    });

    const visitDuration = timing.visit * visited.length + 80;

    if (!result.found) {
      schedule(() => {
        setStats(result);
        setCompareStats((current) => ({ ...current, [algorithm]: result }));
        setRunning(false);
      }, visitDuration);
      return;
    }

    path.slice(1, -1).forEach((node, index) => {
      schedule(() => {
        const cell = document.getElementById(`n-${node.row}-${node.col}`);
        if (cell) cell.className = 'cell cell-path';
      }, visitDuration + timing.path * index);
    });

    schedule(() => {
      setStats(result);
      setCompareStats((current) => ({ ...current, [algorithm]: result }));
      setRunning(false);
    }, visitDuration + timing.path * Math.max(1, path.length - 2));
  }

  function updateNode(nextGrid, row, col, mode) {
    const node = nextGrid[row][col];

    if (node.isStart || node.isFinish) return;

    if (mode === 'wall') {
      node.isWall = true;
      node.isWeight = false;
    } else if (mode === 'weight') {
      node.isWeight = true;
      node.isWall = false;
    } else if (mode === 'erase-wall') {
      node.isWall = false;
    } else if (mode === 'erase-weight') {
      node.isWeight = false;
    }
  }

  function handleMouseDown(row, col) {
    if (running) return;

    const nextGrid = cloneGrid(grid);
    const target = nextGrid[row][col];

    if (target.isStart || target.isFinish) return;

    let mode;

    if (drawMode === 'wall') {
      target.isWall = !target.isWall;
      if (target.isWall) target.isWeight = false;
      mode = target.isWall ? 'wall' : 'erase-wall';
    } else {
      target.isWeight = !target.isWeight;
      if (target.isWeight) target.isWall = false;
      mode = target.isWeight ? 'weight' : 'erase-weight';
    }

    setScenario('manual');
    setGrid(nextGrid);
    setMouse({ down: true, mode });

    const cell = document.getElementById(`n-${row}-${col}`);
    if (cell) cell.className = getCellClass(target);
  }

  function handleMouseEnter(row, col) {
    if (!mouse.down || running) return;

    const nextGrid = cloneGrid(grid);
    updateNode(nextGrid, row, col, mouse.mode);
    setScenario('manual');
    setGrid(nextGrid);

    const cell = document.getElementById(`n-${row}-${col}`);
    if (cell) cell.className = getCellClass(nextGrid[row][col]);
  }

  function handleMouseUp() {
    setMouse({ down: false, mode: null });
  }

  return (
    <div className="app-root" onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}>
      <header className="app-header">
        <div className="header-brand">
          <span className="brand-icon">[]</span>
          <div>
            <h1 className="brand-title">Visualizador de Busca em Grafos</h1>
            <p className="brand-sub">Aplicacao pratica dos algoritmos BFS, DFS, Dijkstra e A*</p>
          </div>
        </div>
        <div className="header-legend">
          <LegendItem color="var(--c-start)" label="Origem" />
          <LegendItem color="var(--c-finish)" label="Destino" />
          <LegendItem color="var(--c-wall)" label="Bloqueio" />
          <LegendItem color="var(--c-weight)" label={`Custo ${WEIGHT_VALUE}`} />
          <LegendItem color="var(--c-visit)" label="Expandido" />
          <LegendItem color="var(--c-path)" label="Rota final" />
        </div>
      </header>

      <section className="model-bar">
        <div className="model-card">
          <span className="section-kicker">Problema modelado</span>
          <h2>{scenarioInfo.label}</h2>
          <p>{scenarioInfo.summary}</p>
        </div>
        <div className="model-card model-card-wide">
          <span className="section-kicker">Como o grafo foi representado</span>
          <p>{scenarioInfo.graphNote}</p>
          <p>
            O inicio esta em ({START_ROW}, {START_COL}) e o destino em ({FINISH_ROW}, {FINISH_COL}).
            Movimentos sao ortogonais e o peso adicional vale {WEIGHT_VALUE}.
          </p>
        </div>
      </section>

      <div className="controls-bar">
        <div className="control-group">
          <span className="control-label">Cenario</span>
          <div className="scenario-tabs">
            {Object.entries(SCENARIOS).map(([key, item]) => (
              <button
                key={key}
                className={`scenario-tab ${scenario === key ? 'scenario-tab-active' : ''}`}
                onClick={() => applyScenario(key)}
                disabled={running}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <span className="control-label">Algoritmo</span>
          <div className="algo-tabs">
            {Object.entries(ALGO_INFO).map(([key, item]) => (
              <button
                key={key}
                className={`algo-tab ${algorithm === key ? 'algo-tab-active' : ''}`}
                style={algorithm === key ? { '--accent': item.accent, borderColor: item.accent, color: item.accent } : {}}
                onClick={() => !running && setAlgorithm(key)}
                disabled={running}
              >
                <span className="algo-tab-icon">{item.icon}</span>
                {item.short}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <span className="control-label">Desenhar</span>
          <div className="draw-tabs">
            <button
              className={`draw-tab ${drawMode === 'wall' ? 'draw-tab-active-wall' : ''}`}
              onClick={() => setDrawMode('wall')}
              disabled={running}
            >
              Parede
            </button>
            <button
              className={`draw-tab ${drawMode === 'weight' ? 'draw-tab-active-weight' : ''}`}
              onClick={() => setDrawMode('weight')}
              disabled={running}
            >
              Peso {WEIGHT_VALUE}
            </button>
          </div>
        </div>

        <div className="control-group control-group-speed">
          <span className="control-label">Velocidade</span>
          <label className="speed-control">
            <input
              type="range"
              min="10"
              max="64"
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
              disabled={running}
            />
            <span>{speed}</span>
          </label>
        </div>

        <div className="control-group control-group-actions">
          <button className="btn-run" style={{ '--accent': algoInfo.accent }} onClick={visualize} disabled={running}>
            {running ? 'Executando...' : `Executar ${algoInfo.short}`}
          </button>
          <button className="btn-secondary" onClick={clearPath} disabled={running}>
            Limpar caminho
          </button>
          <button className="btn-danger" onClick={clearBoard} disabled={running}>
            Limpar tudo
          </button>
        </div>
      </div>

      <section className="insights-grid">
        <article className="insight-panel">
          <span className="section-kicker">Resumo do algoritmo</span>
          <h3 style={{ color: algoInfo.accent }}>{algoInfo.label}</h3>
          <p>{algoInfo.desc}</p>
          <div className="algo-info-tags">
            <span className="algo-info-tag">Complexidade: <strong>{algoInfo.complexity}</strong></span>
            <span className="algo-info-tag">Otimo: <strong>{algoInfo.optimal}</strong></span>
            <span className="algo-info-tag">Nos expandidos agora: <strong>{expandedCount}</strong></span>
          </div>
        </article>

        <article className="insight-panel">
          <span className="section-kicker">Pseudocodigo simplificado</span>
          <ol className="pseudo-list">
            {algoInfo.pseudocode.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </article>
      </section>

      {stats && (
        <div className="stats-bar stats-bar-main">
          <StatBadge icon="OK" label={stats.found ? 'Caminho encontrado' : 'Sem caminho'} color={stats.found ? '#4ade80' : '#f87171'} />
          <StatBadge icon="N" label={`${stats.visited} visitados`} color="#94a3b8" />
          <StatBadge icon="P" label={`${stats.pathLen} passos`} color={algoInfo.accent} />
          <StatBadge icon="C" label={`Custo ${stats.cost}`} color={algoInfo.accent} />
          <StatBadge icon="T" label={`${stats.ms} ms`} color="#94a3b8" />
        </div>
      )}

      <div className="grid-wrapper">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
          {grid.map((row, rowIndex) =>
            row.map((node, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                id={`n-${rowIndex}-${colIndex}`}
                className={getCellClass(node)}
                onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
              />
            ))
          )}
        </div>
      </div>

      <section className="comparison-panel">
        <div className="comparison-header">
          <div>
            <span className="section-kicker">Comparativo</span>
            <h3>Resultados registrados no cenario atual</h3>
          </div>
          <p>Execute cada algoritmo no mesmo mapa para comparar custo, tempo e quantidade de nos expandidos.</p>
        </div>
        <div className="comparison-table-wrap">
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Algoritmo</th>
                <th>Status</th>
                <th>Visitados</th>
                <th>Passos</th>
                <th>Custo</th>
                <th>Tempo (ms)</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(ALGO_INFO).map((key) => {
                const row = compareStats[key];
                return (
                  <tr key={key}>
                    <td>{key}</td>
                    <td>{row ? (row.found ? 'Encontrou' : 'Sem rota') : 'Nao executado'}</td>
                    <td>{row ? row.visited : '-'}</td>
                    <td>{row ? row.pathLen : '-'}</td>
                    <td>{row ? row.cost : '-'}</td>
                    <td>{row ? row.ms : '-'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="footer-hint">
        O grid representa um grafo. Paredes removem caminhos, pesos simulam custo maior e o comparativo ajuda a discutir resultados no relatorio tecnico.
      </p>
    </div>
  );
};

const LegendItem = ({ color, label }) => (
  <div className="legend-item">
    <div className="legend-dot" style={{ background: color }} />
    <span>{label}</span>
  </div>
);

const StatBadge = ({ icon, label, color }) => (
  <div className="stat-badge" style={{ '--c': color }}>
    <span>{icon}</span>
    <span>{label}</span>
  </div>
);

export default SearchVisualizer;

