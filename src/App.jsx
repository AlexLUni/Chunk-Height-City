import {useState} from 'react'; //состояние для react controls
import {DeckGL} from '@deck.gl/react'; //основной компонент deck.gl
import {ColumnLayer} from '@deck.gl/layers'; //слой для 3d колонок
import {CHUNKS} from './mockChunks'; //временные чанки вынесли отдельно

const INITIAL_VIEW_STATE = {  //где начинается камера
  longitude: -122.41669,  //долгота
  latitude: 37.7853,  //широта
  zoom: 15.8,  //масштаб
  pitch: 48,  //наклон камеры
  bearing: 18  //поворот камеры
};
// Пока тут режим карты, поэтому не x y z, а долгота широта и zoom.

const COLOR_MODES = [  //первые режимы для react controls
  {id: 'biome', label: 'Biome'},
  {id: 'state', label: 'State'},
  {id: 'height', label: 'Height'}
];
// d ниже это один объект из массива CHUNKS.

function getHeightColor(elevation) {
  if (elevation >= 300) {
    return [186, 134, 255];
  }

  if (elevation >= 220) {
    return [255, 191, 92];
  }

  if (elevation >= 160) {
    return [109, 205, 255];
  }

  return [92, 232, 170];
}

function getChunkColor(chunk, colorMode, selectedChunk) {
  if (colorMode === 'state') {
    return chunk.stateColor;
  }

  if (colorMode === 'height') {
    return getHeightColor(chunk.elevation);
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
  const [colorMode, setColorMode] = useState('biome');  //текущий режим цвета
  const [selectedChunk, setSelectedChunk] = useState(CHUNKS[4]);  //выбранный чанк
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);  //состояние камеры

  const rotateCamera = (delta) => {  //крутим камеру влево или вправо
    setViewState((current) => ({
      ...current,
      bearing: current.bearing + delta
    }));
  };

  const tiltCamera = (delta) => {  //меняем наклон камеры
    setViewState((current) => ({
      ...current,
      pitch: Math.max(20, Math.min(75, current.pitch + delta))
    }));
  };

  const resetCamera = () => {  //возвращаем стартовую камеру
    setViewState(INITIAL_VIEW_STATE);
  };

  const layers = [  //сюда складываем слои
    new ColumnLayer({
      id: 'chunk-layer',  //название слоя
      data: CHUNKS,  //данные для слоя
      diskResolution: 4,  //делаем форму ближе к квадрату
      radius: 18,  //ширина чанка
      extruded: true,  //включает 3d высоту
      pickable: true,  //можно кликать по чанкам
      autoHighlight: true,  //подсветка при наведении
      getPosition: (d) => d.position,  //где стоит чанк
      getElevation: (d) => d.elevation,  //какой высоты колонка
      getFillColor: (d) => getChunkColor(d, colorMode, selectedChunk),  //цвет чанка зависит от режима
      getLineColor: (d) => getChunkLineColor(d, selectedChunk),  //выбранный чанк выделяем обводкой
      getLineWidth: 1,  //толщина обводки
      stroked: true,  //включает обводку
      updateTriggers: {
        getFillColor: [colorMode, selectedChunk?.chunk],
        getLineColor: [selectedChunk?.chunk]
      },  //говорим deck.gl когда надо пересчитать цвета
      onClick: ({object}) => object && setSelectedChunk(object)  //клик выбирает чанк
    })
  ];
  // Массив потому что слоев может быть несколько.

  return (
    <div style={{position: 'fixed', inset: 0, background: 'linear-gradient(180deg, #091120 0%, #02050a 100%)'}}>  {/*контейнер на весь экран*/}
      <DeckGL
        viewState={viewState}  //текущее состояние камеры
        onViewStateChange={({viewState: nextViewState}) => setViewState(nextViewState)}  //обновляем камеру после мышки
        controller  //дает управление мышкой
        layers={layers}  //передаем слои в deck.gl
      />

      <div style={{position: 'fixed', top: 16, left: 16, zIndex: 10, width: 'min(26rem, calc(100vw - 2rem))', padding: 24, borderRadius: 18, border: '1px solid rgba(127, 216, 255, 0.24)', background: 'linear-gradient(180deg, rgba(19, 33, 56, 0.96) 0%, rgba(8, 17, 31, 0.95) 100%)', color: '#edf4ff', boxShadow: '0 18px 60px rgba(0, 0, 0, 0.42)', backdropFilter: 'blur(14px)'}}>  {/*первая react панель*/}
        <div style={{fontSize: 'clamp(0.95rem, 1vw, 1.1rem)', letterSpacing: '0.08em', textTransform: 'uppercase', color: '#7fd8ff'}}>Chunk Height City</div>
        <div style={{marginTop: 8, fontSize: 'clamp(2rem, 2vw, 2.7rem)', fontWeight: 700}}>Mock Viewer</div>

        <div style={{marginTop: 20, fontSize: 'clamp(1rem, 1vw, 1.12rem)', color: 'rgba(237, 244, 255, 0.72)'}}>Color mode</div>
        <div style={{display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap'}}>  {/*кнопки режимов*/}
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
        <div style={{display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap'}}>  {/*кнопки камеры*/}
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

        <div style={{marginTop: 22, fontSize: 'clamp(1rem, 1vw, 1.12rem)', color: 'rgba(237, 244, 255, 0.72)'}}>Selected chunk</div>
        <div style={{marginTop: 10, fontSize: 'clamp(1.4rem, 1.3vw, 1.75rem)', fontWeight: 700}}>{selectedChunk.chunk}</div>
        <div style={{marginTop: 12, display: 'grid', gap: 10, fontSize: 'clamp(1.05rem, 1.05vw, 1.18rem)'}}>
          <div>Biome: {selectedChunk.biome}</div>
          <div>State: {selectedChunk.stateLabel}</div>
          <div>Height: {selectedChunk.elevation}</div>
        </div>
      </div>
    </div>
  );
}

// React собирает компонент и передает deck.gl настройки сцены.
// DeckGL сам создает canvas и рисует все на нем.
// layers это список того, что надо нарисовать.
// Один слой это один способ рисовать данные.
// Например слой линий, слой точек, слой текста, слой 3d колонок.
// data это сами данные.
// get... функции говорят deck.gl, как из одной строки данных получить картинку.
// То есть React управляет интерфейсом, а deck.gl рисует данные.

// Схема:
// data = что рисовать
// layer = каким типом рисовать
// get... функции = как из объекта данных получить координаты, цвет, размер
// view state = откуда камера смотрит
// DeckGL = собирает все это и рисует на canvas
