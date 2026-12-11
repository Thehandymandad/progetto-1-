// Registro degli schermi per il blocco "phone" (scenes.json: "app": "<nome>").
import whatsapp from './whatsapp.js';
import claude from './claude.js';
import { MORE } from './more/index.js';

export const SCREENS = { whatsapp, claude, ...MORE };
