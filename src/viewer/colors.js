function getHeightColor(height) {
  if (height >= 300) {
    return [186, 134, 255];
  }

  if (height >= 220) {
    return [255, 191, 92];
  }

  if (height >= 160) {
    return [109, 205, 255];
  }

  return [92, 232, 170];
}

function getNeighborsColor(neighborsCount) {
  if (neighborsCount === 4) {
    return [176, 123, 255];
  }

  if (neighborsCount === 3) {
    return [122, 214, 255];
  }

  return [255, 179, 71];
}

export function getChunkColor(chunk, colorMode) {
  if (colorMode === 'neighbors') {
    return getNeighborsColor(chunk.neighbors.length);
  }

  if (colorMode === 'height') {
    return getHeightColor(chunk.z);
  }

  return chunk.biomeColor;
}

export function getChunkLineColor(chunk, selectedChunk) {
  if (selectedChunk && selectedChunk.chunk === chunk.chunk) {
    return [255, 255, 255];
  }

  return [17, 29, 48];
}
