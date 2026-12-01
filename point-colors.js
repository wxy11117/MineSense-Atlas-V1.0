/* A continuous, stable colour scale shared by the illustrative scans. */
(() => {
  'use strict';
  const stops = ['#477fb4','#35978f','#9579b2','#c8875e'];
  const rgb = stops.map(hex => [1,3,5].map(start => parseInt(hex.slice(start,start+2),16)));
  const ramp = Array.from({length:128}, (_,index) => {
    const position = index / 127 * (rgb.length - 1);
    const left = Math.min(Math.floor(position), rgb.length - 2);
    const t = position - left;
    const mix = rgb[left].map((value,channel) => Math.round(value*(1-t) + rgb[left+1][channel]*t));
    return 'rgb(' + mix.join(',') + ')';
  });
  window.AtlasPointColor = fraction => ramp[Math.round(Math.min(1,Math.max(0,fraction))*127)];
  document.documentElement.style.setProperty('--point-gradient','linear-gradient(90deg,'+stops.join(',')+')');
})();
