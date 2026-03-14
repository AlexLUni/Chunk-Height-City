const RAW_CHUNKS = [
  {
    chunk: '0:0',
    x: 0,
    y: 0,
    z: 110,
    biome: 'river',
    biomeColor: [82, 168, 255]
  },
  {
    chunk: '1:0',
    x: 1,
    y: 0,
    z: 180,
    biome: 'plains',
    biomeColor: [122, 214, 255]
  },
  {
    chunk: '2:0',
    x: 2,
    y: 0,
    z: 135,
    biome: 'mesa',
    biomeColor: [245, 194, 92]
  },
  {
    chunk: '0:1',
    x: 0,
    y: 1,
    z: 260,
    biome: 'forest',
    biomeColor: [64, 201, 145]
  },
  {
    chunk: '1:1',
    x: 1,
    y: 1,
    z: 340,
    biome: 'end',
    biomeColor: [108, 132, 255]
  },
  {
    chunk: '2:1',
    x: 2,
    y: 1,
    z: 220,
    biome: 'nether',
    biomeColor: [255, 141, 107]
  },
  {
    chunk: '0:2',
    x: 0,
    y: 2,
    z: 150,
    biome: 'swamp',
    biomeColor: [112, 232, 189]
  },
  {
    chunk: '1:2',
    x: 1,
    y: 2,
    z: 290,
    biome: 'desert',
    biomeColor: [255, 205, 107]
  },
  {
    chunk: '2:2',
    x: 2,
    y: 2,
    z: 190,
    biome: 'ocean',
    biomeColor: [111, 186, 255]
  }
];

const chunkIds = new Set(RAW_CHUNKS.map((chunk) => chunk.chunk)); //чтобы быстро проверять соседей

const neighborOffsets = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1]
]; //берем соседей только по сторонам

export const CHUNKS = RAW_CHUNKS.map((chunk) => ({
  ...chunk,
  neighbors: neighborOffsets
    .map(([dx, dy]) => `${chunk.x + dx}:${chunk.y + dy}`)
    .filter((chunkId) => chunkIds.has(chunkId))
}));
