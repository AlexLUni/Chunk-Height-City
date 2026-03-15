import {COORDINATE_SYSTEM} from '@deck.gl/core'; //явно говорим про x y z
import {ColumnLayer, LineLayer, TextLayer} from '@deck.gl/layers'; //сетка, оси, подписи и чанки
import {getChunkColor, getChunkLineColor} from './colors'; //цвета сцены

export function createSceneLayers({
  chunks,
  guides,
  colorMode,
  selectedChunk,
  onSelectChunk,
  onHoverChunk
}) {
  return [
    new LineLayer({
      id: 'grid-layer', //сетка под чанками
      data: guides.gridLines,
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN,
      getSourcePosition: (d) => d.from,
      getTargetPosition: (d) => d.to,
      getColor: (d) => d.color,
      getWidth: (d) => d.width,
      widthUnits: 'pixels'
    }),
    new ColumnLayer({
      id: 'chunk-layer', //основной слой чанков
      data: chunks,
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN,
      diskResolution: 4, //делаем форму ближе к квадрату
      radius: 0.64, //чтобы квадрат почти заполнял ячейку
      angle: 45, //поворачиваем квадрат и убираем вид ромба
      elevationScale: 0.01, //сжимаем высоту чтобы сетка не распалась
      extruded: true, //включает 3d высоту
      pickable: true, //можно кликать по чанкам
      autoHighlight: true, //подсветка при наведении
      getPosition: (d) => [d.x, d.y], //берем чанк по x y
      getElevation: (d) => d.z, //z тут это высота чанка
      getFillColor: (d) => getChunkColor(d, colorMode), //цвет зависит от режима
      getLineColor: (d) => getChunkLineColor(d, selectedChunk), //выбранный чанк выделяем
      getLineWidth: 1,
      stroked: true, //включает обводку
      updateTriggers: {
        getFillColor: [colorMode],
        getLineColor: [selectedChunk?.chunk]
      }, //говорим deck.gl когда надо пересчитать цвета
      onHover: ({object, x, y}) => onHoverChunk(object ? {chunk: object, x, y} : null), //ховер для tooltip
      onClick: ({object}) => object && onSelectChunk(object) //клик выбирает чанк
    }),
    new LineLayer({
      id: 'axis-layer', //оси рисуем поверх сетки
      data: guides.axisLines,
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN,
      getSourcePosition: (d) => d.from,
      getTargetPosition: (d) => d.to,
      getColor: (d) => d.color,
      getWidth: (d) => d.width,
      widthUnits: 'pixels'
    }),
    new TextLayer({
      id: 'axis-label-layer', //подписи осей прямо в сцене
      data: guides.axisLabels,
      coordinateSystem: COORDINATE_SYSTEM.CARTESIAN,
      billboard: false,
      getPosition: (d) => d.position,
      getText: (d) => d.text,
      getColor: [237, 244, 255, 255],
      getSize: 18,
      getTextAnchor: 'middle',
      getAlignmentBaseline: 'center',
      sizeUnits: 'pixels'
    })
  ];
}
