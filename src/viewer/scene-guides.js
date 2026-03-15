const GRID_Z = 0.02; //слегка поднимаем линии над полом

export function buildSceneGuides(chunks) {
  const minX = Math.min(...chunks.map((chunk) => chunk.x)) - 0.5; //левая граница сетки
  const maxX = Math.max(...chunks.map((chunk) => chunk.x)) + 0.5; //правая граница сетки
  const minY = Math.min(...chunks.map((chunk) => chunk.y)) - 0.5; //нижняя граница сетки
  const maxY = Math.max(...chunks.map((chunk) => chunk.y)) + 0.5; //верхняя граница сетки

  const gridLines = []; //обычные линии сетки

  for (let x = minX; x <= maxX; x += 1) {
    gridLines.push({
      id: `grid-x-${x}`,
      from: [x, minY, GRID_Z],
      to: [x, maxY, GRID_Z],
      color: [52, 74, 110],
      width: 1
    });
  }

  for (let y = minY; y <= maxY; y += 1) {
    gridLines.push({
      id: `grid-y-${y}`,
      from: [minX, y, GRID_Z],
      to: [maxX, y, GRID_Z],
      color: [52, 74, 110],
      width: 1
    });
  }

  const axisLines = [
    {
      id: 'axis-x',
      from: [minX, minY, GRID_Z],
      to: [maxX + 0.35, minY, GRID_Z],
      color: [255, 113, 113],
      width: 3
    },
    {
      id: 'axis-y',
      from: [minX, minY, GRID_Z],
      to: [minX, maxY + 0.35, GRID_Z],
      color: [111, 216, 255],
      width: 3
    }
  ];

  return {gridLines, axisLines};
}
