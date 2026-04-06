import React, { useState, useEffect } from 'react';

// Configurações do Tabuleiro
const ROWS = 15;
const COLS = 35;
const START_NODE_ROW = 7;
const START_NODE_COL = 5;
const FINISH_NODE_ROW = 7;
const FINISH_NODE_COL = 30;

const SearchVisualizer = () => {
  const [grid, setGrid] = useState([]);
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [algorithm, setAlgorithm] = useState('Dijkstra');

  // Inicializa o tabuleiro quando a tela carrega
  useEffect(() => {
    const initialGrid = createInitialGrid();
    setGrid(initialGrid);
  }, []);

  // Cria a grade vazia
  const createInitialGrid = () => {
    const grid = [];
    for (let row = 0; row < ROWS; row++) {
      const currentRow = [];
      for (let col = 0; col < COLS; col++) {
        currentRow.push(createNode(col, row));
      }
      grid.push(currentRow);
    }
    return grid;
  };

  const createNode = (col, row) => {
    return {
      col,
      row,
      isStart: row === START_NODE_ROW && col === START_NODE_COL,
      isFinish: row === FINISH_NODE_ROW && col === FINISH_NODE_COL,
      distance: Infinity,
      isVisited: false,
      isWall: false,
      previousNode: null,
    };
  };

  // Funções para desenhar paredes com o mouse
  const handleMouseDown = (row, col) => {
    if (isRunning) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
    setMouseIsPressed(true);
  };

  const handleMouseEnter = (row, col) => {
    if (!mouseIsPressed || isRunning) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
  };

  const handleMouseUp = () => {
    setMouseIsPressed(false);
  };

  const getNewGridWithWallToggled = (grid, row, col) => {
    const newGrid = grid.slice();
    const node = newGrid[row][col];
    // Não deixa colocar parede em cima do início ou fim
    if (node.isStart || node.isFinish) return newGrid;
    
    const newNode = {
      ...node,
      isWall: !node.isWall,
    };
    newGrid[row][col] = newNode;
    return newGrid;
  };

  // ALGORITMOS DE BUSCA
  const visualizeAlgorithm = () => {
    if (isRunning) return;
    setIsRunning(true);
    
    // Limpa caminhos antigos antes de rodar
    clearPathAndVisited();
    
    // Pequeno atraso para a limpeza visual acontecer
    setTimeout(() => {
      const startNode = grid[START_NODE_ROW][START_NODE_COL];
      const finishNode = grid[FINISH_NODE_ROW][FINISH_NODE_COL];
      
      let visitedNodesInOrder = [];
      
      if (algorithm === 'Dijkstra' || algorithm === 'BFS') {
        visitedNodesInOrder = bfs(grid, startNode, finishNode);
      } else if (algorithm === 'DFS') {
        visitedNodesInOrder = dfs(grid, startNode, finishNode);
      }

      const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
      animateAlgorithm(visitedNodesInOrder, nodesInShortestPathOrder);
    }, 100);
  };

  // Busca em Largura (BFS) / Dijkstra (Peso Uniforme)
  const bfs = (grid, startNode, finishNode) => {
    const visitedNodesInOrder = [];
    let unvisitedNodes = [startNode];
    startNode.isVisited = true;

    while (unvisitedNodes.length > 0) {
      const closestNode = unvisitedNodes.shift();
      if (closestNode.isWall) continue;
      
      visitedNodesInOrder.push(closestNode);
      if (closestNode === finishNode) return visitedNodesInOrder;
      
      updateUnvisitedNeighbors(closestNode, grid, unvisitedNodes);
    }
    return visitedNodesInOrder;
  };

  // Busca em Profundidade (DFS)
  const dfs = (grid, startNode, finishNode) => {
    const visitedNodesInOrder = [];
    let unvisitedNodes = [startNode];
    startNode.isVisited = true;

    while (unvisitedNodes.length > 0) {
      const closestNode = unvisitedNodes.pop(); // A diferença pro BFS é usar pop() em vez de shift()
      if (closestNode.isWall) continue;
      
      visitedNodesInOrder.push(closestNode);
      if (closestNode === finishNode) return visitedNodesInOrder;
      
      updateUnvisitedNeighbors(closestNode, grid, unvisitedNodes);
    }
    return visitedNodesInOrder;
  };

  const updateUnvisitedNeighbors = (node, grid, unvisitedNodes) => {
    const neighbors = getUnvisitedNeighbors(node, grid);
    for (const neighbor of neighbors) {
      neighbor.isVisited = true;
      neighbor.previousNode = node;
      unvisitedNodes.push(neighbor);
    }
  };

  const getUnvisitedNeighbors = (node, grid) => {
    const neighbors = [];
    const { col, row } = node;
    // Cima, Baixo, Esquerda, Direita
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited && !neighbor.isWall);
  };

  const getNodesInShortestPathOrder = (finishNode) => {
    const nodesInShortestPathOrder = [];
    let currentNode = finishNode;
    while (currentNode !== null) {
      nodesInShortestPathOrder.unshift(currentNode);
      currentNode = currentNode.previousNode;
    }
    return nodesInShortestPathOrder;
  };

  // ANIMAÇÕES (Manipulação direta do DOM para evitar lag no React)
  const animateAlgorithm = (visitedNodesInOrder, nodesInShortestPathOrder) => {
    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder);
        }, 15 * i);
        return;
      }
      setTimeout(() => {
        const node = visitedNodesInOrder[i];
        if (!node.isStart && !node.isFinish) {
          document.getElementById(`node-${node.row}-${node.col}`).className =
            'w-6 h-6 border border-blue-200 bg-blue-400 rounded-sm scale-105 transition-all duration-300';
        }
      }, 15 * i);
    }
  };

  const animateShortestPath = (nodesInShortestPathOrder) => {
    for (let i = 0; i < nodesInShortestPathOrder.length; i++) {
      setTimeout(() => {
        const node = nodesInShortestPathOrder[i];
        if (!node.isStart && !node.isFinish) {
          document.getElementById(`node-${node.row}-${node.col}`).className =
            'w-6 h-6 border border-yellow-400 bg-yellow-400 rounded-sm scale-110 shadow-[0_0_10px_rgba(250,204,21,0.8)] z-10 transition-all duration-200';
        }
        if (i === nodesInShortestPathOrder.length - 1) {
          setIsRunning(false);
        }
      }, 50 * i);
    }
    // Se não achou caminho
    if (nodesInShortestPathOrder.length === 1) setIsRunning(false);
  };

  // Utilitários de Limpeza
  const clearBoard = () => {
    if (isRunning) return;
    const newGrid = createInitialGrid();
    setGrid(newGrid);
    resetVisuals();
  };

  const clearPathAndVisited = () => {
    if (isRunning) return;
    const newGrid = grid.map(row => 
      row.map(node => ({
        ...node,
        isVisited: false,
        previousNode: null
      }))
    );
    setGrid(newGrid);
    resetVisuals(true);
  };

  const resetVisuals = (keepWalls = false) => {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const node = grid[row][col];
        if (node.isStart) continue;
        if (node.isFinish) continue;
        
        const el = document.getElementById(`node-${row}-${col}`);
        if (el) {
          if (keepWalls && node.isWall) {
            el.className = 'w-6 h-6 bg-slate-800 border border-slate-700 rounded-sm scale-95 transition-all';
          } else {
            el.className = 'w-6 h-6 bg-white border border-slate-200';
          }
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 font-sans select-none">
      <div className="max-w-6xl w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Cabeçalho */}
        <div className="bg-slate-800 p-8 text-center flex flex-col items-center">
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">
            Visualizador de Pathfinding
          </h1>
          <p className="text-slate-400 text-sm font-medium">
            Desenhe paredes clicando e arrastando na grade.
          </p>
        </div>

        {/* Painel de Controles */}
        <div className="bg-slate-100 border-b border-slate-200 p-6 flex flex-wrap gap-4 justify-center items-center">
          
          <select 
            value={algorithm}
            onChange={(e) => setAlgorithm(e.target.value)}
            disabled={isRunning}
            className="px-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold text-slate-700 shadow-sm bg-white cursor-pointer disabled:opacity-50"
          >
            <option value="Dijkstra">Algoritmo de Dijkstra</option>
            <option value="BFS">Busca em Largura (BFS)</option>
            <option value="DFS">Busca em Profundidade (DFS)</option>
          </select>

          <button
            onClick={visualizeAlgorithm}
            disabled={isRunning}
            className="px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 active:scale-95 disabled:opacity-50 disabled:active:scale-100 transition-all shadow-md"
          >
            Visualizar {algorithm}
          </button>
          
          <div className="w-px h-10 bg-slate-300 mx-2 hidden sm:block"></div>
          
          <button
            onClick={clearPathAndVisited}
            disabled={isRunning}
            className="px-6 py-3 bg-slate-200 text-slate-700 border border-slate-300 rounded-xl font-semibold hover:bg-slate-300 active:scale-95 disabled:opacity-50 transition-all"
          >
            Limpar Caminho
          </button>

          <button
            onClick={clearBoard}
            disabled={isRunning}
            className="px-6 py-3 bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-semibold hover:bg-rose-200 active:scale-95 disabled:opacity-50 transition-all"
          >
            Limpar Tudo
          </button>
        </div>

        {/* Legenda */}
        <div className="bg-white p-4 border-b border-slate-100 flex justify-center flex-wrap gap-6 text-sm font-medium text-slate-600">
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-emerald-500 rounded-sm"></div> Início</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-rose-500 rounded-sm"></div> Destino</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-slate-800 rounded-sm"></div> Parede</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-blue-400 rounded-sm"></div> Visitado</div>
          <div className="flex items-center gap-2"><div className="w-5 h-5 bg-yellow-400 rounded-sm shadow-[0_0_8px_rgba(250,204,21,0.6)]"></div> Caminho</div>
        </div>

        {/* O Tabuleiro (Grid) */}
        <div className="p-8 flex justify-center overflow-auto bg-slate-50">
          <div 
            className="flex flex-col bg-slate-200 border border-slate-300"
            onMouseLeave={handleMouseUp}
          >
            {grid.map((row, rowIdx) => (
              <div key={rowIdx} className="flex">
                {row.map((node, nodeIdx) => {
                  const { row, col, isFinish, isStart, isWall } = node;
                  
                  // Define a cor base da célula
                  let extraClasses = 'bg-white';
                  if (isStart) extraClasses = 'bg-emerald-500 border-emerald-600 shadow-inner z-10 scale-105';
                  else if (isFinish) extraClasses = 'bg-rose-500 border-rose-600 shadow-inner z-10 scale-105';
                  else if (isWall) extraClasses = 'bg-slate-800 border-slate-700 scale-95';

                  return (
                    <div
                      key={nodeIdx}
                      id={`node-${row}-${col}`}
                      className={`w-6 h-6 border border-slate-200 cursor-crosshair transition-all duration-200 ease-in-out ${extraClasses}`}
                      onMouseDown={() => handleMouseDown(row, col)}
                      onMouseEnter={() => handleMouseEnter(row, col)}
                      onMouseUp={() => handleMouseUp()}
                    ></div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default SearchVisualizer;