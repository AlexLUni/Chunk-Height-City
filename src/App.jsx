import {useEffect, useState} from 'react'; //состояние и события для react controls
import {DeckGL} from '@deck.gl/react'; //основной компонент deck.gl
import {OrbitViewport} from '@deck.gl/core'; //нужен для ручной работы стрелок
import {INITIAL_CHUNKS, generateChunkGroups, normalizeChunkCount, normalizeSeedCount} from './mockChunks'; //стартовые чанки и генерация
import {ControlPanel} from './components/control-panel/ControlPanel'; //левая панель управления
import {HoverTooltip} from './components/hover-tooltip/HoverTooltip'; //tooltip по наведению
import {COLOR_MODES, DECK_CONTROLLER, INITIAL_VIEW_STATE, ORBIT_KEYBOARD_TRANSITION, ORBIT_VIEW} from './viewer/config'; //настройки viewer
import {getColorModeLegend} from './viewer/colors'; //легенда для активного режима
import {buildSceneGuides, getViewStateForChunks} from './viewer/scene-guides'; //сетка, оси и камера
import {createSceneLayers} from './viewer/create-scene-layers'; //собираем слои deck.gl

const INITIAL_CAMERA = getViewStateForChunks(INITIAL_CHUNKS, INITIAL_VIEW_STATE); //камера под стартовую сцену

function isTypingTarget(target) {
  return target instanceof HTMLElement && Boolean(target.closest('input, textarea, select, button, [contenteditable="true"]'));
}

export default function App() {
  const [isPanelOpen, setIsPanelOpen] = useState(true); //открыта ли панель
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

  const turnLeft = () => rotateCamera(12); //поворот камеры влево
  const turnRight = () => rotateCamera(-12); //поворот камеры вправо
  const tiltUp = () => tiltCamera(-6); //поднимаем камеру
  const tiltDown = () => tiltCamera(6); //опускаем камеру

  useEffect(() => {
    const panCamera = (offsetX, offsetY) => {
      setViewState((current) => {
        const viewport = new OrbitViewport({
          width: window.innerWidth,
          height: window.innerHeight,
          target: current.target,
          zoom: current.zoom,
          rotationOrbit: current.rotationOrbit,
          rotationX: current.rotationX
        });

        const center = viewport.project(current.target);
        const nextProps = viewport.panByPosition(current.target, [center[0] + offsetX, center[1] + offsetY]);

        return {
          ...current,
          ...nextProps,
          ...ORBIT_KEYBOARD_TRANSITION
        };
      });
    };

    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) {
        return;
      }

      switch (event.code) {
        case 'ArrowLeft':
        case 'KeyA':
          event.preventDefault();
          panCamera(50, 0); //влево по кнопке, а не наоборот
          break;
        case 'ArrowRight':
        case 'KeyD':
          event.preventDefault();
          panCamera(-50, 0); //вправо по кнопке, а не наоборот
          break;
        case 'ArrowUp':
        case 'KeyW':
          event.preventDefault();
          panCamera(0, 50); //вверх по кнопке, а не наоборот
          break;
        case 'ArrowDown':
        case 'KeyS':
          event.preventDefault();
          panCamera(0, -50); //вниз по кнопке, а не наоборот
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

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
          onRotateLeft={turnLeft}
          onRotateRight={turnRight}
          onTiltUp={tiltUp}
          onTiltDown={tiltDown}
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
