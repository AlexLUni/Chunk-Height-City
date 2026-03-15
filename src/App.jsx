import {useState} from 'react'; //состояние для react controls
import {DeckGL} from '@deck.gl/react'; //основной компонент deck.gl
import {OrbitView, COORDINATE_SYSTEM} from '@deck.gl/core'; //3d view и явные xyz координаты
import {ColumnLayer, LineLayer} from '@deck.gl/layers'; //слои для колонок и линий
import {CHUNKS} from './mockChunks'; //временные чанки вынесли отдельно

const ORBIT_VIEW = new OrbitView(); //теперь сцена не карта, а обычный 3d view
const GRID_Z = 0.02; //слегка поднимаем линии над полом

const GRID_MIN_X = Math.min(...CHUNKS.map((chunk) => chunk.x)) - 0.5; //левая граница сетки
const GRID_MAX_X = Math.max(...CHUNKS.map((chunk) => chunk.x)) + 0.5; //правая граница сетки
const GRID_MIN_Y = Math.min(...CHUNKS.map((chunk) => chunk.y)) - 0.5; //нижняя граница сетки
const GRID_MAX_Y = Math.max(...CHUNKS.map((chunk) => chunk.y)) + 0.5; //верхняя граница сетки

const GRID_LINES = []; //обычные линии сетки

for (let x = GRID_MIN_X; x <= GRID_MAX_X; x += 1) {
  GRID_LINES.push({
    id: `grid-x-${x}`,
    from: [x, GRID_MIN_Y, GRID_Z],
    to: [x, GRID_MAX_Y, GRID_Z],
    color: [52, 74, 110],
    width: 1
  });
}

for (let y = GRID_MIN_Y; y <= GRID_MAX_Y; y += 1) {
  GRID_LINES.push({
    id: `grid-y-${y}`,
    from: [GRID_MIN_X, y, GRID_Z],
    to: [GRID_MAX_X, y, GRID_Z],
    color: [52, 74, 110],
    width: 1
  });
}

const AXIS_LINES = [
  {
    id: 'axis-x',
    from: [GRID_MIN_X, GRID_MIN_Y, GRID_Z],
    to: [GRID_MAX_X + 0.35, GRID_MIN_Y, GRID_Z],
    color: [255, 113, 113],
    width: 3
  },
  {
    id: 'axis-y',
    from: [GRID_MIN_X, GRID_MIN_Y, GRID_Z],
    to: [GRID_MIN_X, GRID_MAX_Y + 0.35, GRID_Z],
    color: [111, 216, 255],
    width: 3
  }
];

const INITIAL_VIEW_STATE = { //где начинается камера
  target: [1, 1, 0], //смотрим в центр нашей сетки
  zoom: 6.1, //насколько близко камера
  rotationOrbit: 30, //поворот вокруг сцены
  rotationX: 58 //наклон камеры
};

const COLOR_MODES = [ //первые режимы для react controls
  {id: 'biome', label: 'Biome'},
  {id: 'neighbors', label: 'Neighbors'},
  {id: 'height', label: 'Height'}
];
// d ниже это один объект из массива CHUNKS.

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

function getChunkColor(chunk, colorMode) {
  if (colorMode === 'neighbors') {
    return getNeighborsColor(chunk.neighbors.length);
  }

  if (colorMode === 'height') {
    return getHeightColor(chunk.z);
  }

  return chunk.biomeColor;
}

function getChunkLineColor(chunk, selectedChunk) {
  if (selectedChunk && selectedChunk.chunk === chunk.chunk) {
    return [255, 255, 255];
  }

  return [17, 29, 48];
}

export default function App() {
  const [colorMode, setColorMode] = useState('biome'); //текущий режим цвета
  const [selectedChunk, setSelectedChunk] = useState(CHUNKS[4]); //выбранный чанк
  const [hoveredChunk, setHoveredChunk] = useState(null); //что сейчас под курсором
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE); //состояние камеры

  const rotateCamera = (delta) => { //крутим камеру влево или вправо
    setViewState((current) => ({
      ...current,
      rotationOrbit: current.rotationOrbit + delta
    }));
  };

  const tiltCamera = (delta) => { //меняем наклон камеры
    setViewState((current) => ({
      ...current,
      rotationX: Math.max(25, Math.min(80, current.rotationX + delta))
    }));
  };

  const resetCamera = () => { //возвращаем стартовую камеру
    setViewState(INITIAL_VIEW_STATE);
  };

  const layers = [ //сюда складываем слои
    new LineLayer({
      id: 'grid-layer', //сетка под чанками
      data: GRID_LINES,
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN,
      getSourcePosition: (d) => d.from,
      getTargetPosition: (d) => d.to,
      getColor: (d) => d.color,
      getWidth: (d) => d.width,
      widthUnits: 'pixels'
    }),
    new ColumnLayer({
      id: 'chunk-layer', //название слоя
      data: CHUNKS, //данные для слоя
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN, //теперь координаты читаются как x y z
      diskResolution: 4, //делаем форму ближе к квадрату
      radius: 0.64, //чтобы квадрат почти заполнял ячейку
      angle: 45, //поворачиваем квадрат и убираем вид ромба
      elevationScale: 0.01, //сжимаем высоту чтобы сетка не распалась
      extruded: true, //включает 3d высоту
      pickable: true, //можно кликать по чанкам
      autoHighlight: true, //подсветка при наведении
      getPosition: (d) => [d.x, d.y], //берем чанк по x y
      getElevation: (d) => d.z, //z тут это высота чанка
      getFillColor: (d) => getChunkColor(d, colorMode), //цвет чанка зависит от режима
      getLineColor: (d) => getChunkLineColor(d, selectedChunk), //выбранный чанк выделяем обводкой
      getLineWidth: 1,
      stroked: true, //включает обводку
      updateTriggers: {
        getFillColor: [colorMode],
        getLineColor: [selectedChunk?.chunk]
      }, //говорим deck.gl когда надо пересчитать цвета
      onHover: ({object, x, y}) => setHoveredChunk(object ? {chunk: object, x, y} : null), //ховер для tooltip
      onClick: ({object}) => object && setSelectedChunk(object) //клик выбирает чанк
    }),
    new LineLayer({
      id: 'axis-layer', //оси рисуем поверх сетки
      data: AXIS_LINES,
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN,
      getSourcePosition: (d) => d.from,
      getTargetPosition: (d) => d.to,
      getColor: (d) => d.color,
      getWidth: (d) => d.width,
      widthUnits: 'pixels'
    })
  ];
  // Массив потому что слоев может быть несколько.

  return (
    <div style={{position: 'fixed', inset: 0, background: 'linear-gradient(180deg, #091120 0%, #02050a 100%)'}}> {/*контейнер на весь экран*/}
      <DeckGL
        views={ORBIT_VIEW} //включаем обычный 3d view вместо карты
        viewState={viewState} //текущее состояние камеры
        onViewStateChange={({viewState: nextViewState}) => setViewState(nextViewState)} //обновляем камеру после мышки
        controller={{dragMode: 'rotate'}} //мышкой теперь проще именно крутить сцену
        layers={layers} //передаем слои в deck.gl
      />

      <div style={{position: 'fixed', top: 16, left: 16, zIndex: 10, width: 'min(28rem, calc(100vw - 2rem))', padding: 26, borderRadius: 18, border: '1px solid rgba(127, 216, 255, 0.24)', background: 'linear-gradient(180deg, rgba(19, 33, 56, 0.96) 0%, rgba(8, 17, 31, 0.95) 100%)', color: '#edf4ff', boxShadow: '0 18px 60px rgba(0, 0, 0, 0.42)', backdropFilter: 'blur(14px)'}}> {/*первая react панель*/}
        <div style={{fontSize: 'clamp(0.95rem, 1vw, 1.1rem)', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7fd8ff'}}>Chunk Height City</div>
        <div style={{marginTop: 8, fontSize: 'clamp(2rem, 2vw, 2.7rem)', fontWeight: 700}}>XYZ Viewer</div>

        <div style={{marginTop: 20, fontSize: 'clamp(1rem, 1vw, 1.12rem)', color: 'rgba(237, 244, 255, 0.72)'}}>Color mode</div>
        <div style={{display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap'}}> {/*кнопки режимов*/}
          {COLOR_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setColorMode(mode.id)}
              style={{
                border: '1px solid rgba(127, 216, 255, 0.3)',
                borderRadius: 999,
                padding: '12px 16px',
                background: colorMode === mode.id ? 'rgba(127, 216, 255, 0.2)' : 'transparent',
                color: '#edf4ff',
                cursor: 'pointer',
                fontSize: 'clamp(1rem, 1vw, 1.12rem)'
              }}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div style={{marginTop: 22, fontSize: 'clamp(1rem, 1vw, 1.12rem)', color: 'rgba(237, 244, 255, 0.72)'}}>Camera</div>
        <div style={{display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap'}}> {/*кнопки камеры*/}
          <button
            type="button"
            onClick={() => rotateCamera(-12)}
            style={{
              border: '1px solid rgba(127, 216, 255, 0.3)',
              borderRadius: 999,
              padding: '12px 16px',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#edf4ff',
              cursor: 'pointer',
              fontSize: 'clamp(1rem, 1vw, 1.12rem)'
            }}
          >
            Turn left
          </button>

          <button
            type="button"
            onClick={() => rotateCamera(12)}
            style={{
              border: '1px solid rgba(127, 216, 255, 0.3)',
              borderRadius: 999,
              padding: '12px 16px',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#edf4ff',
              cursor: 'pointer',
              fontSize: 'clamp(1rem, 1vw, 1.12rem)'
            }}
          >
            Turn right
          </button>

          <button
            type="button"
            onClick={() => tiltCamera(6)}
            style={{
              border: '1px solid rgba(127, 216, 255, 0.3)',
              borderRadius: 999,
              padding: '12px 16px',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#edf4ff',
              cursor: 'pointer',
              fontSize: 'clamp(1rem, 1vw, 1.12rem)'
            }}
          >
            Tilt up
          </button>

          <button
            type="button"
            onClick={() => tiltCamera(-6)}
            style={{
              border: '1px solid rgba(127, 216, 255, 0.3)',
              borderRadius: 999,
              padding: '12px 16px',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#edf4ff',
              cursor: 'pointer',
              fontSize: 'clamp(1rem, 1vw, 1.12rem)'
            }}
          >
            Tilt down
          </button>

          <button
            type="button"
            onClick={resetCamera}
            style={{
              border: '1px solid rgba(127, 216, 255, 0.3)',
              borderRadius: 999,
              padding: '12px 16px',
              background: 'rgba(127, 216, 255, 0.14)',
              color: '#edf4ff',
              cursor: 'pointer',
              fontSize: 'clamp(1rem, 1vw, 1.12rem)'
            }}
          >
            Reset
          </button>
        </div>

        <div style={{marginTop: 12, fontSize: 'clamp(0.98rem, 0.95vw, 1.08rem)', color: 'rgba(237, 244, 255, 0.68)', lineHeight: 1.45}}>
          Ось X: красная линия
          <br />
          Ось Y: голубая линия
        </div>

        <div style={{marginTop: 22, fontSize: 'clamp(1rem, 1vw, 1.12rem)', color: 'rgba(237, 244, 255, 0.72)'}}>Selected chunk</div>
        <div style={{marginTop: 10, fontSize: 'clamp(1.4rem, 1.3vw, 1.75rem)', fontWeight: 700}}>{selectedChunk.chunk}</div>
        <div style={{marginTop: 12, display: 'grid', gap: 10, fontSize: 'clamp(1.05rem, 1.05vw, 1.18rem)'}}>
          <div>Biome: {selectedChunk.biome}</div>
          <div>XYZ: {selectedChunk.x}, {selectedChunk.y}, {selectedChunk.z}</div>
          <div>Neighbors: {selectedChunk.neighbors.length}</div>
          <div style={{lineHeight: 1.45}}>Links: {selectedChunk.neighbors.join(', ')}</div>
        </div>
      </div>

      {hoveredChunk ? (
        <div
          style={{
            position: 'fixed',
            left: Math.max(16, Math.min(hoveredChunk.x + 16, window.innerWidth - 220)),
            top: Math.max(16, Math.min(hoveredChunk.y + 16, window.innerHeight - 110)),
            zIndex: 12,
            minWidth: 180,
            padding: '12px 14px',
            borderRadius: 14,
            border: '1px solid rgba(127, 216, 255, 0.24)',
            background: 'rgba(7, 14, 24, 0.92)',
            color: '#edf4ff',
            boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)',
            pointerEvents: 'none',
            fontSize: 'clamp(0.95rem, 0.95vw, 1.02rem)',
            lineHeight: 1.45
          }}
        >
          <div style={{fontWeight: 700}}>{hoveredChunk.chunk.chunk}</div>
          <div>XYZ: {hoveredChunk.chunk.x}, {hoveredChunk.chunk.y}, {hoveredChunk.chunk.z}</div>
          <div>Neighbors: {hoveredChunk.chunk.neighbors.length}</div>
        </div>
      ) : null}
    </div>
  );
}

// React собирает компонент и передает deck.gl настройки сцены.
// DeckGL сам создает canvas и рисует все на нем.
// layers это список того, что надо нарисовать.
// Один слой это один способ рисовать данные.
// Например слой линий, слой точек, слой текста, слой 3d колонок.
// data это сами данные.
// layer это как именно рисовать данные.
// get... функции говорят что брать из каждого объекта.
// viewState говорит откуда камера смотрит на сцену.
