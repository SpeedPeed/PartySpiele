import type { Prompt } from './types';

/** Jahresrückblick: „Wer hat 2026 …“ – auf drei zeigen alle auf eine Person. */
export const RUECKBLICK: Prompt[] = [
  { t: 'am öftesten „Ich bin gleich da“ geschrieben und lag noch im Bett', l: 1 },
  { t: 'am meisten Geld für völligen Blödsinn ausgegeben', l: 1 },
  { t: 'die schlechteste Frisur gehabt', l: 1 },
  { t: 'am häufigsten das Handy gesucht, während es in der Hand war', l: 1 },
  { t: 'ein Fitnessstudio-Abo bezahlt und es nur von außen gesehen', l: 1 },
  { t: 'die meisten Dinge angefangen und nichts davon fertig gemacht', l: 1 },
  { t: 'am lautesten geschnarcht', l: 1 },
  { t: 'am meisten Döner gegessen', l: 1 },
  { t: 'die dümmste Verletzung geschafft', l: 1 },
  { t: 'am öftesten recht gehabt und es allen unter die Nase gerieben', l: 1 },
  { t: 'die unnötigste Diskussion angefangen', l: 1 },
  { t: 'am meisten KI für sich arbeiten lassen und so getan, als wäre es Eigenleistung', l: 1 },
  { t: 'die beste Ausrede des Jahres geliefert', l: 1 },
  { t: 'eine Nachricht drei Monate später mit „Sorry, erst jetzt gesehen“ beantwortet', l: 1 },
  { t: 'die Vorsätze vom letzten Silvester am schnellsten gebrochen', l: 1 },
  { t: 'am öftesten verschlafen', l: 1 },
  { t: 'den spektakulärsten Sturz auf der Skipiste hingelegt', l: 1 },
  { t: 'am meisten über das Wetter geschimpft und trotzdem keine Jacke mitgenommen', l: 1 },
  { t: 'der falschen Person die falsche Nachricht geschickt', l: 2 },
  { t: 'den peinlichsten Flirtversuch hingelegt', l: 2 },
  { t: 'auf einer Party am schlechtesten getanzt und sich dabei großartig gefühlt', l: 2 },
  { t: 'am öftesten „Nur ein Bier“ gesagt', l: 2 },
  { t: 'die schlimmste Sprachnachricht um 4 Uhr früh verschickt', l: 2 },
  { t: 'am schnellsten Leute kennengelernt und die Namen noch schneller vergessen', l: 2 },
  { t: 'jemanden gestalkt und dabei aus Versehen ein uraltes Foto geliked', l: 2 },
  { t: 'das fragwürdigste Date gehabt', l: 2 },
  { t: 'die Chefin, den Chef oder Lehrkräfte am elegantesten angelogen', l: 2 },
  { t: 'eine Party verlassen, ohne sich zu verabschieden, und am nächsten Tag so getan, als wäre nichts gewesen', l: 2 },
  { t: 'den Heimweg gefunden, ohne sich daran zu erinnern', l: 3 },
  { t: 'eine Geschichte erlebt, die heute noch niemand kennt – jetzt wäre der Moment', l: 3 },
  { t: 'dem oder der Ex geschrieben und es sofort bereut', l: 3 },
  { t: 'an einem Ort geschlafen, der eindeutig kein Schlafplatz ist', l: 3 },
  { t: 'etwas im Chat gelöscht, bevor es alle lesen konnten – was stand da?', l: 3 },
  { t: 'die meisten Leute geküsst', l: 3 },
  { t: 'die unpassendste Nachricht in den Familien-Chat geschickt', l: 4 },
  { t: 'das unvernünftigste Abenteuer gehabt und würde es sofort wieder tun', l: 4 },
];

/** Vorsätze fürs neue Jahr. {p} bekommt den Vorsatz, {p2} überwacht ihn. */
export const VORSAETZE: string[] = [
  '{p} beantwortet 2027 jede Nachricht innerhalb von 5 Minuten. {p2} testet das ab morgen um 7 Uhr.',
  '{p} lernt 2027 jodeln. Die erste Probestunde ist jetzt.',
  '{p} grüßt 2027 jede Kuh mit Vornamen.',
  '{p} macht 2027 mehr Sport. Zehn Kniebeugen, sofort. {p2} zählt mit.',
  '{p} sagt 2027 nie wieder „passt schon“, wenn nichts passt.',
  '{p} schickt {p2} 2027 an jedem Monatsersten ein Selfie ohne Erklärung.',
  '{p} wird 2027 berühmt. Die Runde entscheidet jetzt, wofür.',
  '{p} zahlt 2027 die erste Pizza. Alle hier sind Zeugen.',
  '{p} benutzt 2027 Einkaufswagen nur noch mit Motorgeräusch.',
  '{p} kommt 2027 einmal pünktlich. Ein einziges Mal. {p2} führt Protokoll.',
  '{p} hört 2027 auf, Pflanzen umzubringen. Eine Schweigeminute für die Opfer von 2026.',
  '{p} redet 2027 mehr über Gefühle. Bitte jetzt eines nennen, das nicht „Hunger“ ist.',
  '{p} nimmt 2027 nur noch den Lift, wenn jemand Musik dazu summt.',
  '{p} gründet 2027 eine Band mit {p2}. Bandname und erster Hit: jetzt.',
  '{p} isst 2027 gesünder. Ab morgen. Heute gibt es dafür noch einmal Chips.',
  '{p} verlässt 2027 Partys rechtzeitig. Niemand hier glaubt das.',
  '{p} trägt 2027 Socken, die zusammenpassen. Sockenkontrolle, sofort!',
  '{p} schreibt 2027 ein Buch über {p2}. Titel und erster Satz bitte.',
  '{p} übernimmt 2027 Verantwortung. Als Erstes für diese Getränkerunde.',
  '{p} hört 2027 auf {p2}. Die erste Anweisung gilt ab jetzt.',
];

/** Chaos-Alarm: Kommandos, die mitten im Abend losgehen. */
export const ALARME: Prompt[] = [
  { t: 'EINFRIEREN! Wer sich zuerst bewegt, nimmt {s:2}.', l: 1 },
  { t: 'LAVA! Alle Füße vom Boden. Die letzte Person nimmt {s:2}.', l: 1 },
  { t: 'WASSERPAUSE! Alle trinken ein Glas Wasser. Keine Ausnahmen, keine Diskussion.', l: 1 },
  { t: 'WASSER-ALARM! {p} bringt allen ein Glas Wasser. Alle trinken es aus.', l: 1 },
  { t: 'FLUGZEUG! Alle nehmen die Notfallhaltung ein. {p} macht die Durchsage.', l: 1 },
  { t: 'PLATZTAUSCH! Alle wechseln den Sitzplatz. Wer übrig bleibt, nimmt {s:2}.', l: 1 },
  { t: 'STATUE! {p} ist ein Denkmal. {p2} hält die Enthüllungsrede.', l: 1 },
  { t: 'ZEITLUPE! Alle bewegen sich und reden 30 Sekunden in Zeitlupe.', l: 1 },
  { t: 'WELLE! La Ola durch die Runde, dreimal. Wer sie bricht, nimmt {s:1}.', l: 1 },
  { t: 'PAPARAZZI! {p} ist ein Superstar. Alle anderen brauchen sofort ein Foto.', l: 1 },
  { t: 'NACHRICHTEN! {p} moderiert live, was in den letzten 5 Minuten hier passiert ist.', l: 1 },
  { t: 'TIERSTIMMEN! Alle machen gleichzeitig ein Tier nach. Gleiches Tier = {s:1}.', l: 1 },
  { t: 'LINKS! Bis zum nächsten Alarm trinken alle nur mit der linken Hand. Verstoß: {s:1}.', l: 1 },
  { t: 'STILLE! Eine Minute redet niemand. Wer lacht oder spricht, nimmt {s:2}.', l: 1 },
  { t: 'HYMNE! Alle stehen auf. {p} erfindet die Nationalhymne dieser Wohnung.', l: 1 },
  { t: 'STECKBRIEF! {p} schließt die Augen und beschreibt, was {p2} heute trägt. Pro Fehler {s:1}.', l: 1 },
  { t: 'RÜCKRUF! Alle nennen gleichzeitig den Namen der Person, die zuletzt aufs Klo ging. Diese Person nimmt {s:1}.', l: 1 },
  { t: 'FLASHMOB! {p} startet einen Tanz, alle tanzen 20 Sekunden exakt nach.', l: 2 },
  { t: 'ERBSCHAFT! {p} darf einer Person das Getränk wegnehmen und gegen das eigene tauschen.', l: 2 },
  { t: 'AKKU-KONTROLLE! Handys raus. Wer am wenigsten Akku hat, nimmt {s:2}.', l: 2 },
  { t: 'LIEBESFILM! {p} und {p2} spielen den Abschied am Bahnhof. Ohne Zug, mit Tränen.', l: 2 },
  { t: 'VERHÖR! {p} beantwortet 30 Sekunden lang jede Frage nur mit „Das war {p2}“.', l: 2 },
  { t: 'GEHEIMBUND! {p} und {p2} erfinden in 20 Sekunden einen Handschlag mit fünf Teilen.', l: 2 },
  { t: 'TRINKBEFEHL! Alle, die heute schon jemandem ins Wort gefallen sind, nehmen {s:2}. Ja, auch du.', l: 2 },
  { t: 'GALERIE! {p} zeigt das letzte Foto am Handy oder nimmt {s:3}.', l: 3 },
  { t: 'EHRLICHKEIT! {p} sagt {p2} etwas Nettes und etwas Hartes. Beides ernst gemeint.', l: 3 },
  { t: 'STATUS! {p} schickt {p2} die peinlichste Nachricht des Abends oder nimmt {s:3}.', l: 3 },
];

/** Gaudi-Zeitung: fragen = was die Runde blind einträgt, {0} … {4} = Antworten. */
export interface Artikel {
  titel: string;
  text: string;
  fragen: string[];
}

export const ARTIKEL: Artikel[] = [
  {
    titel: '{p} heiratet {0}',
    text: 'Die Trauung fand {1} statt. Statt Ringen tauschte das Paar {2}. {p2} weinte {3} Stunden lang und rief dabei immer wieder: „{4}“',
    fragen: ['Ein Gegenstand mit „einen/eine/ein“', 'Ein Ort mit „im/in der/am“', 'Ein Lebensmittel, Mehrzahl', 'Eine Zahl', 'Etwas, das man beim Sport ruft'],
  },
  {
    titel: 'Polizei stoppt {p} mit {0} km/h',
    text: 'Das Fluchtfahrzeug war laut Bericht {1}. Im Kofferraum lagen {2}. {p} erklärte: „Ich wollte doch nur {3}.“ Das Urteil: ein Jahr lang täglich {4}.',
    fragen: ['Eine Zahl', 'Ein Gegenstand mit „ein/eine“', 'Tiere, Mehrzahl', 'Eine Tätigkeit im Infinitiv, z. B. „Rasen mähen“', 'Eine Hausarbeit im Infinitiv'],
  },
  {
    titel: '{p} wird Bundeskanzler:in',
    text: 'Das wichtigste Versprechen: gratis {0} für alle. Ab sofort beginnt jede Sitzung mit {1}. {p2} leitet das neue Ministerium für {2}. Kritik gab es nur von einer Gruppe {3}. Der Wahlspruch lautet: „{4}“',
    fragen: ['Etwas aus dem Kühlschrank', 'Eine Sportart', 'Ein Körperteil, Mehrzahl', 'Eine Berufsgruppe, Mehrzahl', 'Ein Satz, den eure Eltern oft sagen'],
  },
  {
    titel: 'Sensation: {p} kann mit {0} sprechen',
    text: 'Entdeckt wurde die Gabe {1}. Die erste übersetzte Botschaft lautete: „{2}“ Die Forschung ist ratlos. {p2} verlangt jetzt {3} Euro Schmerzensgeld wegen {4}.',
    fragen: ['Tiere, Mehrzahl', 'Ein peinlicher Ort mit „im/in der/am“', 'Der letzte Satz, den du jemandem geschrieben hast', 'Eine Zahl', 'Eine Krankheit oder ein Wehwehchen'],
  },
  {
    titel: 'Neuer Weltrekord: {p} isst {0} {1}',
    text: 'Das Publikum im ausverkauften Stadion war sprachlos. Trainiert hatte {p} mit {2}. Danach fühlte sich {p} „{3}“. {p2} schaffte im selben Bewerb nur eine einzige Portion und schob es auf {4}.',
    fragen: ['Eine Zahl', 'Dinge aus dem Badezimmer, Mehrzahl', 'Eine berühmte Person', 'Ein Eigenschaftswort', 'Etwas, das nervt'],
  },
  {
    titel: '{p} erfindet {0} für Hunde',
    text: 'Die Idee kam {p} beim {1}. Das Produkt riecht nach {2} und kostet {3} Euro. {p2} testete es eine Woche lang selbst und sagt: „{4}“',
    fragen: ['Ein Gerät', 'Eine Tätigkeit als Hauptwort, z. B. „Duschen“', 'Etwas, das schlecht riecht', 'Eine Zahl', 'Eine Bewertung in einem kurzen Satz'],
  },
  {
    titel: 'Geheime Tagebücher von {p} aufgetaucht',
    text: '„Liebes Tagebuch, heute habe ich wieder heimlich {0} gestreichelt. Niemand weiß, dass ich {1} Stück davon besitze. Nur {p2} ahnt etwas, seit dem Vorfall mit {2}. Ich fühle mich {3}. Mein Plan für morgen: {4}.“',
    fragen: ['Möbel oder Geräte, Mehrzahl', 'Eine Zahl', 'Ein Werkzeug mit „dem/der“', 'Ein Eigenschaftswort', 'Eine Tätigkeit im Infinitiv'],
  },
  {
    titel: 'Außerirdische landen und wollen nur {p}',
    text: 'Das Raumschiff in Form von {0} landete {1}. Die Besatzung forderte {2} und ein Autogramm. {p2} bot sich als Ersatz an, wurde aber als „zu {3}“ abgelehnt. Die Abschiedsworte: „{4}“',
    fragen: ['Ein Lebensmittel', 'Ein Ort in eurer Gegend mit „im/in der/am“', 'Getränke, Mehrzahl', 'Ein Eigenschaftswort', 'Ein Satz aus einem Lied'],
  },
  {
    titel: 'Hotel wirft {p} nach {0} Minuten hinaus',
    text: 'Gäste hatten beobachtet, wie {p} im Pool {1} wollte. Im Zimmer fand das Personal {2}. {p2} versuchte zu vermitteln und bot der Rezeption {3} an. Die Bewertung von {p}: ein Stern, „{4}“.',
    fragen: ['Eine Zahl', 'Eine Tätigkeit im Infinitiv', 'Tiere, Mehrzahl', 'Etwas aus deiner Hosentasche', 'Eine Beschwerde in einem kurzen Satz'],
  },
  {
    titel: '{p} gewinnt Olympia-Gold im {0}',
    text: 'Entscheidend war die Technik mit {1}. Beim Dopingtest fand man Spuren von {2}. {p2} trug die Fahne und stolperte über {3}. Im Interview sagte {p} nur: „{4}“',
    fragen: ['Eine Hausarbeit als Hauptwort, z. B. „Staubsaugen“', 'Ein Körperteil mit „dem/der“', 'Ein Lebensmittel', 'Ein Tier mit „einen/eine/ein“', 'Deine häufigste Ausrede'],
  },
];

/** Falscher Ton: normale Sätze, die jemand in einer geheimen Rolle spricht. */
export const TON_SAETZE: string[] = [
  'Hast du den Müll schon runtergebracht?',
  'Entschuldigung, ist hier noch frei?',
  'Das Schnitzel war heute wirklich sehr gut.',
  'Ich glaube, wir brauchen noch Klopapier.',
  'Der Zug hat leider zehn Minuten Verspätung.',
  'Kannst du mir bitte das Salz geben?',
  'Ich habe mein Ladekabel vergessen.',
  'Morgen soll es übrigens schneien.',
  'Wer hat das letzte Joghurt gegessen?',
  'Ich gehe nur kurz einkaufen.',
  'Bitte alle Fenster schließen, es zieht.',
  'Die Waschmaschine ist fertig.',
  'Wir müssen reden. Es geht um den Geschirrspüler.',
  'Zahlen Sie bar oder mit Karte?',
  'Ich habe heute acht Stunden geschlafen.',
  'Das Passwort ist falsch.',
];

export const TON_ROLLEN: string[] = [
  'Bösewicht in einem Agentenfilm',
  'Oma, die fast nichts hört',
  'Skilehrer beim Après-Ski',
  'Sportkommentator in der Nachspielzeit',
  'Teenager, dem alles peinlich ist',
  'Navigationsgerät mit Liebeskummer',
  'Pfarrer bei der Predigt',
  'Kleinkind kurz vor dem Heulkrampf',
  'Verkäufer im Teleshopping',
  'Vampir auf Diät',
  'Wellness-Trainerin bei der Meditation',
  'Drill-Sergeant am ersten Tag',
  'Jemand, der gerade dringend aufs Klo muss',
  'Zeuge, der eindeutig lügt',
  'Opernsängerin beim großen Finale',
  'Dramatischer Schauspieler im Sterben',
  'Jemand mit vollem Mund',
  'Pilot, der die Passagiere nicht beunruhigen will',
  'Naturfilm-Sprecher, der flüstert',
  'Frisch verliebte Person am Telefon',
  'Geist, der erschrecken will und versagt',
  'Politiker, der keine Antwort gibt',
];

/** Rückwärts-Karaoke: kurz und mit klaren Lauten, damit man es rückwärts erkennt. */
export const RUECKWAERTS: string[] = [
  'Prosit Neujahr',
  'Wo ist mein Handy?',
  'Ich will nach Hause',
  'Noch ein Bier, bitte',
  'Alle meine Entchen',
  'Oma fährt Motorrad',
  'Ich liebe Käsespätzle',
  'Das war ich nicht',
  'Schifoan ist super',
  'Wer hat die Pizza?',
  'Mama ruft schon wieder an',
  'Hilfe, ein Pinguin',
  'Heute wird gefeiert',
  'Ich bin nicht müde',
  'Leberkäse mit Senf',
  'Mach das Licht aus',
  'Der Hund heißt Günther',
  'Guten Morgen, Wien',
  'Nie wieder Alkohol',
  'Ich kann fliegen',
];

export const BRUELL_WOERTER: string[] = ['LEBERKÄSE!', 'PROSIT!', 'MAHLZEIT!', 'FREIBIER!', 'LAWINE!', 'GÜNTHER!', 'KÄSKNÖPFLE!', 'FEIERABEND!', 'TOOOOR!', 'HABEDERE!', 'ZWETSCHGE!', 'SCHNAPS!'];
