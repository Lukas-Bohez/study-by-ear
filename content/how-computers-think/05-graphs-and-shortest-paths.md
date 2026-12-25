# Graphs, BFS, DFS, and Dijkstra
% Graphs explained: BFS, DFS, topological sort, and Dijkstra
> Road maps, social networks, package dependencies, and game worlds are all the same mathematical shape underneath: dots connected by lines.

## Nodes and edges everywhere
A graph is just a collection of nodes, called vertices, connected by links, called edges.

Edges can be two-way—like a friendship or a two-way street—or one-way, like "page A links to page B" or "package A depends on package B". Edges can also carry weights, such as travel time in minutes or distance in kilometres.

Every tree you met earlier is simply a well-behaved graph with no loops and one root.

## Exploring a graph: BFS versus DFS
Suppose you are standing at one node and want to explore what you can reach. Two classic strategies cover almost everything.

Breadth-first search, or BFS, spreads outward like ripples on a pond. Using a queue, it visits every neighbour one hop away, then every node two hops away, then three. Because it expands layer by layer, the very first time BFS reaches your target, it is guaranteed to have found the path with the fewest hops.

Depth-first search, or DFS, walks as far down one corridor as possible before backtracking at a dead end, using a stack or recursion. DFS is simple and wonderful for checking whether a path exists, detecting cycles in dependencies, or generating mazes.

## Shortest path with weights: Dijkstra
When edges have different weights—a highway takes five minutes while a winding lane takes twenty—fewest hops is no longer fastest.

Dijkstra's algorithm fixes that with a priority queue. It always expands the closest unreached node next, updating neighbours whenever it discovers a shorter total route to them. As long as no road has a negative travel time, the moment Dijkstra pops your destination from the priority queue, you hold the guaranteed fastest path.

Game pathfinding takes Dijkstra one step further with A-star, adding a compass estimate toward the goal so monsters and GPS units search toward the target instead of spreading equally in all directions.

## Is this true?
**Q.** Which search guarantees the fewest hops in an unweighted graph: BFS or DFS?

BFS. Exploring layer by layer guarantees the first path you find to a node uses the minimum number of edges.

**Q.** What happens if you try to install software packages whose dependency graph has a cycle?

There is no valid order to install one before the other. Package managers run a cycle check—using DFS or topological sort—to reject circular dependencies before building.

```quiz
? Which data structure drives breadth-first search (BFS) so it explores layer by layer?
+ A queue
- A stack
- A random number generator
! First in, first out visits all nodes at distance one before distance two.
? Why is plain BFS not enough to find the fastest driving route on a road map?
+ Roads have different travel times, and fewer intersections does not always mean faster
- BFS only works on trees
- Road maps cannot be represented as graphs
! Weighted edges call for Dijkstra's algorithm or A-star.
? What extra idea makes A-star faster than plain Dijkstra in games and maps?
+ A heuristic estimate of remaining distance that steers the search toward the goal
- Deleting half the roads randomly
- Always choosing the heaviest edge first
! Steering toward the destination avoids exploring miles in the wrong direction.
```
