const BIOMES = [
  {name: 'river', color: [82, 168, 255]},
  {name: 'plains', color: [122, 214, 255]},
  {name: 'mesa', color: [245, 194, 92]},
  {name: 'forest', color: [64, 201, 145]},
  {name: 'end', color: [108, 132, 255]},
  {name: 'nether', color: [255, 141, 107]},
  {name: 'swamp', color: [112, 232, 189]},
  {name: 'desert', color: [255, 205, 107]},
  {name: 'ocean', color: [111, 186, 255]}
]; //палитра биомов для генерации

const NEIGHBOR_OFFSETS = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1]
]; //берем соседей только по сторонам

const BASE_CHUNKS = [
  {x: 0, y: 0, z: 110, biome: BIOMES[0]},
  {x: 1, y: 0, z: 180, biome: BIOMES[1]},
  {x: 2, y: 0, z: 135, biome: BIOMES[2]},
  {x: 0, y: 1, z: 260, biome: BIOMES[3]},
  {x: 1, y: 1, z: 340, biome: BIOMES[4]},
  {x: 2, y: 1, z: 220, biome: BIOMES[5]},
  {x: 0, y: 2, z: 150, biome: BIOMES[6]},
  {x: 1, y: 2, z: 290, biome: BIOMES[7]},
  {x: 2, y: 2, z: 190, biome: BIOMES[8]}
]; //стартовый набор до генерации

function clampChunkCount(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return 9;
  }

  return Math.max(4, Math.min(1000, parsed));
}

function clampSeedCount(value, chunkCount) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return 1;
  }

  return Math.max(1, Math.min(12, chunkCount, parsed));
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(items) {
  return items[randomInt(0, items.length - 1)];
}

function buildChunkId(x, y) {
  return `${x}:${y}`;
}

function isPositiveCell(x, y) {
  return x >= 0 && y >= 0;
}

function createChunk({x, y, z, biome}) {
  return {
    chunk: buildChunkId(x, y),
    x,
    y,
    z,
    biome: biome.name,
    biomeColor: biome.color
  };
}

function addNeighbors(chunks) {
  const chunkIds = new Set(chunks.map((chunk) => chunk.chunk)); //чтобы быстро проверять соседей

  return chunks.map((chunk) => ({
    ...chunk,
    neighbors: NEIGHBOR_OFFSETS
      .map(([dx, dy]) => buildChunkId(chunk.x + dx, chunk.y + dy))
      .filter((chunkId) => chunkIds.has(chunkId))
  }));
}

function getNeighborCandidates(groupChunks, occupiedIds) {
  const candidates = new Map(); //собираем только свободные клетки вокруг группы

  groupChunks.forEach((chunk) => {
    NEIGHBOR_OFFSETS.forEach(([dx, dy]) => {
      const x = chunk.x + dx;
      const y = chunk.y + dy;
      const chunkId = buildChunkId(x, y);

      if (isPositiveCell(x, y) && !occupiedIds.has(chunkId)) {
        candidates.set(chunkId, {x, y});
      }
    });
  });

  return Array.from(candidates.values());
}

function getHeightForCell(cell, chunksById) {
  const neighborHeights = NEIGHBOR_OFFSETS
    .map(([dx, dy]) => chunksById.get(buildChunkId(cell.x + dx, cell.y + dy)))
    .filter(Boolean)
    .map((chunk) => chunk.z);

  if (!neighborHeights.length) {
    return randomInt(100, 320);
  }

  const averageHeight = neighborHeights.reduce((sum, height) => sum + height, 0) / neighborHeights.length;
  return Math.max(90, Math.min(360, Math.round(averageHeight + randomInt(-58, 58))));
}

function buildRandomSeeds(groupCount, chunkCount) {
  const maxCoordinate = Math.max(12, Math.ceil(Math.sqrt(chunkCount)) * 10);
  const minDistance = Math.max(6, Math.ceil(Math.sqrt(chunkCount)) * 2);
  const seeds = [];
  let attempts = 0;

  while (seeds.length < groupCount && attempts < 5000) {
    const candidate = {
      x: randomInt(0, maxCoordinate),
      y: randomInt(0, maxCoordinate)
    };

    const isFarEnough = seeds.every((seed) => (
      Math.abs(seed.x - candidate.x) + Math.abs(seed.y - candidate.y) >= minDistance
    ));

    if (isFarEnough) {
      seeds.push(candidate);
    }

    attempts += 1;
  }

  while (seeds.length < groupCount) {
    const offset = seeds.length * minDistance;
    seeds.push({x: offset, y: offset});
  }

  return seeds;
}

export const INITIAL_CHUNKS = addNeighbors(BASE_CHUNKS.map(createChunk));

export function generateChunkGroups(rawCount, rawSeedCount) {
  const count = clampChunkCount(rawCount);
  const groupCount = clampSeedCount(rawSeedCount, count);
  const seeds = buildRandomSeeds(groupCount, count);
  const occupiedIds = new Set();
  const chunksById = new Map();
  const groups = [];

  seeds.forEach((seed) => {
    const chunk = createChunk({
      x: Math.max(0, seed.x),
      y: Math.max(0, seed.y),
      z: randomInt(110, 280),
      biome: pickRandom(BIOMES)
    });

    occupiedIds.add(chunk.chunk);
    chunksById.set(chunk.chunk, chunk);
    groups.push([chunk]);
  });

  while (chunksById.size < count) {
    const group = pickRandom(groups);
    const candidates = getNeighborCandidates(group, occupiedIds);

    if (!candidates.length) {
      continue;
    }

    const cell = pickRandom(candidates);
    const chunk = createChunk({
      x: cell.x,
      y: cell.y,
      z: getHeightForCell(cell, chunksById),
      biome: pickRandom(BIOMES)
    });

    occupiedIds.add(chunk.chunk);
    chunksById.set(chunk.chunk, chunk);
    group.push(chunk);
  }

  const chunks = Array.from(chunksById.values()).sort((left, right) => {
    if (left.y === right.y) {
      return left.x - right.x;
    }

    return left.y - right.y;
  });

  return addNeighbors(chunks);
}

export function normalizeChunkCount(value) {
  return clampChunkCount(value);
}

export function normalizeSeedCount(value, chunkCount) {
  return clampSeedCount(value, clampChunkCount(chunkCount));
}
