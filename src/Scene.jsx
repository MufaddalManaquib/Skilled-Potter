import React from 'react';

// Soft colour fields behind each mug: no shapes, only light. Each world is a handful of large,
// heavily feathered glows (sky, sun, water, sand, leaves...) that drift slowly.
// [x%, y%, size%, colour, opacity]
const WORLDS = {
  beach: { base: '#F7EDE6', glows: [[78, 16, 46, '#FFF2DA', 1], [20, 10, 60, '#F9DCD4', 0.9], [50, 58, 80, '#BFE3E4', 0.85], [30, 96, 70, '#F5E2C6', 1], [85, 88, 55, '#F8E6CF', 0.9]] },
  underwater: { base: '#CFE9EC', glows: [[30, 8, 60, '#EAF8F6', 0.95], [75, 30, 55, '#B5DFE2', 0.9], [20, 70, 60, '#9FD1D8', 0.8], [70, 100, 70, '#E9DCC8', 0.8], [90, 70, 40, '#F6C9CF', 0.5]] },
  tropic: { base: '#F8E4DC', glows: [[50, 46, 50, '#FFE9CB', 1], [15, 15, 55, '#F9D3D3', 0.9], [85, 12, 50, '#E9D6EF', 0.85], [50, 76, 70, '#BFE0E2', 0.75], [20, 98, 55, '#F4E1C2', 0.95]] },
  orchard: { base: '#F7EEE2', glows: [[80, 14, 45, '#FFF3DC', 1], [25, 18, 55, '#FBE4D8', 0.9], [20, 72, 60, '#D7EBC6', 0.9], [80, 78, 60, '#C9E3B6', 0.85], [55, 104, 70, '#E5F0D2', 0.9]] },
  desert: { base: '#F9E5D6', glows: [[62, 30, 50, '#FFF1D8', 1], [15, 15, 55, '#FAD8CB', 0.9], [30, 80, 70, '#F2D2B0', 0.9], [85, 90, 60, '#EDC6A2', 0.8], [90, 55, 35, '#DCE7CC', 0.5]] },
  jungle: { base: '#E8F2E6', glows: [[55, 22, 45, '#F6EEE0', 1], [85, 30, 40, '#E2D6EC', 0.7], [10, 80, 60, '#BFE0C2', 0.9], [90, 90, 60, '#B6DBB8', 0.85], [50, 104, 60, '#DCEBCF', 0.9]] },
  cosmos: { base: '#5A4E8E', glows: [[20, 10, 60, '#3E3872', 1], [80, 30, 45, '#8D7DC6', 0.9], [50, 70, 70, '#C9A9DA', 0.9], [50, 104, 70, '#F2CBDE', 1], [85, 20, 18, '#F7D2B6', 0.7]] },
  cliffs: { base: '#F2EAE3', glows: [[30, 15, 55, '#F7EFE8', 1], [80, 50, 50, '#C9DDE1', 0.8], [12, 60, 50, '#E6D0BB', 0.9], [60, 100, 70, '#E9DCCB', 1], [90, 85, 40, '#DCC6B2', 0.7]] },
  garden: { base: '#F7E9EF', glows: [[15, 12, 50, '#FBD9E6', 1], [85, 22, 45, '#FCE3EC', 0.9], [50, 50, 50, '#FFF6F8', 0.8], [30, 96, 60, '#D3ECE3', 0.9], [85, 92, 55, '#C5E6DA', 0.85]] },
  meadow: { base: '#EEF0F8', glows: [[78, 18, 45, '#FFF6E2', 0.9], [20, 14, 55, '#E2E6FA', 1], [25, 85, 60, '#D6E9D1', 0.9], [75, 95, 60, '#C9DDF2', 0.8], [55, 70, 40, '#B9C6EE', 0.45]] },
  pond: { base: '#F5F3E4', glows: [[25, 15, 50, '#FFF6DA', 1], [80, 25, 50, '#EEF3E2', 0.9], [50, 85, 70, '#C3DFE4', 0.85], [10, 90, 40, '#CFE3B9', 0.85], [92, 88, 40, '#D7E8BD', 0.85]] },
  library: { base: '#EEE7F1', glows: [[72, 22, 45, '#FFF6E8', 1], [15, 30, 50, '#F3D7E2', 0.7], [30, 70, 50, '#D9E3F4', 0.7], [80, 80, 50, '#E7DDF0', 0.9], [50, 104, 70, '#EAD9C8', 0.9]] },
};

export function worldStyle(scene) {
  const w = WORLDS[scene] || WORLDS.orchard;
  return {
    backgroundColor: w.base,
    backgroundImage: w.glows.map(([x, y, s, c, o]) => {
      const a = Math.round(o * 255).toString(16).padStart(2, '0');
      return `radial-gradient(${s}vmax ${s}vmax at ${x}% ${y}%, ${c}${a} 0%, ${c}${Math.round(o * 120).toString(16).padStart(2, '0')} 38%, ${c}00 72%)`;
    }).join(','),
  };
}

export default function Scene({ mug, className = '' }) {
  return <div className={'scene ' + className} style={worldStyle(mug.scene)} aria-hidden><i className="scene__drift" style={worldStyle(mug.scene)} /></div>;
}
