import type { Prompt } from './types';
import ANKLAGEN_x_1 from './more/ANKLAGEN.x-1';
import AUFTRAEGE_x_1 from './more/AUFTRAEGE.x-1';

/** Geheimauftrag: heimliche Mission für den Abend. {p2}/{p3} = andere Spieler. */
export const AUFTRAEGE: Prompt[] = [
  // ---------- Stufe 1 ----------
  { t: 'Bring {p2} dazu, das Wort „Banane“ zu sagen.', l: 1 },
  { t: 'Bau das Wort „Schnabeltier“ ganz natürlich in ein Gespräch ein.', l: 1 },
  { t: 'Bring {p2} dazu, deinen Namen zu sagen – dreimal.', l: 1 },
  { t: 'Gähne so lange unauffällig, bis mindestens zwei andere mitgähnen.', l: 1 },
  { t: 'Lass dir von {p2} etwas bringen (Glas, Chips, Handy …).', l: 1 },
  { t: 'Summe ein Lied, bis jemand mitsummt oder es erkennt.', l: 1 },
  { t: 'Beginne einen Satz mit „Wie schon Goethe sagte …“ und erfinde ein Zitat.', l: 1 },
  { t: 'Mach eine Minute lang jede Bewegung von {p2} unauffällig nach.', l: 1 },
  { t: 'Bring die Runde dazu, über Pinguine zu reden.', l: 1 },
  { t: 'Bring {p2} dazu, dir ein Kompliment zu machen.', l: 1 },
  { t: 'Stell {p2} drei Fragen hintereinander, ohne selbst etwas zu erzählen.', l: 1 },
  { t: 'Sag bei den nächsten drei Antworten von {p2} „Interessant, erzähl mehr!“', l: 1 },
  { t: 'Bring {p2} und {p3} dazu, gleichzeitig zu lachen.', l: 1 },
  { t: 'Gib {p2} ein High Five, ohne dass es einen Grund dafür gibt.', l: 1 },
  { t: 'Sitz zwei Minuten lang auf dem Platz von {p2}.', l: 1 },
  // ---------- Stufe 2 ----------
  { t: 'Bring {p2} dazu, mit dir anzustoßen – dreimal in fünf Minuten.', l: 2 },
  { t: 'Bring {p2} und {p3} dazu, gleichzeitig zu trinken.', l: 2 },
  { t: 'Erzähl eine erfundene Anekdote über {p2} und bring jemanden dazu, sie zu glauben.', l: 2 },
  { t: 'Bring {p2} dazu, ein Selfie mit dir zu machen.', l: 2 },
  { t: 'Rede fünf Minuten lang mit leichtem Akzent – ohne dass jemand fragt, warum.', l: 2 },
  { t: 'Bring jemanden dazu, ein Lied anzustimmen.', l: 2 },
  { t: 'Tausch heimlich dein Glas mit dem von {p2}.', l: 2 },
  { t: 'Bring {p2} dazu, aufzustehen und sich wieder hinzusetzen.', l: 2 },
  // ---------- Stufe 3 ----------
  { t: 'Bring {p2} dazu, mit dir auf Ex zu trinken.', l: 3 },
  { t: 'Mach {p2} eine ehrliche Liebeserklärung – getarnt als Witz.', l: 3 },
  { t: 'Bring die ganze Runde dazu, gemeinsam „Prost“ zu rufen.', l: 3 },
  { t: 'Halte zehn Sekunden Händchen mit {p2} – ohne eine Erklärung.', l: 3 },
  { t: 'Bring {p2} dazu, dir ein peinliches Geheimnis zu erzählen.', l: 3 },
  ...AUFTRAEGE_x_1,
];

/** Gaudi-Gericht: absurde Anklagen. {p} = angeklagte Person. */
export const ANKLAGEN: Prompt[] = [
  { t: '{p} hat das letzte Stück Pizza gegessen und es danach geleugnet.', l: 1 },
  { t: '{p} schickt Sprachnachrichten, die länger als drei Minuten sind.', l: 1 },
  { t: '{p} schließt auf jedem Gruppenfoto die Augen – absichtlich.', l: 1 },
  { t: '{p} legt Ananas auf Pizza und ist auch noch stolz darauf.', l: 1 },
  { t: '{p} sagt „Ich bin in 5 Minuten da“ und ist noch nicht mal geduscht.', l: 1 },
  { t: '{p} stellt leere Packungen zurück in den Kühlschrank.', l: 1 },
  { t: '{p} klatscht, wenn das Flugzeug landet.', l: 1 },
  { t: '{p} spoilert Serien, ohne mit der Wimper zu zucken.', l: 1 },
  { t: '{p} hat heute schon mindestens einmal heimlich aufs Handy geschaut, während jemand geredet hat.', l: 1 },
  { t: '{p} drückt im Lift mehrmals auf den Knopf, als ob es dann schneller geht.', l: 1 },
  { t: '{p} hat einen geheimen Lieblingsmenschen in dieser Runde.', l: 1 },
  { t: '{p} singt im Auto lauter als das Radio.', l: 1 },
  { t: '{p} hat den Dresscode heute eindeutig nicht verstanden.', l: 2 },
  { t: '{p} hat schon mal das Geschenk von jemandem hier weiterverschenkt.', l: 2 },
  { t: '{p} stalkt Ex-Partner auf Social Media – mindestens einmal im Monat.', l: 2 },
  { t: '{p} hat heute Abend schon mit mindestens einer Person geflirtet.', l: 2 },
  { t: '{p} tanzt nur, um gesehen zu werden.', l: 2 },
  { t: '{p} hat ein Getränk getrunken, das nicht {p}s eigenes war.', l: 2 },
  { t: '{p} lacht über Witze, die {p} gar nicht verstanden hat.', l: 2 },
  { t: '{p} ist schuld daran, dass die letzte Party so eskaliert ist.', l: 3 },
  { t: '{p} hat schon mal jemanden aus dieser Runde geküsst – oder wollte es.', l: 3 },
  { t: '{p} hat bei der letzten Feier ein Blackout gehabt und tut so, als wäre nichts gewesen.', l: 3 },
  { t: '{p} hat heimlich einen Crush auf jemanden hier.', l: 3 },
  ...ANKLAGEN_x_1,
];

/** Strafen bei Schuldspruch. {p} = verurteilt, {p2} = Anklage. */
export const URTEILE: string[] = [
  '{p} nimmt {s:3}.',
  '{p} nimmt {s:2} und entschuldigt sich feierlich bei der Runde.',
  '{p} redet bis zur nächsten Verhandlung nur noch im Flüsterton.',
  '{p} trägt ein Gedicht über die eigene Tat vor – vier Zeilen, gereimt.',
  '{p2} darf {p} eine Pflicht-Aufgabe geben.',
  '{p} muss bis zur nächsten Verhandlung alle mit „Euer Ehren“ ansprechen. Jeder Fehler: {s:1}.',
  '{p} kniet nieder und bittet {p2} um Vergebung. Danach {s:1}.',
  'Sozialdienst: {p} holt für alle frische Getränke.',
  '{p} nimmt {ex}. Das Urteil ist endgültig.',
];

/** Kennst du mich? Zahl-Fragen an eine Person. b = Beweis möglich (Handy zeigen). */
export interface ZahlFrage extends Prompt {
  b?: boolean;
}

export const ZAHL_FRAGEN: ZahlFrage[] = [
  { t: 'Wie viel Prozent Akku hat {p}s Handy gerade?', l: 1, b: true },
  { t: 'Wie viele ungelesene Nachrichten hat {p} gerade am Handy?', l: 1, b: true },
  { t: 'Wie viele Apps hat {p} am Handy?', l: 1, b: true },
  { t: 'Wie viele Fotos sind in {p}s Galerie?', l: 1, b: true },
  { t: 'Wie viele Paar Schuhe besitzt {p}?', l: 1 },
  { t: 'Wie viele Länder hat {p} schon bereist?', l: 1 },
  { t: 'Wie viele Stunden hat {p} letzte Nacht geschlafen?', l: 1 },
  { t: 'Wie viele Tassen Kaffee trinkt {p} an einem normalen Tag?', l: 1 },
  { t: 'Um wie viel Uhr (volle Stunde) ist {p} gestern ins Bett gegangen?', l: 1 },
  { t: 'Wie viele Geschwister, Cousins und Cousinen hat {p} zusammen?', l: 1 },
  { t: 'Wie viele Minuten braucht {p} morgens im Bad?', l: 1 },
  { t: 'Wie viele Kontakte hat {p} im Handy?', l: 1, b: true },
  { t: 'Auf einer Skala von 0 bis 10: Wie gut kann {p} kochen?', l: 1 },
  { t: 'Wie viele Serien schaut {p} gerade gleichzeitig?', l: 1 },
  { t: 'Wie viele Bildschirmzeit-Stunden hatte {p} gestern?', l: 2, b: true },
  { t: 'Wie viele WhatsApp-Gruppen hat {p}?', l: 2, b: true },
  { t: 'Wie oft war {p} in den letzten 12 Monaten richtig betrunken?', l: 2 },
  { t: 'Auf einer Skala von 0 bis 10: Wie verliebt ist {p} gerade?', l: 2 },
  { t: 'Wie viele Leute aus dieser Runde hat {p} schon mal angeschwindelt?', l: 2 },
  { t: 'Wie alt war {p} beim ersten Kuss?', l: 2 },
  { t: 'Wie viele Dates hatte {p} im letzten Jahr?', l: 3 },
  { t: 'Wie viele Ex-Partner hat {p}?', l: 3 },
  { t: 'Wie viele Leute hier würde {p} küssen, wenn niemand es erfährt?', l: 3 },
  { t: 'Auf einer Skala von 0 bis 10: Wie peinlich war {p}s schlimmster Rausch?', l: 3 },
];

/** Experten-Runde: absurde Vortragsthemen. */
export const EXPERTEN_THEMEN: string[] = [
  'Die geheimen Paarungsrituale von Gartenzwergen',
  'Warum Socken in der Waschmaschine verschwinden',
  'Die Geschichte des Kaiserschmarrns von der Steinzeit bis heute',
  'Wie man einer Taube das Schachspielen beibringt',
  'Die unterschätzte Kampfkunst des Schuhplattelns',
  'Warum Montage wissenschaftlich gesehen länger dauern',
  'Die richtige Atemtechnik beim Bieröffnen',
  'Wirtschaftliche Folgen eines weltweiten Leberkäse-Mangels',
  'Die Psychologie von Leuten, die im Kino rascheln',
  'Wie Katzen heimlich das Internet regieren',
  'Die perfekte Strategie für ein Buffet mit 40 Leuten',
  'Warum der Wackeldackel ein Kulturgut ist',
  'Erste Hilfe bei akutem Ohrwurm',
  'Die Kunst, auf einer Party unauffällig zu gehen',
  'Der Einfluss des Mondes auf Gruppenchats',
  'Wie man im Lift richtig Smalltalk führt',
  'Sind Gummibärchen Wirbeltiere?',
  'Die dunkle Seite der Sauna-Aufgüsse',
  'Warum Erwachsene Bällebäder brauchen',
  'Fortgeschrittenes Après-Ski für Einsteiger',
  'Die Rolle des Kühlschranks bei nächtlichen Entscheidungen',
  'Wie man ein Fondue diplomatisch teilt',
  'Die Zukunft der Brieftaube im 5G-Zeitalter',
  'Warum Tupperware-Deckel nie passen – eine Verschwörung',
];

/** Geschichten-Kette: Startsätze. */
export const STORY_STARTS: string[] = [
  'Es war einmal ein Hausmeister, der eines Morgens einen Drachen im Keller fand …',
  'Als die Oma zum ersten Mal Technoparty sagte, ahnte noch niemand …',
  'Mitten in der Nacht klingelte es an der Tür, und draußen stand ein Pinguin mit Koffer …',
  'Der Bürgermeister von Hintertupfing hatte einen genialen Plan …',
  'Auf der Skihütte ging plötzlich das Licht aus …',
  'Das Navi sagte: „In 300 Metern links abbiegen – in eine andere Dimension.“ …',
  'Beim Grillen fand jemand eine Flaschenpost im Ketchup …',
  'Am ersten Arbeitstag als Astronaut passierte gleich ein Missgeschick …',
  'Die Katze des Nachbarn konnte seit gestern sprechen, und sie hatte Forderungen …',
  'Der Kühlschrank öffnete sich von selbst und eine Stimme sagte …',
];
