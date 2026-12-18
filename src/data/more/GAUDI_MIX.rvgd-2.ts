import type { MixCard } from '../types';

// Gaudi-Mix: neue Regeln, Stufe 2
const R = (t: string, end: string): MixCard => ({ t, l: 2, type: 'regel', end });

const verboten = [
  'heiß', 'sexy', 'Wein', 'Bier', 'Schnaps', 'müde', 'flirten', 'verliebt', 'Club', 'tanzen',
  'Schluck', 'nüchtern', 'betrunken', 'Beziehung', 'Kuss', 'Hasi', 'cringe', 'Alkohol', 'Kater',
  'Tinder', 'Ex', 'Spaß', 'peinlich', 'süß', 'nackt',
];
const verbotTexte: [(w: string) => string, (w: string) => string][] = [
  [(w) => `Neue Regel: „${w}“ ist ab sofort ein Schimpfwort. Wer es sagt, nimmt {s:2}.`, (w) => `„${w}“ ist kein Schimpfwort mehr.`],
  [(w) => `Neue Regel: Wer „${w}“ sagt, nimmt {s:2}. Umschreiben ist erlaubt – und ausdrücklich erwünscht.`, (w) => `Ihr dürft wieder „${w}“ sagen.`],
  [(w) => `Neue Regel: Das Wort „${w}“ wird gestrichen. Jedes „${w}“ kostet {s:1}, jedes zweite gleich {s:2}.`, (w) => `„${w}“ ist zurück im Wörterbuch.`],
];

const satzanfang = [
  'Mein Therapeut sagt', 'Unter uns Singles', 'Als ich noch nüchtern war', 'Ganz im Vertrauen, Darling',
  'Zwinker, zwinker', 'Laut meiner Ex', 'Nach dem dritten Spritzer', 'Liebe Trinkgemeinde', 'Pssst, Geheimnis',
  'Ohne Witz jetzt', 'Wie schon Udo Jürgens sang', 'Achtung, heiße Ware', 'Herzallerliebste Runde',
  'Breaking News aus dem Liebesleben', 'Was in dieser Runde passiert, bleibt in dieser Runde',
];

const satzende = [
  'wenn du verstehst, was ich meine', 'auf Malle', 'beim Heurigen', 'mit Schlagobers', 'und dann kam die Polizei',
  'in Zeitlupe', 'mit Glitzer', 'im Whirlpool', 'schwör', 'sagte meine Ex', 'nach dem fünften Spritzer',
  'unter dem Mistelzweig', 'Baby', 'mit Extra-Käse', 'aber pssst',
];

const trinkRitual = [
  'jemandem zuzwinkern', '„Auf die Liebe!“ rufen', 'euer Glas küssen', 'einmal die Hüften kreisen lassen',
  '„Auf die Singles!“ rufen', 'wie in einem Werbespot verführerisch ins Glas schauen', 'einen Luftkuss in die Runde werfen',
  'das Glas über den Kopf heben wie einen Pokal', 'aufstehen und kurz mit dem Po wackeln',
  'der Person gegenüber tief in die Augen schauen', '„Salute!“ mit italienischem Akzent rufen',
  'einen Toast auf {p} ausbringen', 'euer Getränk mit einem Kosenamen ansprechen',
  'mit der Person neben euch die Arme verhaken wie bei der Bruderschaft', 'einen Ton aus einem Schlager singen',
  '„Ein Prosit der Gemütlichkeit!“ anstimmen', 'eine Schulter frei machen und lasziv schauen',
  'kurz ein Tänzchen im Sitzen machen', 'einen Kosenamen in die Runde rufen', '„Hoch soll’n sie leben!“ singen',
];
const ritualEnde = [
  'Trinken geht wieder ohne Show-Einlage.',
  'Das Trink-Ritual ist abgesetzt – Prost ganz normal.',
  'Die Zeremonie ist vorbei, ihr dürft wieder formlos trinken.',
];

const ausloeser: [string, string, string][] = [
  ['jemand zwinkert', 'zurückzwinkern', 'Zwinkern bleibt wieder unbeantwortet.'],
  ['jemand eine Ex-Beziehung erwähnt', 'laut „Buuuh!“ rufen', 'Ex-Beziehungen werden nicht mehr ausgebuht.'],
  ['jemand eine Nachricht bekommt', '„Uuuh, wer schreibt da?“ rufen', 'Nachrichten bekommen ist wieder diskret.'],
  ['jemand rot wird', 'auf die Person zeigen und „Ertappt!“ rufen', 'Rotwerden wird nicht mehr angeprangert.'],
  ['jemand ein Lied mitsingt', 'aufstehen und mittanzen', 'Ihr dürft beim Mitsingen wieder sitzen bleiben.'],
  ['jemand „Après-Ski“ sagt', 'die Arme hochreißen und „Hütte!“ rufen', 'Die Hütte hat zu.'],
  ['jemand „Heuriger“ sagt', '„Prost, Achterl!“ rufen', 'Beim Heurigen wird wieder still angestoßen.'],
  ['jemand sich nachschenkt', '„Na, durstig?“ rufen', 'Nachschenken ist wieder unkommentiert.'],
  ['jemand etwas verschüttet', 'im Chor „Wischi-waschi!“ singen', 'Verschütten bleibt wieder ohne Chor.'],
  ['jemand sein Handy entsperrt', '„Wem schreibst du?!“ rufen', 'Handys entsperren ist wieder Privatsache.'],
  ['sich zwei Leute zufällig berühren', '„Uiii, Körperkontakt!“ rufen', 'Körperkontakt ist wieder unkommentiert.'],
  ['jemand Schluckauf hat', 'die Luft anhalten', 'Schluckauf ist wieder Einzelschicksal.'],
  ['jemand „heim“ oder „nach Hause“ sagt', 'empört „Neeein!“ rufen', 'Heimgehen darf wieder erwähnt werden.'],
  ['jemand eine peinliche Geschichte erzählt', 'sich die Augen zuhalten', 'Peinliche Geschichten dürfen wieder mit offenen Augen gehört werden.'],
  ['jemand rülpst', 'eine Wertung von 1 bis 10 mit den Fingern zeigen', 'Die Rülps-Jury hat sich aufgelöst.'],
  ['jemand den Raum verlässt', 'winken, als würde die Person auf Weltreise gehen', 'Ihr müsst niemandem mehr nachwinken.'],
  ['jemand „Kater“ sagt', 'miauen', 'Kater werden nicht mehr bemiaut.'],
  ['jemand „Spritzer“ sagt', 'wie Sodawasser „Pssst!“ zischen', 'Spritzer zischen wieder nur im Glas.'],
  ['jemand „Bussi“ sagt', 'einen Kussmund machen', 'Kussmünder sind wieder freiwillig.'],
  ['jemand ein Duell gewinnt', 'eine La-Ola-Welle machen', 'Gewinner:innen bekommen keine Welle mehr.'],
  ['jemand eine Wette vorschlägt', '„Top, die Wette gilt!“ rufen', 'Wetten gelten wieder ohne Ausruf.'],
  ['jemand den Kühlschrank öffnet', '„Bring mir was mit!“ rufen', 'Der Kühlschrank ist wieder bestellfrei.'],
  ['jemand einen Promi erwähnt', 'ein Autogramm verlangen', 'Die Autogrammstunde ist vorbei.'],
  ['jemand „Liebe“ sagt', 'mit den Händen ein Herz formen', 'Liebe bleibt wieder herzlos. Also, ohne Handherz.'],
  ['jemand „Single“ sagt', 'mit den Augenbrauen wackeln', 'Eure Augenbrauen dürfen sich wieder beruhigen.'],
];

const themen: [string, string][] = [
  ['erste Dates', 'Ihr dürft wieder über alles reden – nicht nur übers erste Date.'],
  ['Urlaubspeinlichkeiten', 'Der Peinlichkeits-Urlaub ist vorbei.'],
  ['eure Schulschwärme', 'Die Schulschwärme dürfen wieder in Ruhe gelassen werden.'],
  ['Kater-Geschichten', 'Genug vom Kater – freie Themenwahl.'],
  ['Hochzeiten, auf denen ihr wart', 'Die Hochzeitsstunde ist vorbei.'],
  ['Dating-Apps', 'Ihr dürft wieder über anderes als Swipen reden.'],
  ['das Nachtleben', 'Das Nachtleben-Gespräch hat Sperrstunde.'],
  ['Schlager', 'Ihr dürft wieder über anderes reden als Schlager.'],
];

const sprechstil: [string, string][] = [
  ['Influencer:innen in einer Instagram-Story', 'Story beendet – ihr dürft wieder normal reden.'],
  ['Kellner:innen auf Malle', 'Die Malle-Kellnerei hat Feierabend.'],
  ['Telefonverkäufer:innen', 'Kein Interesse mehr – ihr dürft wieder normal reden.'],
  ['Kandidat:innen einer Reality-Show', 'Die Reality-Show ist abgesetzt.'],
  ['Yogalehrer:innen – sanft und mit viel „Namaste“', 'Namaste – ihr dürft wieder normal reden.'],
  ['Gangster aus einem Mafiafilm', 'Die Familie hat euch freigelassen.'],
  ['Marktschreier:innen am Naschmarkt', 'Der Markt hat geschlossen.'],
  ['Figuren in einer Seifenoper – mit dramatischen Pausen', 'Die Seifenoper ist abgesetzt.'],
  ['Teenager, die alles cringe finden', 'Ihr dürft wieder erwachsen reden.'],
  ['Schlagerstars bei der Moderation', 'Die Schlagerparade ist zu Ende.'],
  ['Wiener Fiakerkutscher:innen', 'Die Fiaker sind im Stall.'],
  ['Bachelor-Kandidat:innen vor der Rosenvergabe', 'Keine Rosen mehr – ihr dürft wieder normal reden.'],
];

const verbotTun: [string, string][] = [
  ['ein Selfie macht', 'Selfies sind wieder erlaubt, ihr Eitlen.'],
  ['mit dem Fuß wippt', 'Füße dürfen wieder wippen.'],
  ['sich in einem Spiegel oder einer Fensterscheibe anschaut', 'Ihr dürft euch wieder selbst bewundern.'],
  ['eine Sprachnachricht aufnimmt', 'Sprachnachrichten sind wieder erlaubt.'],
  ['mit den Fingern auf den Tisch trommelt', 'Trommeln ist wieder erlaubt.'],
  ['auf „Wie geht’s?“ mit „Gut“ antwortet', 'Ihr dürft wieder behaupten, dass es euch gut geht.'],
  ['beim Übertreiben erwischt wird', 'Ihr dürft wieder maßlos übertreiben.'],
  ['eine Augenbraue hochzieht', 'Augenbrauen dürfen wieder tanzen.'],
  ['eine Ex-Beziehung beim Namen nennt', 'Ex-Namen sind wieder erlaubt – auf eigene Gefahr.'],
  ['über das eigene Liebesleben jammert', 'Ihr dürft wieder über euer Liebesleben jammern.'],
  ['raunzt', 'Raunzen ist wieder erlaubt – wir sind ja in Österreich.'],
  ['mit vollem Mund redet', 'Mit vollem Mund reden ist wieder ... naja, erlaubt.'],
  ['sich selbst lobt', 'Eigenlob stinkt wieder nicht mehr.'],
  ['das Lied, das gerade läuft, schlechtmacht', 'Musikkritik ist wieder erlaubt.'],
  ['eine Geschichte zum zweiten Mal erzählt', 'Wiederholungen sind wieder erlaubt. Wiederholungen sind wieder erlaubt.'],
  ['sich am Hintern kratzt', 'Ihr dürft euch wieder kratzen, wo’s juckt.'],
  ['beim Lachen grunzt', 'Grunzen ist wieder erlaubt. Oink.'],
  ['ein Kompliment kleinredet („Ach, das alte Ding?“)', 'Ihr dürft Komplimente wieder kleinreden.'],
  ['über den eigenen Witz lacht', 'Ihr dürft wieder über eure eigenen Witze lachen.'],
  ['ungefragt einen Ratschlag gibt', 'Gute Ratschläge sind wieder gratis.'],
  ['„Hab ich doch gesagt“ sagt', 'Besserwissen ist wieder erlaubt.'],
  ['mit „Kommt drauf an“ antwortet', 'Es kommt wieder drauf an.'],
  ['mit Snacks krümelt', 'Krümeln ist wieder erlaubt.'],
];

const belohnung = [
  'jemanden zum Lachen bringt, bis Tränen fließen', 'jemanden aus der Runde zum Erröten bringt',
  'einen Reim auf den eigenen Namen findet', 'einen Refrain fehlerfrei mitsingt',
  'eine Geschichte erzählt, die niemand glaubt, die aber stimmt', 'unaufgefordert nachschenkt',
  'ein Wort erfindet, das die Runde übernimmt', 'einen Tanzmove erfindet, den alle nachmachen',
  'ein Selfie schafft, auf dem wirklich alle drauf sind', 'für alle einen Snack holt',
  'etwas Peinliches über sich erzählt', 'die Musik wechselt und dafür Applaus bekommt',
];
const belohnungEnde = [
  'Das Bonusprogramm ist ausgelaufen.',
  'Gutes Benehmen wird wieder nicht mehr belohnt. Typisch.',
  'Keine Prämien mehr – willkommen zurück im echten Leben.',
];

const items: MixCard[] = [
  ...verboten.map((w, i) => R(verbotTexte[i % 3][0](w), verbotTexte[i % 3][1](w))),
  ...satzanfang.map((x) =>
    R(`Neue Regel: Jede Aussage startet mit „${x}“. Wer es vergisst, nimmt {s:2}.`, `Schluss mit „${x}“ am Satzanfang.`),
  ),
  ...satzende.map((x) =>
    R(`Neue Regel: Jeder Satz bekommt am Ende ein „..., ${x}“. Wer es vergisst, nimmt {s:1}.`, `Ihr dürft Sätze wieder ohne „${x}“ beenden.`),
  ),
  ...trinkRitual.map((x, i) =>
    R(`Neue Regel: Vor jedem Schluck müsst ihr ${x}. Wer es vergisst, nimmt {s:1} extra.`, ritualEnde[i % 3]),
  ),
  ...ausloeser.map(([a, b, end]) =>
    R(`Neue Regel: Sobald ${a}, müssen alle ${b}. Der/die Langsamste nimmt {s:2}.`, end),
  ),
  ...themen.map(([x, end]) => R(`Neue Regel: Gesprochen wird nur noch über ${x}. Wer abschweift, nimmt {s:2}.`, end)),
  ...sprechstil.map(([x, end]) => R(`Neue Regel: Alle reden ab jetzt wie ${x}. Wer rausfällt, nimmt {s:2}.`, end)),
  ...verbotTun.map(([x, end], i) => R(`Neue Regel: Wer ${x}, nimmt {s:${1 + (i % 2)}}.`, end)),
  ...belohnung.map((x, i) => R(`Neue Regel: Wer ${x}, darf {s:2} verteilen.`, belohnungEnde[i % 3])),
  R("Neue Regel: Beim Anstoßen wird Augenkontakt gehalten. Wer wegschaut, nimmt {s:2} – und angeblich sieben Jahre schlechten Sex.", "Anstoßen geht wieder ohne Augenkontakt – auf eigenes Risiko."),
  R("Neue Regel: Snacks werden nur noch von der Person neben euch gefüttert. Wer sich selbst bedient, nimmt {s:2}.", "Ihr dürft wieder selbst essen, ihr Babys."),
  R("Neue Regel: Alles wird erzählt, als wäre es streng geheim – flüstern und sich verstohlen umschauen. Wer normal erzählt, nimmt {s:1}.", "Die Geheimniskrämerei hat ein Ende."),
  R("Neue Regel: Wer eine Frage gestellt bekommt, antwortet mit einer Liedzeile. Ohne Lied gibt es {s:2}.", "Antworten dürfen wieder unmusikalisch sein."),
  R("Neue Regel: Jede:r gibt dem eigenen Getränk einen Namen. Wer trinkt, ohne sich vorher namentlich zu bedanken („Danke, Gerti“), nimmt {s:1} extra.", "Eure Getränke sind wieder namenlos."),
  R("Neue Regel: Wer {p} zum Lachen bringt, darf {s:2} verteilen. {p} wird ab jetzt hart bespaßt.", "{p} muss nicht mehr bespaßt werden."),
  R("Neue Regel: Gesprochen wird nur noch in Hashtags – „#durstig #Gaudi #woistmeinglas“. Wer normal redet, nimmt {s:1}.", "Hashtags sind wieder Instagram-Privatsache."),
  R("Neue Regel: Wer flucht, entschuldigt sich bei der Person links mit einem Handkuss – oder nimmt {s:2}.", "Fluchen geht wieder ohne Handkuss."),
  R("Neue Regel: Wer eine Nachricht schreibt, liest sie vor dem Abschicken laut vor. Heimliches Tippen kostet {s:2}.", "Eure Nachrichten sind wieder Privatsache."),
  R("Neue Regel: Jede Aussage bekommt eine Prozentzahl – „Ich bin zu 80 Prozent durstig“. Ohne Prozent gibt es {s:1}.", "Ihr dürft wieder ohne Statistik reden."),
  R("Neue Regel: Getrunken wird nur noch in Zeitlupe, wie in einem Werbespot. Wer zu schnell trinkt, nimmt {s:1} extra.", "Ihr dürft wieder in Echtzeit trinken."),
  R("Neue Regel: Wer etwas Nettes über eine Ex-Beziehung sagt, verteilt {s:3}. Wer lästert, nimmt {s:2}.", "Ex-Beziehungen sind wieder neutrales Terrain."),
  R("Neue Regel: Wer {p2} etwas fragen will, muss es über {p} ausrichten lassen. Direkte Fragen an {p2} kosten {s:2}.", "{p2} ist wieder direkt ansprechbar."),
  R("Neue Regel: Die Person mit dem leersten Glas bestimmt die Musik. Wer reinredet, nimmt {s:2}.", "Die Musikwahl ist wieder Demokratie."),
  R("Neue Regel: Wer aufsteht, muss sich danach auf einen anderen Platz setzen. Zurück auf den alten Platz kostet {s:2}.", "Ihr dürft eure Stammplätze zurück."),
  R("Neue Regel: Wer {s:3} oder mehr kassiert, bekommt von der Person rechts eine Trostumarmung – wenn beide mögen. Wer sie vergisst, nimmt {s:1}.", "Trostumarmungen sind wieder freiwillig."),
  R("Neue Regel: Gelacht wird nur noch mit vornehm vorgehaltener Hand, wie im 19. Jahrhundert. Ungedecktes Lachen kostet {s:1}.", "Ihr dürft wieder unverhüllt lachen."),
  R("Neue Regel: Geflucht wird nur noch auf Wienerisch – „Heast!“, „Jessasmaria!“, „Geh bitte!“. Andere Flüche kosten {s:2}.", "Fluchen ist wieder in allen Dialekten erlaubt."),
  R("Neue Regel: Wer sich ein Getränk holt, bringt {p} auch eins mit. Vergessen kostet {s:2}.", "{p} muss sich wieder selbst versorgen."),
  R("Neue Regel: Wer einen Witz erzählt, über den niemand lacht, nimmt {s:2}. Gelungene Witze bringen {s:2} zum Verteilen.", "Witze sind wieder risikofrei."),
  R("Neue Regel: In jede Geschichte muss eine Lüge eingebaut werden. Findet die Runde sie nicht, verteilt die erzählende Person {s:2}.", "Geschichten dürfen wieder komplett wahr sein. Theoretisch."),
  R("Neue Regel: Getränkebestellungen werden gesungen. Gesprochene Bestellungen kosten {s:1}.", "Bestellungen dürfen wieder gesprochen werden."),
  R("Neue Regel: Nach jeder zweiten Karte tauschen {p} und {p2} die Plätze. Vergessen? Beide nehmen {s:1}.", "{p} und {p2} dürfen sitzen bleiben."),
  R("Neue Regel: Wer Augenkontakt mit dem eigenen Schwarm in dieser Runde hat, nimmt {s:1}. Ihr wisst selbst, wer gemeint ist.", "Ihr dürft euren Schwarm wieder unbeobachtet anschmachten."),
  R("Neue Regel: Wer schlechte Laune verbreitet, nimmt {s:2}. Was schlechte Laune ist, entscheidet die Runde.", "Grantig sein ist wieder erlaubt. Wir sind ja in Wien."),
  R("Neue Regel: Wer eine Dating-App öffnet, liest das nächste Profil laut vor. Heimliches Swipen kostet {s:3}.", "Dating-Apps sind wieder Privatsache."),
  R("Neue Regel: Gelästert wird nur noch über Leute, die danebensitzen. Lästern hinterm Rücken kostet {s:2}.", "Lästern hinterm Rücken ist wieder ... naja, möglich."),
  R("Neue Regel: Nach jeder Karte posen alle wie für ein Gruppenfoto. Wer das Posen vergisst, nimmt {s:1}.", "Fotoshooting beendet – ihr dürft wieder normal sitzen."),
  R("Neue Regel: Wer {p} eine Frage stellt, nimmt vorher {s:1}. {p} ist ab jetzt teuer.", "Fragen an {p} sind wieder gratis."),
  R("Neue Regel: Wer ein Duell oder eine Abstimmung verliert, gibt sich mit einem Knicks oder einer Verbeugung geschlagen. Sonst gibt es {s:1} extra.", "Verlieren geht wieder ohne Knicks."),
  R("Neue Regel: Wer spricht, zeigt dabei mit beiden Daumen nach oben. Wer es vergisst, nimmt {s:1}.", "Eure Daumen dürfen wieder ruhen."),
  R("Neue Regel: Ab jetzt nur noch Piefkinesisch: „Tüte“ statt „Sackerl“, „Tomate“ statt „Paradeiser“, „lecker“ statt „guat“. Wer österreichisch redet, nimmt {s:1}.", "Endlich wieder Sackerl und Paradeiser."),
  R("Neue Regel: Ab jetzt nur noch Österreichisch: „Sackerl“ statt „Tüte“, „Erdäpfel“ statt „Kartoffeln“, „Jänner“ statt „Januar“. Deutsche Wörter kosten {s:1}.", "Ihr dürft wieder Tüte sagen, wenn's unbedingt sein muss."),
  R("Neue Regel: Wer über eine anwesende Person in der dritten Person redet, nimmt {s:2}.", "Ihr dürft wieder über Anwesende reden, als wären sie nicht da."),
  R("Neue Regel: Jede Geschichte wird mit „Und dann kam der Hammer:“ zugespitzt. Ohne Hammer gibt es {s:1}.", "Geschichten dürfen wieder ohne Hammer enden."),
  R("Neue Regel: Wer den Raum verlässt, kommt mit einer neuen Frisur zurück. Sonst gibt es {s:1}.", "Frisurwechsel beim Rausgehen ist nicht mehr nötig."),
  R("Neue Regel: {p} und {p2} sind ab jetzt das Schiedsgericht der Runde. Wer ein Urteil anzweifelt, nimmt {s:2}.", "Das Schiedsgericht von {p} und {p2} ist aufgelöst."),
  R("Neue Regel: Alle führen einen unsichtbaren Hund an der Leine. Wer die Leine loslässt, nimmt {s:1}.", "Die unsichtbaren Hunde dürfen frei laufen."),
  R("Neue Regel: Das letzte Wort jedes Satzes wird gesungen. Wer es vergisst, nimmt {s:1}.", "Satzenden dürfen wieder ungesungen bleiben."),
  R("Neue Regel: Wer etwas haben will, muss es charmant erflirten. Wer einfach nur fragt, nimmt {s:1}.", "Ihr dürft wieder ganz unromantisch fragen."),
  R("Neue Regel: Wer ein Duell gewinnt, führt einen Siegertanz auf. Wer ihn vergisst, nimmt {s:2}.", "Siegertänze sind wieder freiwillig."),
  R("Neue Regel: Wörter mit „Sch“ werden zischend in die Länge gezogen – „Schschschnitzel“. Vergessen? {s:1}.", "Sch-Wörter dürfen wieder kurz sein."),
  R("Neue Regel: Wer heute schon geflirtet hat, trägt das Glas ab jetzt in der linken Hand – zur Markierung. Erwischt mit rechts? {s:2}.", "Die Flirt-Markierung ist aufgehoben."),
  R("Neue Regel: Wer jemanden umarmt, muss dabei laut „Ohhh, Kuschelalarm!“ rufen. Stille Umarmungen kosten {s:1}.", "Umarmungen dürfen wieder leise sein."),
  R("Neue Regel: Jede:r bekommt von der Person links einen Künstlernamen. Wer sich mit dem echten Namen vorstellt oder anspricht, nimmt {s:1}.", "Die Künstlernamen sind abgelegt."),
  R("Neue Regel: Wer ein Getränk ablehnt, muss stattdessen ein Glas Wasser trinken – Hydration ist sexy. Wer sich drückt, nimmt {s:1}.", "Wasser ist wieder freiwillig. Trotzdem: trinkt Wasser!"),
  R("Neue Regel: Wer gähnt, ruft danach „Ich bin topfit!“. Wer es vergisst, nimmt {s:1}.", "Ihr dürft wieder ehrlich müde sein."),
  R("Neue Regel: Wer Chips, Nüsse oder Gummibärli isst, muss jeden Bissen mit „Mmmh, sündig!“ kommentieren. Vergessen kostet {s:1}.", "Naschen geht wieder ohne Sündenbekenntnis."),
  R("Neue Regel: Wer zuletzt kassiert hat, ist DJ:ane bis zur nächsten Strafe. Wer das Lied skippt, nimmt {s:2}.", "Das Rotations-DJ-Pult ist abgebaut."),
  R("Neue Regel: Jede Person darf pro Runde nur noch einen Satz sagen. Wer einen zweiten Satz anfängt, nimmt {s:2}.", "Ihr dürft wieder schwafeln."),
  R("Neue Regel: Wer eine Antwort mit „Ich glaub“ beginnt, nimmt {s:1}. Hier wird gewusst, nicht geglaubt!", "Glauben ist wieder erlaubt."),
  R("Neue Regel: Wer mit jemandem anstößt, muss der Person dabei ein ehrliches Kompliment machen. Kompliment vergessen? {s:1}.", "Anstoßen geht wieder ohne Schmeichelei."),
];

export default items;
