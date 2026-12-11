// Pacchetto finestre desktop (per YouTube). Ogni modulo esporta un blocco; registralo qui.
//   window : finestra macOS 3D con un'app desktop animata (schermi in ./screens/)
//   laptop : portatile 3D che si apre e mostra uno schermo desktop
import win from './window.js';
import laptop from './laptop.js';

export const DESKTOP = { window: win, laptop };
