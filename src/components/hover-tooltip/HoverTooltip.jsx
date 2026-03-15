function getTooltipPosition(hoveredChunk) {
  const width = typeof window === 'undefined' ? null : window.innerWidth; //ширина окна если браузер уже есть
  const height = typeof window === 'undefined' ? null : window.innerHeight; //высота окна если браузер уже есть

  const left = width === null
    ? hoveredChunk.x + 16
    : Math.max(16, Math.min(hoveredChunk.x + 16, width - 220));

  const top = height === null
    ? hoveredChunk.y + 16
    : Math.max(16, Math.min(hoveredChunk.y + 16, height - 110));

  return {left, top};
}

export function HoverTooltip({hoveredChunk}) {
  if (!hoveredChunk) {
    return null;
  }

  const position = getTooltipPosition(hoveredChunk); //зажимаем tooltip внутри окна

  return (
    <div
      className="hover-tooltip"
      style={{
        position: 'fixed',
        left: position.left,
        top: position.top
      }}
    >
      <div className="hover-tooltip__title">{hoveredChunk.chunk.chunk}</div>
      <div>Coords: {hoveredChunk.chunk.x}, {hoveredChunk.chunk.y}</div>
      <div>Height: {hoveredChunk.chunk.z}</div>
      <div>Neighbors: {hoveredChunk.chunk.neighbors.length}</div>
    </div>
  );
}
