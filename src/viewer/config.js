import {LinearInterpolator, OrbitView} from '@deck.gl/core'; //3d view и плавные переходы

export const ORBIT_VIEW = new OrbitView(); //один view на всю сцену
export const ORBIT_KEYBOARD_TRANSITION = { //такая же плавность, как у OrbitController
  transitionDuration: 300,
  transitionInterpolator: new LinearInterpolator({
    transitionProps: {
      compare: ['target', 'zoom', 'rotationX', 'rotationOrbit'],
      required: ['target', 'zoom']
    }
  })
};

export const INITIAL_VIEW_STATE = { //старт камеры
  target: [1, 1, 0],
  zoom: 6.1,
  rotationOrbit: 30,
  rotationX: 58
};

export const COLOR_MODES = [ //режимы окраски чанков
  {id: 'biome', label: 'Biome'},
  {id: 'neighbors', label: 'Neighbors'},
  {id: 'height', label: 'Height'}
];

export const DECK_CONTROLLER = {dragMode: 'rotate', keyboard: false}; //мышкой крутим сцену, клавиши обрабатываем сами
