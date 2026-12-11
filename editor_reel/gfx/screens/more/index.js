// Pacchetto schermi telefono aggiuntivi (scenes.json: "block":"phone", "app":"<nome>").
// Ogni modulo esporta uno schermo { name, dark, accent, prepare?, draw }; registralo qui.
import ai_chat from './ai_chat.js';
import bank from './bank.js';
import calendar from './calendar.js';
import gmail from './gmail.js';
import home from './home.js';
import imessage from './imessage.js';
import instagram_dm from './instagram_dm.js';
import lockscreen from './lockscreen.js';
import maps from './maps.js';
import notes from './notes.js';
import search from './search.js';
import settings from './settings.js';
import shop from './shop.js';
import slack from './slack.js';
import telegram from './telegram.js';
import youtube_app from './youtube_app.js';

export const MORE = { ai_chat, bank, calendar, gmail, home, imessage, instagram_dm, lockscreen, maps, notes, search, settings, shop, slack, telegram, youtube_app };
