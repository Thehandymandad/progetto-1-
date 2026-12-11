// Pacchetto finestre desktop (per YouTube). Ogni modulo esporta un blocco; registralo qui.
//   window : finestra macOS 3D con un'app desktop animata (schermi in ./screens/)
//   laptop : portatile 3D che si apre e mostra uno schermo desktop
//   voice_command : la finestra della scena prima resta, sale un microfono e le parole dette diventano un comando
import win from './window.js';
import laptop from './laptop.js';
import voice_command from './voice_command.js';

export const DESKTOP = { window: win, laptop, voice_command };
