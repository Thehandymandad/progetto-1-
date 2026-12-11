// Registro degli schermi desktop (blocchi "window" e "laptop": "app": "<nome>").
// Interfaccia come gli schermi telefono: { name, dark, accent, tb?, defaults?, prepare?(c,s,r,st), draw(x,w,h,t,st),
//   bar?(x,w,tb,t,st), targets?(w,h,st,t) -> {nome:[x,y]}, click?(st) -> {to,t}, focus? }
import browser from './browser.js';
import sheet from './sheet.js';
import doc from './doc.js';
import code from './code.js';
import terminal from './terminal.js';
import mail from './mail.js';
import chat from './chat.js';
import notion from './notion.js';
import kanban from './kanban.js';
import dashboard from './dashboard.js';
import calendar from './calendar.js';
import files from './files.js';
import automation from './automation.js';
import ai_desktop from './ai_desktop.js';

export const DESK_SCREENS = { browser, sheet, doc, code, terminal, mail, chat, notion, kanban,
  dashboard, calendar, files, automation, ai_desktop };
