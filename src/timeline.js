// The home page is one long scroll measured in screens (T = 1 means one screen height).
export const TL = { mugEnd: 4.6, clay: [5.1, 6.05, 7.0], glaze: 7.95, fire: [8.9, 9.85], kiln: 10.8, top: 11.3, descend: 12.3, stations: 13.3, step: 1.5, count: 5 };
TL.end = TL.stations + TL.step * (TL.count - 1) + 0.6;
TL.total = TL.end + 1; // spacer height in screens
export const stationT = (i) => TL.stations + i * TL.step;
