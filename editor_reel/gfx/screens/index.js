// Registro degli schermi per telefono. Per aggiungerne uno: crea screens/nome.js e aggiungilo qui.
import whatsapp from './whatsapp.js';
import claude from './claude.js';

export const SCREENS = { whatsapp, claude };
export function addScreens(mods) { for (const m of mods) SCREENS[m.name] = m; }
