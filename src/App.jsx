import {useState} from 'react'; //состояние для react controls
import {DeckGL} from '@deck.gl/react'; //основной компонент deck.gl
import {INITIAL_CHUNKS, generateChunkGroups, normalizeChunkCount, normalizeSeedCount} from './mockChunks'; //стартовые чанки и генерация
import {ControlPanel} from './components/control-panel/ControlPanel'; //левая панель управления
import {HoverTooltip} from './components/hover-tooltip/HoverTooltip'; //tooltip по наведению
import {COLOR_MODES, DECK_CONTROLLER, INITIAL_VIEW_STATE, ORBIT_VIEW} from './viewer/config'; //настройки viewer
import {getColorModeLegend} from './viewer/colors'; //легенда для активного режима
import {buildSceneGuides, getViewStateForChunks} from './viewer/scene-guides'; //сетка, оси и камера
import {createSceneLayers} from './viewer/create-scene-layers'; //собираем слои deck.gl

const INITIAL_CAMERA = getViewStateForChunks(INITIAL_CHUNKS, INITIAL_VIEW_STATE); //камера под стартовую сцену

export default function App() {
  const [isPanelOpen, setIsPanelOpen] = useState(false); //открыта ли панель
  const [chunks, setChunks] = useState(INITIAL_CHUNKS); //текущий массив чанков
  const [colorMode, setColorMode] = useState('biome'); //текущий режим цвета
  const [selectedChunk, setSelectedChunk] = useState(INITIAL_CHUNKS[4]); //выбранный чанк
  const [hoveredChunk, setHoveredChunk] = useState(null); //что сейчас под курсором
  const [chunkCount, setChunkCount] = useState(String(INITIAL_CHUNKS.length)); //сколько чанков хотим сгенерировать
  const [seedCount, setSeedCount] = useState('1'); //сколько стартовых групп хотим
  const [viewState, setViewState] = useState(INITIAL_CAMERA); //состояние камеры

  const sceneGuides = buildSceneGuides(chunks); //подсказки для текущей сцены
  const legendItems = getColorModeLegend(colorMode); //легенда для текущего режима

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
    setViewState(getViewStateForChunks(chunks, INITIAL_VIEW_STATE));
  };

  const handleGenerateChunks = () => { //делаем новый набор соседних групп
    const normalizedCount = normalizeChunkCount(chunkCount);
    const normalizedSeedCount = normalizeSeedCount(seedCount, normalizedCount);
    const nextChunks = generateChunkGroups(normalizedCount, normalizedSeedCount);

    setChunkCount(String(normalizedCount));
    setSeedCount(String(normalizedSeedCount));
    setChunks(nextChunks);
    setSelectedChunk(nextChunks[Math.floor(nextChunks.length / 2)] || nextChunks[0]);
    setHoveredChunk(null);
    setViewState(getViewStateForChunks(nextChunks, INITIAL_VIEW_STATE));
  };

  const layers = createSceneLayers({
    chunks,
    guides: sceneGuides,
    colorMode,
    selectedChunk,
    onSelectChunk: setSelectedChunk,
    onHoverChunk: setHoveredChunk
  }); //сюда складываем слои

  return (
    <div className="app-shell"> {/*контейнер на весь экран*/}
      <DeckGL
        views={ORBIT_VIEW} //включаем обычный 3d view вместо карты
        viewState={viewState} //текущее состояние камеры
        onViewStateChange={({viewState: nextViewState}) => setViewState(nextViewState)} //обновляем камеру после мышки
        controller={DECK_CONTROLLER} //мышкой крутим сцену
        layers={layers} //передаем слои в deck.gl
      />

      {isPanelOpen ? (
        <ControlPanel
          colorMode={colorMode}
          colorModes={COLOR_MODES}
          legendItems={legendItems}
          onColorModeChange={setColorMode}
          onRotateLeft={() => rotateCamera(-12)}
          onRotateRight={() => rotateCamera(12)}
          onTiltUp={() => tiltCamera(6)}
          onTiltDown={() => tiltCamera(-6)}
          onResetCamera={resetCamera}
          chunkCount={chunkCount}
          onChunkCountChange={setChunkCount}
          seedCount={seedCount}
          onSeedCountChange={setSeedCount}
          onGenerateChunks={handleGenerateChunks}
          onHide={() => setIsPanelOpen(false)}
          selectedChunk={selectedChunk}
        />
      ) : (
        <button
          type="button"
          className="control-panel-toggle"
          onClick={() => setIsPanelOpen(true)}
        >
          Menu
        </button>
      )}

      <HoverTooltip hoveredChunk={hoveredChunk} />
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
