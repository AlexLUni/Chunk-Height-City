import {DeckGL} from '@deck.gl/react'; //основной компонент deck.gl
import {ColumnLayer} from '@deck.gl/layers'; //слой для 3d колонок

const INITIAL_VIEW_STATE = {  //где начинается камера
  longitude: -122.41669,  //долгота
  latitude: 37.7853,  //широта
  zoom: 15.8,  //масштаб
  pitch: 48,  //наклон камеры
  bearing: 18  //поворот камеры
};
// Пока тут режим карты, поэтому не x y z, а долгота широта и zoom.

const DATA = [  //временные чанки для теста
  {chunk: '0:0', position: [-122.41712, 37.78572], elevation: 110, color: [82, 168, 255]},
  {chunk: '1:0', position: [-122.41669, 37.78572], elevation: 180, color: [122, 214, 255]},
  {chunk: '2:0', position: [-122.41626, 37.78572], elevation: 135, color: [245, 194, 92]},
  {chunk: '0:1', position: [-122.41712, 37.7853], elevation: 260, color: [64, 201, 145]},
  {chunk: '1:1', position: [-122.41669, 37.7853], elevation: 340, color: [108, 132, 255]},
  {chunk: '2:1', position: [-122.41626, 37.7853], elevation: 220, color: [255, 141, 107]},
  {chunk: '0:2', position: [-122.41712, 37.78488], elevation: 150, color: [112, 232, 189]},
  {chunk: '1:2', position: [-122.41669, 37.78488], elevation: 290, color: [255, 205, 107]},
  {chunk: '2:2', position: [-122.41626, 37.78488], elevation: 190, color: [111, 186, 255]}
];
// d ниже это один объект из массива DATA.

export default function App() {
  const layers = [  //сюда складываем слои
    new ColumnLayer({
      id: 'chunk-layer',  //название слоя
      data: DATA,  //данные для слоя
      diskResolution: 4,  //делаем форму ближе к квадрату
      radius: 18,  //ширина чанка
      extruded: true,  //включает 3d высоту
      pickable: true,  //позже пригодится для hover и click
      getPosition: (d) => d.position,  //где стоит чанк
      getElevation: (d) => d.elevation,  //какой высоты колонка
      getFillColor: (d) => d.color,  //цвет чанка
      getLineColor: [255, 255, 255],  //цвет обводки
      getLineWidth: 1,  //толщина обводки
      stroked: true  //включает обводку
    })
  ];
  // Массив потому что слоев может быть несколько.

  return (
    <div style={{position: 'fixed', inset: 0, background: 'linear-gradient(180deg, #091120 0%, #02050a 100%)'}}>  {/*контейнер на весь экран*/}
      <DeckGL
        initialViewState={INITIAL_VIEW_STATE}  //стартовая камера
        controller  //дает управление мышкой
        layers={layers}  //передаем слои в deck.gl
      />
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
