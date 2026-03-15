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

const BIOME_LEGEND = [
  {label: 'River', color: [82, 168, 255]},
  {label: 'Plains', color: [122, 214, 255]},
  {label: 'Mesa', color: [245, 194, 92]},
  {label: 'Forest', color: [64, 201, 145]},
  {label: 'End', color: [108, 132, 255]},
  {label: 'Nether', color: [255, 141, 107]},
  {label: 'Swamp', color: [112, 232, 189]},
  {label: 'Desert', color: [255, 205, 107]},
  {label: 'Ocean', color: [111, 186, 255]}
];

const NEIGHBORS_LEGEND = [
  {label: '4 neighbors', color: [176, 123, 255]},
  {label: '3 neighbors', color: [122, 214, 255]},
  {label: '0-2 neighbors', color: [255, 179, 71]}
];

const HEIGHT_LEGEND = [
  {label: '300+', color: [186, 134, 255]},
  {label: '220-299', color: [255, 191, 92]},
  {label: '160-219', color: [109, 205, 255]},
  {label: 'Below 160', color: [92, 232, 170]}
];

export function getColorModeLegend(colorMode) {
  if (colorMode === 'neighbors') {
    return NEIGHBORS_LEGEND;
  }

  if (colorMode === 'height') {
    return HEIGHT_LEGEND;
  }

  return BIOME_LEGEND;
}
