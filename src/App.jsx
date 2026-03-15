import {useState} from 'react'; //состояние для react controls
import {DeckGL} from '@deck.gl/react'; //основной компонент deck.gl
import {CHUNKS} from './mockChunks'; //временные чанки вынесли отдельно
import {ControlPanel} from './components/control-panel/ControlPanel'; //левая панель управления
import {HoverTooltip} from './components/hover-tooltip/HoverTooltip'; //tooltip по наведению
import {COLOR_MODES, DECK_CONTROLLER, INITIAL_VIEW_STATE, ORBIT_VIEW} from './viewer/config'; //настройки viewer
import {buildSceneGuides} from './viewer/scene-guides'; //сетка и оси
import {createSceneLayers} from './viewer/create-scene-layers'; //собираем слои deck.gl

const SCENE_GUIDES = buildSceneGuides(CHUNKS); //подсказки сцены считаем один раз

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

  const layers = createSceneLayers({
    chunks: CHUNKS,
    guides: SCENE_GUIDES,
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

      <ControlPanel
        colorMode={colorMode}
        colorModes={COLOR_MODES}
        onColorModeChange={setColorMode}
        onRotateLeft={() => rotateCamera(-12)}
        onRotateRight={() => rotateCamera(12)}
        onTiltUp={() => tiltCamera(6)}
        onTiltDown={() => tiltCamera(-6)}
        onResetCamera={resetCamera}
        selectedChunk={selectedChunk}
      />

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
