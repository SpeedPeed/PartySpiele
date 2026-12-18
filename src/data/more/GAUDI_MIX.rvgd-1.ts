import type { MixCard } from '../types';

// Gaudi-Mix: neue Regeln, Stufe 1
const R = (t: string, end: string): MixCard => ({ t, l: 1, type: 'regel', end });

const verboten = [
  'genau', 'eigentlich', 'halt', 'quasi', 'irgendwie', 'voll', 'super', 'echt', 'wirklich',
  'Handy', 'Glas', 'trinken', 'aber', 'vielleicht', 'heute', 'krass', 'lustig', 'Spiel',
  'Karte', 'Musik', 'schnell', 'bitte', 'danke', 'toll', 'Mama',
];
const verbotTexte: [(w: string) => string, (w: string) => string][] = [
  [(w) => `Neue Regel: Das Wort „${w}“ ist ab sofort verboten. Wer es sagt, nimmt {s:1}.`, (w) => `„${w}“ ist wieder erlaubt.`],
  [(w) => `Neue Regel: „${w}“ steht ab jetzt auf dem Index. Jedes „${w}“ kostet {s:1}.`, (w) => `„${w}“ ist vom Index gestrichen.`],
  [(w) => `Neue Regel: Wer „${w}“ sagt, nimmt {s:1}. Wer jemanden dabei ertappt, darf {s:1} verteilen.`, (w) => `„${w}“ darf wieder gesagt werden.`],
];

const satzanfang = [
  'Mit Verlaub', 'Liebe Freundinnen und Freunde', 'Grüß Gott', 'Sehr geehrte Damen und Herren',
  'Wie meine Oma immer sagt', 'Laut einer Studie', 'Eilmeldung', 'Achtung, Achtung', 'Bei allem Respekt',
  'Ganz unter uns', 'Hört, hört', 'Es war einmal', 'Liebes Tagebuch', 'Wissenschaftlich betrachtet',
  'Im Namen der Runde', 'Kurze Durchsage', 'Mein Horoskop sagt', 'Servus und grüß euch', 'Werte Kollegenschaft',
  'Mit freundlichen Grüßen',
];

const satzende = [
  'gell', 'Amen', 'sagt meine Mama', 'und das ist auch gut so', 'laut Wikipedia', 'Ende der Durchsage',
  'Bussi Baba', 'sprach der Weise', 'Hand aufs Herz', 'Hashtag Gaudi', 'meiner bescheidenen Meinung nach',
  'und Tschüss', 'wie man in Wien sagt', 'jawohl', 'ohne Gewähr',
];

const trinkRitual = [
  'dreimal auf den Tisch klopfen', 'salutieren', '„Zum Wohl!“ sagen', 'kurz aufstehen',
  'das Glas Richtung Decke heben', 'der Person rechts von euch zuprosten', '„Auf uns!“ rufen',
  'einmal in die Hände klatschen', 'eurem Glas leise „Danke“ zuflüstern', '„Prösterchen!“ sagen',
  'mit dem Glas eine Acht in die Luft malen', 'den kleinen Finger abspreizen', '„Hoch die Tassen!“ rufen',
  'mit irgendwem Augenkontakt aufnehmen', 'einen Trinkspruch aus höchstens drei Wörtern aufsagen',
  'einmal mit dem Fuß aufstampfen', '„Ein Hoch auf die Gastgeber!“ rufen',
  'wie ein:e Weinkenner:in am Getränk schnuppern', 'die freie Hand aufs Herz legen',
  'mit dem Glas kurz an die eigene Stirn tippen',
];
const ritualEnde = [
  'Das Trink-Ritual ist aufgehoben – ihr dürft wieder einfach so trinken.',
  'Schluss mit dem Zeremoniell: Trinken geht wieder ganz formlos.',
  'Das Trink-Ritual wurde in Rente geschickt.',
];

const ausloeser: [string, string, string][] = [
  ['jemand niest', '„Gesundheit!“ im Chor rufen', 'Niesen darf wieder unkommentiert bleiben.'],
  ['ein Handy klingelt oder vibriert', '„Ring, ring!“ rufen', 'Klingelnde Handys sind wieder Privatsache.'],
  ['jemand sein Glas leert', 'applaudieren', 'Leere Gläser bekommen keinen Applaus mehr.'],
  ['jemand eine Zahl sagt', 'einmal auf den Tisch klopfen', 'Zahlen sind wieder klopffrei.'],
  ['jemand eine Farbe nennt', 'die Hand heben', 'Farben dürfen wieder ohne Handzeichen genannt werden.'],
  ['jemand ein Tier erwähnt', 'das passende Tiergeräusch machen', 'Der Zoo hat geschlossen – keine Tiergeräusche mehr.'],
  ['jemand aufsteht', 'ein langgezogenes „Uiiii!“ machen', 'Aufstehen ist wieder geräuschlos erlaubt.'],
  ['jemand „Wien“ sagt', 'kurz einen Walzer andeuten', 'Wien ist wieder walzerfrei.'],
  ['jemand gähnt', 'mitgähnen', 'Ihr müsst nicht mehr mitgähnen.'],
  ['jemand etwas isst', '„Mahlzeit!“ wünschen', 'Essen geht wieder ohne Mahlzeit-Chor.'],
  ['es an der Tür läutet', '„Herein, wenn’s kein Schneider ist!“ rufen', 'Die Türglocke ist wieder nur eine Türglocke.'],
  ['jemand „Österreich“ sagt', 'kurz aufstehen und Haltung annehmen', 'Ihr dürft bei „Österreich“ wieder sitzen bleiben.'],
  ['jemand „Wochenende“ sagt', '„Juhu!“ rufen', 'Das Wochenende wird nicht mehr bejubelt.'],
  ['jemand die Arme verschränkt', 'es nachmachen', 'Verschränkte Arme sind wieder Einzelsache.'],
  ['jemand „Essen“ sagt', 'sich den Bauch reiben', 'Bauchreiben ist wieder freiwillig.'],
  ['jemand ein Kompliment macht', 'ein gerührtes „Ohhh!“ machen', 'Komplimente bekommen wieder kein „Ohhh!“ mehr.'],
  ['jemand sich durch die Haare fährt', 'es nachmachen', 'Eure Frisuren haben wieder Ruhe.'],
  ['jemand „Montag“ sagt', 'laut stöhnen', 'Der Montag wird nicht mehr bestöhnt.'],
  ['jemand einen Witz erzählt', 'ein „Ba-dum-tss!“ hinterherschicken', 'Witze kommen wieder ohne Trommelwirbel aus.'],
  ['jemand einen Namen verwechselt', 'empört „Wer?!“ rufen', 'Namen verwechseln ist wieder peinlich genug.'],
  ['jemand „Urlaub“ sagt', 'so tun, als würden sie sich eincremen', 'Die Sonnencreme kann wieder weg.'],
  ['jemand flüstert', 'sich vorbeugen und „Waaas?“ rufen', 'Flüstern ist wieder ungestört möglich.'],
  ['jemand „Kaffee“ sagt', 'kurz zittern wie nach dem fünften Espresso', 'Kaffee ist wieder zitterfrei.'],
  ['jemand „Schnee“ oder „Ski“ sagt', 'in die Abfahrtshocke gehen', 'Die Skisaison ist beendet – raus aus der Hocke.'],
  ['jemand „Fußball“ sagt', '„Tooor!“ rufen', 'Abpfiff: Kein Torjubel mehr.'],
  ['jemand eine Stadt nennt', '„Da war ich schon!“ rufen', 'Ihr müsst nicht mehr so weitgereist tun.'],
  ['jemand zu singen anfängt', 'mitsummen', 'Der Chor ist aufgelöst.'],
  ['jemand „Prost“ ohne Glas in der Hand sagt', 'empört auf das fehlende Glas zeigen', 'Prost ohne Glas ist wieder verziehen.'],
];

const themen: [string, string][] = [
  ['Essen', 'Ihr dürft wieder über etwas anderes als Essen reden. Mahlzeit.'],
  ['Urlaub', 'Der Urlaub ist vorbei – ihr dürft wieder über alles reden.'],
  ['Haustiere', 'Ihr dürft wieder über Menschen reden, nicht nur über Katzen und Hunde.'],
  ['eure Kindheit', 'Ihr seid wieder erwachsen und dürft über alles reden.'],
  ['Fernsehen und Serien', 'Fernbedienung weg: Ihr dürft wieder über alles reden.'],
  ['Omas und Opas', 'Die Großeltern-Stunde ist vorbei.'],
  ['Wohnungseinrichtung', 'Ihr dürft wieder über was anderes als Sofas reden.'],
  ['Süßigkeiten', 'Die Zuckerstunde ist vorbei – freie Themenwahl.'],
];

const vorlesen: [string, string][] = [
  ['wie ein Märchenonkel oder eine Märchentante', 'Es war einmal ein Vorlese-Zwang – und jetzt ist er vorbei.'],
  ['wie ein:e Sportkommentator:in im Finale', 'Abpfiff für den Sportkommentar.'],
  ['wie eine Durchsage am Bahnhof', 'Die Bahnhofsdurchsagen sind eingestellt.'],
  ['wie ein:e Flugbegleiter:in vor dem Start', 'Wir sind gelandet – Karten wieder normal vorlesen.'],
  ['wie die Wetterprognose', 'Die Wetterprognose ist vorbei.'],
  ['wie ein Liebesbrief, ganz gefühlvoll', 'Die Karten müssen nicht mehr schmachten.'],
  ['so leise, dass alle sich vorbeugen müssen', 'Ihr dürft Karten wieder in Zimmerlautstärke vorlesen.'],
  ['wie ein Gedicht bei der Schulaufführung', 'Die Schulaufführung ist vorbei – Applaus!'],
];

const items: MixCard[] = [
  ...verboten.map((w, i) => R(verbotTexte[i % 3][0](w), verbotTexte[i % 3][1](w))),
  ...satzanfang.map((x) =>
    R(`Neue Regel: Jeder Satz beginnt mit „${x}“. Wer es vergisst, nimmt {s:1}.`, `Ihr dürft eure Sätze wieder ohne „${x}“ anfangen.`),
  ),
  ...satzende.map((x) =>
    R(`Neue Regel: Jeder Satz endet mit „..., ${x}“. Vergessen kostet {s:1}.`, `Ihr müsst nicht mehr „${x}“ anhängen.`),
  ),
  ...trinkRitual.map((x, i) =>
    R(`Neue Regel: Bevor ihr trinkt, müsst ihr ${x}. Wer es vergisst, nimmt {s:1} extra.`, ritualEnde[i % 3]),
  ),
  ...ausloeser.map(([a, b, end]) =>
    R(`Neue Regel: Immer wenn ${a}, müssen alle ${b}. Der/die Letzte nimmt {s:1}.`, end),
  ),
  ...themen.map(([x, end]) => R(`Neue Regel: Ihr dürft nur noch über ${x} reden. Wer das Thema wechselt, nimmt {s:1}.`, end)),
  ...vorlesen.map(([x, end]) =>
    R(`Neue Regel: Jede neue Karte wird ab jetzt ${x} vorgelesen. Wer es vergisst, nimmt {s:1}.`, end),
  ),
  R("Neue Regel: Wer sich an die Nase fasst, nimmt {s:1}. Ja, genau jetzt juckt's.", "Nasenkratzen ist wieder erlaubt."),
  R("Neue Regel: Ihr redet über euch nur noch in der dritten Person – „{p} hätte gern Chips“. Wer rausfällt, nimmt {s:1}.", "Ihr dürft wieder ganz normal über euch reden."),
  R("Neue Regel: Wer die Beine übereinanderschlägt, nimmt {s:1}.", "Beine übereinanderschlagen ist wieder erlaubt."),
  R("Neue Regel: Zahlen werden nur noch mit den Fingern gezeigt. Wer eine Zahl ausspricht, nimmt {s:1}.", "Zahlen dürfen wieder ausgesprochen werden."),
  R("Neue Regel: Wer etwas sagen will, fragt vorher „Darf ich kurz?“ und wartet auf ein Nicken. Sonst gibt es {s:1}.", "Ihr dürft wieder ungefragt drauflosreden."),
  R("Neue Regel: Wer jemandem etwas reicht, sagt dabei „Bitte sehr, die Herrschaften“. Vergessen kostet {s:1}.", "Reichen ohne Butler-Spruch ist wieder erlaubt."),
  R("Neue Regel: Beim Reden bleiben die Hände unter dem Tisch. Wer gestikuliert, nimmt {s:1}.", "Eure Hände dürfen wieder mitreden."),
  R("Neue Regel: Wer „Wie bitte?“ oder „Was?“ sagt, nimmt {s:1}. Ab jetzt wird zugehört.", "Ihr dürft wieder nachfragen."),
  R("Neue Regel: Nicken und Kopfschütteln sind verboten. Wer es tut, nimmt {s:1}.", "Eure Köpfe dürfen sich wieder bewegen."),
  R("Neue Regel: Wer jemanden unterbricht, nimmt {s:1}. Ausreden lassen ist sexy.", "Ihr dürft euch wieder ins Wort fallen."),
  R("Neue Regel: Gläser dürfen nur noch auf einem Untersetzer oder einer Serviette stehen. Sonst gibt es {s:1}.", "Eure Gläser dürfen wieder überall stehen."),
  R("Neue Regel: Wörter mit mehr als drei Silben werden in Silben zerhackt gesprochen – „Ge-burts-tags-tor-te“. Sonst {s:1}.", "Lange Wörter dürfen wieder am Stück gesagt werden."),
  R("Neue Regel: Wer über das Wetter redet, nimmt {s:1}. Auch „Kalt heut, gell?“ zählt.", "Smalltalk übers Wetter ist wieder erlaubt."),
  R("Neue Regel: Jede Frage muss gesungen werden. Gesprochene Fragen kosten {s:1}.", "Fragen dürfen wieder gesprochen werden."),
  R("Neue Regel: Anlehnen ist verboten. Wer sich zurücklehnt, nimmt {s:1}.", "Ihr dürft euch wieder gemütlich zurücklehnen."),
  R("Neue Regel: Wer ein Wort vergisst und stattdessen „Dings“ sagt, nimmt {s:1}.", "„Dings“ ist wieder erlaubt. Ihr wisst schon, dings."),
  R("Neue Regel: {p} hat ab jetzt immer recht. Wer {p} widerspricht, nimmt {s:1}.", "{p} darf wieder unrecht haben."),
  R("Neue Regel: Gelobt wird nur noch mit „Bombastisch!“. Jedes andere Lobwort kostet {s:1}.", "Ihr dürft wieder ganz normal loben."),
  R("Neue Regel: Alle tragen ab jetzt etwas auf dem Kopf – Kapuze, Haube oder ein Geschirrtuch. Wer oben ohne erwischt wird, nimmt {s:1}.", "Eure Köpfe dürfen wieder frei atmen."),
  R("Neue Regel: Umlaute sind verboten – kein ä, kein ö, kein ü. Pro Ausrutscher {s:1}. Viel Glück, Österreich.", "Umlaute sind wieder erlaubt. Ätsch."),
  R("Neue Regel: Wer redet, hält einen Gegenstand als Mikrofon vor den Mund. Ohne Mikro gibt es {s:1}.", "Ihr dürft wieder ohne Mikrofon reden."),
  R("Neue Regel: Augenrollen und lautes Seufzen kosten ab sofort {s:1}.", "Augenrollen ist wieder gratis."),
  R("Neue Regel: Alle werden nur noch mit Titel angesprochen – „Frau Magistra“, „Herr Hofrat“, „Frau Doktor“. Ohne Titel gibt es {s:1}.", "Die Titel sind wieder abgeschafft. Schade, Herr Hofrat."),
  R("Neue Regel: Wer lacht, klopft sich dabei auf den Oberschenkel. Lachen ohne Schenkelklopfer kostet {s:1}.", "Ihr dürft wieder ohne Schenkelklopfer lachen."),
  R("Neue Regel: Wer „Moment“ oder „Warte“ sagt, nimmt {s:1}. Hier wird nicht gewartet.", "Ihr dürft wieder warten lassen."),
  R("Neue Regel: Wer niest, darf {s:2} verteilen. Gesundheit wird belohnt.", "Niesen bringt wieder nichts mehr ein."),
  R("Neue Regel: Wer ein Kompliment bekommt, verbeugt sich. Wer es vergisst, nimmt {s:1}.", "Komplimente gibt's wieder ohne Verbeugung."),
  R("Neue Regel: Zum eigenen Platz geht ihr nur noch rückwärts. Vorwärts erwischt? {s:1}.", "Ihr dürft wieder vorwärtsgehen."),
  R("Neue Regel: Jeder Satz muss mit dem Buchstaben beginnen, mit dem der vorige Satz aufgehört hat. Wer patzt, nimmt {s:1}.", "Die Buchstabenkette ist gerissen – ihr dürft wieder frei reden."),
  R("Neue Regel: Wer {p2} anschaut, muss lächeln. Grimmige Blicke kosten {s:1}.", "Ihr dürft {p2} wieder ganz neutral anschauen."),
  R("Neue Regel: Wer an der eigenen Kleidung herumzupft, nimmt {s:1}.", "Ihr dürft eure Klamotten wieder zurechtzupfen."),
  R("Neue Regel: Wer redet, balanciert dabei einen Bierdeckel auf dem Kopf. Fällt er runter, gibt es {s:1}.", "Die Bierdeckel dürfen wieder auf den Tisch."),
  R("Neue Regel: Wer vom Klo zurückkommt, liefert einen kurzen Reisebericht ab. Langweilige Berichte kosten {s:1}.", "Klo-Reiseberichte sind nicht mehr nötig."),
  R("Neue Regel: Alles wird so erklärt, als würdet ihr es einem Kindergartenkind erklären. Zu kompliziert? {s:1}.", "Ihr dürft wieder kompliziert reden."),
  R("Neue Regel: Alle bleiben sitzen. Wer ohne Grund aufsteht (Klo ausgenommen), nimmt {s:1}.", "Ihr dürft wieder aufstehen, wann ihr wollt."),
  R("Neue Regel: Wer etwas einschenkt, preist das Getränk an wie ein:e Sommelier:e. Ohne Anpreisung gibt es {s:1}.", "Die Sommelier-Pflicht ist aufgehoben."),
  R("Neue Regel: Handys liegen nur noch mit dem Display nach unten. Wer es umdreht, nimmt {s:1}.", "Eure Handys dürfen wieder nach oben schauen."),
  R("Neue Regel: Wer etwas behauptet, muss eine Quelle nennen – „Hab ich im Radio gehört“ zählt. Ohne Quelle {s:1}.", "Behauptungen brauchen wieder keine Quelle. Wie im Internet."),
  R("Neue Regel: Ellbogen auf dem Tisch kosten {s:1}. Wir sind hier nicht im Wirtshaus. Oder doch?", "Ellbogen dürfen wieder auf den Tisch."),
  R("Neue Regel: Höchstens fünf Wörter pro Satz. Längere Sätze kosten {s:1}.", "Ihr dürft wieder lange Sätze bilden."),
  R("Neue Regel: Wer „ähm“ oder „äh“ sagt, nimmt {s:1}.", "Ähm ... ihr dürft wieder „ähm“ sagen."),
  R("Neue Regel: Alle reden nur noch in Zeitlupe. Wer zu schnell spricht, nimmt {s:1}.", "Ihr dürft wieder in normalem Tempo reden."),
  R("Neue Regel: Wer sein Glas leer hat, stellt es umgedreht hin und ruft „Fertig!“. Vergessen? {s:1}.", "Leere Gläser dürfen wieder still herumstehen."),
  R("Neue Regel: Arbeit und Schule sind tabu. Wer davon erzählt, nimmt {s:1}. Hier ist Feierabend!", "Ihr dürft wieder über die Arbeit jammern."),
  R("Neue Regel: Niemand schenkt sich selbst ein – fragt die Person links von euch. Selbstbedienung kostet {s:1}.", "Ihr dürft euch wieder selbst einschenken."),
  R("Neue Regel: Wer „Weiß nicht“ sagt, nimmt {s:1}. Entscheidungsfreude, bitte!", "Ihr dürft wieder ahnungslos sein."),
  R("Neue Regel: Vor jedem Satz kommt eine Kunstpause von drei Sekunden, wie bei Politiker:innen. Wer drauflosredet, nimmt {s:1}.", "Ihr dürft wieder ohne Kunstpause reden."),
  R("Neue Regel: Wer spricht, steht auf wie im Parlament. Im Sitzen reden kostet {s:1}.", "Das Parlament vertagt sich – ihr dürft wieder im Sitzen reden."),
  R("Neue Regel: Wer das Wort „Gaudi“ sagt, darf {s:1} verteilen.", "„Gaudi“ bringt wieder nichts mehr ein – außer Spaß."),
  R("Neue Regel: Wer spricht, schaut dabei {p} an. Woanders hinschauen kostet {s:1}.", "Ihr müsst {p} nicht mehr anstarren."),
  R("Neue Regel: Wer länger als drei Sekunden für eine Antwort braucht, nimmt {s:1}.", "Ihr dürft wieder in Ruhe nachdenken."),
  R("Neue Regel: Wer sich etwas zu essen nimmt, bietet zuerst allen anderen etwas an. Vergessen kostet {s:1}.", "Ihr dürft wieder ungeniert allein naschen."),
  R("Neue Regel: Wer eine Geschichte erzählt, beendet sie mit „Und die Moral von der Geschicht' ...“. Ohne Moral gibt es {s:1}.", "Geschichten dürfen wieder moralfrei enden."),
  R("Neue Regel: Wer die Hände in die Hosentaschen steckt, nimmt {s:1}. Haltung, bitte!", "Die Hosentaschen sind wieder freigegeben."),
  R("Neue Regel: Wer etwas fallen lässt, ruft „Hoppala!“. Wer es vergisst, nimmt {s:1}.", "Hoppala: Ihr dürft wieder stumm Dinge fallen lassen."),
  R("Neue Regel: Wer zwei Karten hintereinander nichts nehmen musste, nimmt {s:1} – zur Sicherheit.", "Glückspilze werden nicht mehr bestraft."),
];

export default items;
