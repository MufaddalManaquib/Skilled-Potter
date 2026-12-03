import React from 'react';
import { createRoot } from 'react-dom/client';
import frauncesN from '@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2?url';
import frauncesI from '@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2?url';
import young from '@fontsource/young-serif/files/young-serif-latin-400-normal.woff2?url';
import inst from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2?url';
import instI from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-italic.woff2?url';
import kufi from '@fontsource-variable/reem-kufi/files/reem-kufi-arabic-wght-normal.woff2?url';
import plex4 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2?url';
import plex6 from '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2?url';
import App from './App.jsx';
import { startSquircles } from './squircle.js';
import './styles.css';

const st = document.createElement('style');
st.textContent = `
@font-face{font-family:'Fraunces';src:url(${frauncesN}) format('woff2');font-weight:100 900;font-style:normal;font-display:swap}
@font-face{font-family:'Fraunces';src:url(${frauncesI}) format('woff2');font-weight:100 900;font-style:italic;font-display:swap}`;
st.textContent += `
@font-face{font-family:'Young Serif';src:url(${young}) format('woff2');font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:'Instrument Sans';src:url(${inst}) format('woff2');font-weight:400 700;font-style:normal;font-display:swap}
@font-face{font-family:'Instrument Sans';src:url(${instI}) format('woff2');font-weight:400 700;font-style:italic;font-display:swap}`;
st.textContent += `
@font-face{font-family:'Reem Kufi';src:url(${kufi}) format('woff2');font-weight:400 700;font-display:swap}
@font-face{font-family:'IBM Plex Sans Arabic';src:url(${plex4}) format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'IBM Plex Sans Arabic';src:url(${plex6}) format('woff2');font-weight:600 700;font-display:swap}`;
document.head.appendChild(st);

createRoot(document.getElementById('root')).render(<App />);
startSquircles();
