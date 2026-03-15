const GRID_Z = 0.02; //слегка поднимаем линии над полом

export function buildSceneGuides(chunks) {
  const minX = Math.min(...chunks.map((chunk) => chunk.x)) - 0.5; //левая граница сетки
  const maxX = Math.max(...chunks.map((chunk) => chunk.x)) + 0.5; //правая граница сетки
  const minY = Math.min(...chunks.map((chunk) => chunk.y)) - 0.5; //нижняя граница сетки
  const maxY = Math.max(...chunks.map((chunk) => chunk.y)) + 0.5; //верхняя граница сетки
  const span = Math.max(maxX - minX, maxY - minY, 1); //берем самую широкую сторону сцены
  const center = [(minX + maxX) / 2, (minY + maxY) / 2, 0]; //центр сцены для камеры

  const gridLines = []; //обычные линии сетки

  for (let x = minX; x <= maxX; x += 1) {
    gridLines.push({
      id: `grid-x-${x}`,
      from: [x, minY, GRID_Z],
      to: [x, maxY, GRID_Z],
      color: [68, 86, 112],
      width: 1
    });
  }

  for (let y = minY; y <= maxY; y += 1) {
    gridLines.push({
      id: `grid-y-${y}`,
      from: [minX, y, GRID_Z],
      to: [maxX, y, GRID_Z],
      color: [68, 86, 112],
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

  const axisLabels = [
    {
      id: 'label-x',
      position: [maxX + 0.5, minY, 0.08],
      text: 'X'
    },
    {
      id: 'label-y',
      position: [minX, maxY + 0.5, 0.08],
      text: 'Y'
    }
  ];

  return {gridLines, axisLines, axisLabels, center, span};
}

export function getViewStateForChunks(chunks, baseViewState) {
  const guides = buildSceneGuides(chunks);

  return {
    ...baseViewState,
    target: guides.center,
    zoom: Math.max(3.2, 7.8 - Math.log2(guides.span + 1))
  };
}
