# Visualizador de Busca em Grafos

Aplicacao React para demonstrar os algoritmos BFS, DFS, Dijkstra e A* em um problema de roteamento modelado como grafo.

## O que o projeto entrega

- Implementacao dos quatro algoritmos pedidos no enunciado.
- Aplicacao em um problema visual de caminho minimo e exploracao em grade.
- Cenarios prontos que representam problemas concretos:
  - centro logistico
  - malha urbana
  - area de resgate
- Suporte a paredes e pesos para representar arestas indisponiveis ou de maior custo.
- Animacao da expansao, caminho final e painel comparativo entre algoritmos.

## Como o grafo foi modelado

- Cada celula da grade representa um vertice.
- Cada vertice se conecta aos vizinhos ortogonais imediatos.
- Paredes removem vertices ou conexoes acessiveis na pratica.
- Pesos representam custo maior de deslocamento.
- O objetivo e sair do no inicial e chegar ao no destino.

Essa modelagem atende ao requisito de aplicar os algoritmos em um problema representado por grafos, mesmo usando uma interface de grade. A grade e apenas a visualizacao do grafo.

## Algoritmos implementados

### BFS
Busca em largura usando fila. Adequada para grafos sem peso quando se quer minimizar a quantidade de passos.

### DFS
Busca em profundidade usando pilha. Boa para exploracao, mas nao garante o melhor caminho.

### Dijkstra
Expande o no de menor custo acumulado. Funciona com pesos positivos e encontra o menor custo total.

### A*
Usa custo acumulado mais heuristica de Manhattan. Mantem otimalidade nesse problema e costuma expandir menos nos.

## Como executar

```bash
npm install
npm run dev
```

No projeto enviado originalmente, a pasta `node_modules` ja estava incluida no zip. Se ela continuar presente, basta usar `npm run dev`.

## Como usar na apresentacao

1. Escolha um cenario pronto.
2. Execute BFS e DFS para mostrar diferenca entre exploracao e qualidade da rota.
3. Execute Dijkstra e A* no mesmo mapa ponderado.
4. Compare quantidade de nos visitados, custo e tempo.
5. Use o painel comparativo como evidencia visual para o relatorio.

## Sugestao de estrutura para o relatorio tecnico

1. Introducao
Explique o objetivo do trabalho e os algoritmos estudados.

2. Modelagem do problema
Descreva como a grade foi convertida em grafo, o significado de vertices, arestas, bloqueios e pesos.

3. Implementacao
Explique brevemente como BFS, DFS, Dijkstra e A* foram codificados.

4. Experimentos e resultados
Mostre comparacoes entre algoritmos em pelo menos um cenario sem peso e um com peso.

5. Conclusoes
Discuta quando cada algoritmo foi melhor e quais limitacoes da abordagem foram observadas.

## Observacao importante para o enunciado

O ponto mais importante nao e apenas "ter os algoritmos funcionando". O projeto precisa deixar claro qual problema real foi modelado como grafo. Por isso os cenarios e a explicacao de modelagem fazem parte da entrega.
