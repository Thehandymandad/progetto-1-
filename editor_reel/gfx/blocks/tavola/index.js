// Pacchetto TAVOLA: grafica editoriale e tipografica che si costruisce a strati sulle parole (vedi STILE.md §2-3).
// Ogni modulo esporta un blocco; registralo qui. I tipi di contenuto della tavola stanno in _items.js.
import tavola from './tavola.js';
import impatto from './impatto.js';
import titolo_cinema from './titolo_cinema.js';

export const TAVOLA = { tavola, impatto, titolo_cinema };
