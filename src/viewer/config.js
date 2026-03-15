import {OrbitView} from '@deck.gl/core'; //3d view для нашей сцены

export const ORBIT_VIEW = new OrbitView(); //один view на всю сцену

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

export const DECK_CONTROLLER = {dragMode: 'rotate'}; //мышкой крутим сцену
