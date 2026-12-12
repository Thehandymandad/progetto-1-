// Registro dei blocchi. Per aggiungerne uno: crea il file (vedi LIBRERIA.md) e registralo nel suo pacchetto.
import phone from './phone.js';
import badge from './badge.js';
import app_link from './app_link.js';
import sheet from './sheet.js';
import { DESKTOP } from './desktop/index.js';
import { INFO } from './info/index.js';
import { DATA } from './data/index.js';
import { TAVOLA } from './tavola/index.js';

export const BLOCKS = { phone, badge, app_link, sheet, ...DESKTOP, ...INFO, ...DATA, ...TAVOLA };
