import type { Level, MixCard } from '../types';

// Gaudi-Mix: neue Regeln, Stufe 3 und 4
const R = (l: Level, t: string, end: string): MixCard => ({ t, l, type: 'regel', end });
const pick = <T,>(arr: T[], i: number) => arr[i % arr.length];

// ───────── Stufe 3 ─────────
const verboten3 = [
  'Prost', 'Spritzer', 'Achterl', 'Wahnsinn', 'geil', 'leiwand', 'Hawara', 'Gspusi', 'Schmäh', 'Liebling',
  'Taxi', 'Kopfweh', 'Sperrstunde', 'Promille', 'Filmriss', 'Schwiegermutter', 'Polizei', 'Rausch', 'morgen',
  'Zigarette', 'Instagram', 'Netflix', 'Chef', 'Döner', 'Mist',
];
const verbotTexte3: [(w: string) => string, (w: string) => string][] = [
  [(w) => `Neue Regel: Wer „${w}“ sagt, nimmt {s:3}. Das wird schwerer, als ihr glaubt.`, (w) => `„${w}“ ist wieder straffrei.`],
  [(w) => `Neue Regel: „${w}“ ist ab sofort verboten. Erwischt? {s:2} – und wer es zuerst bemerkt, verteilt {s:1}.`, (w) => `„${w}“ ist begnadigt.`],
  [(w) => `Neue Regel: Jedes „${w}“ kostet {s:2}. Wiederholungstäter:innen nehmen {s:4}.`, (w) => `„${w}“ darf wieder hemmungslos benutzt werden.`],
];

const satzende3 = [
  'und dann bin ich ohne Hose aufgewacht', 'laut Polizeiprotokoll', 'aber das hab ich nie gesagt', 'bevor das Taxi kam',
  'und ich bereue nichts', 'laut meinem Anwalt', 'unter Tränen', 'bei Vollmond', 'so wahr ich hier sitze',
  'mit drei Promille', 'auf dem Tisch tanzend', 'und die Nachbarn haben applaudiert', "aber erzählt's nicht weiter",
];

const sprechstil3 = [
  'ein lallender Onkel bei der Hochzeitsrede', 'Fußballfans in der Fankurve', 'Shakespeare-Schauspieler:innen',
  'Bauarbeiter:innen, die sich über die Baustelle etwas zurufen', 'Wrestler:innen vor dem großen Kampf',
  'Motivationstrainer:innen', 'Pfarrer:innen bei der Predigt', 'Radiomoderator:innen um sechs Uhr früh',
  'Rapper:innen im Battle', 'Auktionator:innen', 'Opas am Stammtisch', 'Sportreporter:innen beim Elfmeterschießen',
];
const sprechEnde = [
  'Ihr dürft wieder wie ihr selbst reden. Leider.',
  'Die Rolle ist abgelegt – normal reden erlaubt.',
  'Vorhang zu: Ihr dürft wieder normal reden.',
];

const ausloeser3: [string, string, string][] = [
  ['jemand sein Glas leert', 'auf den Tisch trommeln und „Hoch! Hoch! Hoch!“ rufen', 'Leere Gläser werden nicht mehr bejubelt.'],
  ['jemand eine Sprachnachricht aufnimmt', 'im Hintergrund „Wir lieben dich!“ rufen', 'Sprachnachrichten bleiben wieder ungestört.'],
  ['jemand telefoniert', 'im Hintergrund wilde Partygeräusche machen', 'Telefonate dürfen wieder in Ruhe geführt werden.'],
  ['jemand eine Aufgabe verweigert', 'im Chor „Feigling, Feigling!“ singen', 'Verweigerer:innen werden nicht mehr besungen.'],
  ['jemand „Ich muss morgen früh raus“ sagt', 'schallend lachen', 'Frühaufsteher:innen werden nicht mehr ausgelacht.'],
  ['jemand „noch eins“ sagt', '„Noch eins! Noch eins!“ skandieren', 'Schluss mit den Sprechchören.'],
  ['jemand die Musik lauter dreht', '„Eskalation!“ brüllen', 'Lauter drehen ist wieder unkommentiert.'],
  ['der Refrain eines Liedes läuft, das alle kennen', 'aufspringen und mitgrölen', 'Ihr dürft beim Refrain wieder sitzen bleiben.'],
  ['jemand etwas Peinliches beichtet', 'eine Schweigesekunde mit gesenktem Kopf einlegen', 'Beichten bekommen keine Schweigesekunde mehr.'],
  ['jemand eine Jacke, einen Pulli oder einen Schal auszieht', 'johlen und pfeifen wie im Stripclub', 'Ausziehen wird nicht mehr bejohlt.'],
  ['jemand „Ich hab genug“ sagt', 'im Chor „Niemals!“ rufen', 'Wer genug hat, hat wieder genug.'],
  ['jemand eine Geschichte mit „Einmal war ich so betrunken ...“ beginnt', 'sich vorbeugen und „Erzähl!“ rufen', 'Rauschgeschichten bekommen kein Publikum mehr.'],
  ['jemand fragt, wo sein Handy ist', 'unschuldig pfeifen', 'Verlorene Handys sind wieder ernst gemeint.'],
  ['jemand tanzt', 'im Kreis um die Person klatschen', 'Tänzer:innen werden nicht mehr umklatscht.'],
  ['jemand Wasser trinkt', 'respektvoll nicken und „Vernünftig!“ murmeln', 'Wasser trinken bleibt wieder unkommentiert. Trinkt trotzdem welches!'],
  ['jemand Snacks für alle holt', '„Hoch soll sie leben!“ oder „Hoch soll er leben!“ singen', 'Snack-Held:innen werden nicht mehr besungen.'],
  ['jemand kassiert und das Gesicht verzieht', 'die Grimasse nachmachen', 'Grimassen werden nicht mehr nachgeäfft.'],
];

const pose3 = [
  'beim Reden auf einem Bein stehen', 'ihr Oberteil verkehrt herum tragen', 'eine Socke als Handpuppe tragen und nur durch sie sprechen',
  'im Schneidersitz sitzen', 'mit geschlossenen Augen trinken', 'die Brille, Haube oder Kappe von jemand anderem tragen',
  'ihr Getränk mit Strohhalm trinken – auch Bier', 'die Schuhe am falschen Fuß tragen', 'eine Hand auf dem Kopf behalten',
  'beim Lachen aufstehen', 'mit verstellter Stimme reden – jede:r mit einer anderen', 'die Hände hinter dem Rücken halten, außer beim Trinken',
];
const poseEnde = ['Ihr dürft euch wieder normal benehmen.', 'Zurück in die Normalität – die Pose ist aufgehoben.', 'Entspannung: Die Regel ist vorbei.'];

const kassier3 = [
  'auf einem Bein stehen', 'die Augen schließen', 'sich vorher vor der Runde verbeugen', 'ein Kampfgebrüll ausstoßen',
  'den Arm mit der Person rechts verhaken', 'einen Schmollmund ziehen', 'dramatisch „Ich bereue nichts!“ rufen',
  'einen Tierlaut machen', 'auf dem Boden sitzen', 'einen Toast auf die Person ausbringen, die die Strafe verteilt hat',
  'eine Lebensweisheit verkünden', 'begründen, warum man es verdient hat', 'die Hand von {p} halten',
  'ein Gesicht machen wie beim Biss in eine Zitrone', 'vorher auf Italienisch bis zehn zählen',
];
const kassierEnde = ['Kassieren geht wieder ohne Extra-Einlage.', 'Die Kassier-Zeremonie ist abgeschafft.', 'Strafen dürfen wieder schmucklos genommen werden.'];

const belohnung3 = [
  'ein ganzes Glas Wasser austrinkt', 'jemanden aus der Runde huckepack einmal durchs Zimmer trägt',
  'ein improvisiertes Liebesgedicht an {p} vorträgt', 'sich von {p2} schminken lässt', 'eine echte Peinlichkeit beichtet',
  'der letzten Ex-Beziehung ein freundliches „Alles Gute!“ schreibt', 'eine Minute lang die Plank hält',
  'jemandem aus der Runde ein Liebeslied vorsingt', 'jemanden anruft und „Ich vermisse dich!“ sagt', 'zehn Liegestütze schafft',
  'eine Wahrheit erzählt, die die Runde schockiert', 'freiwillig die eigene Bildschirmzeit herzeigt', 'den Abwasch übernimmt',
];
const belohnungEnde3 = ['Die Belohnung ist gestrichen.', 'Das Prämiensystem ist pleite.', 'Heldentaten sind wieder unbezahlt.'];

const privileg3 = [
  'mit Brille', 'mit Tattoo', 'in Jeans', 'mit Haustier', 'mit Führerschein', 'mit Bart', 'mit lackierten Nägeln',
  'mit Ohrringen', 'mit weißen Socken', 'mit Geburtstag im Sommer', 'mit einem Vornamen, der mit einem Vokal beginnt',
  'mit Schuhen an den Füßen', 'mit Sommersprossen', 'mit Locken', 'mit Geschwistern',
];

// ───────── Stufe 4 ─────────
const verboten4 = [
  'Orgasmus', 'Kondom', 'Höschen', 'Unterhose', 'Dreier', 'Fetisch', 'Stellung', 'kuscheln', 'Busen', 'Po',
  'Zunge', 'Lust', 'feucht', 'hart', 'Vorspiel', 'Quickie', 'Schlafzimmer', 'Porno', 'knutschen', 'Höhepunkt',
];
const verbotTexte4: [(w: string) => string, (w: string) => string][] = [
  [(w) => `Neue Regel: „${w}“ ist verboten. Wer es sagt, nimmt {s:2} – wer es sexy umschreibt, verteilt {s:1}.`, (w) => `„${w}“ ist wieder erlaubt. Ihr Ferkel.`],
  [(w) => `Neue Regel: Wer „${w}“ sagt, nimmt {s:3} und muss rot werden – oder so tun.`, (w) => `„${w}“ darf wieder ungeniert gesagt werden.`],
  [(w) => `Neue Regel: Das Wort „${w}“ ist ab jetzt zu heiß für diese Runde. Jedes „${w}“ kostet {s:2}.`, (w) => `„${w}“ hat sich abgekühlt und ist wieder erlaubt.`],
];

const satzende4 = [
  'nackt', 'mit Handschellen', 'bei Kerzenlicht', 'ohne Unterwäsche', 'und dann wurde gestöhnt', 'auf dem Küchentisch',
  'mit verbundenen Augen', 'bis zum Morgengrauen', 'in Spitzenunterwäsche', 'mit Massageöl', 'laut und hemmungslos',
  'im Hotelzimmer', 'ganz langsam',
];

const ritual4 = [
  'der Person neben euch über den Arm streicheln – wenn sie mag', 'euch lasziv über die Lippen lecken',
  'verführerisch „Mhmmm“ hauchen', 'langsam mit dem Finger über den Glasrand streichen', 'einmal leise stöhnen',
  'jemandem einen Schlafzimmerblick zuwerfen', 'anzüglich die Augenbrauen hochziehen', '„Cheers, Baby“ hauchen',
  '{p} einen Schlafzimmerblick zuwerfen', 'euch auf die Unterlippe beißen', 'das Glas an euren Hals halten wie in einer Parfumwerbung',
  'der Person rechts etwas Unanständiges zuflüstern – wenn sie mag',
];
const ritualEnde4 = ['Trinken ist wieder jugendfrei.', 'Das heiße Trink-Ritual ist abgekühlt.', 'Ihr dürft wieder ganz unerotisch trinken.'];

const ausloeser4: [string, string, string][] = [
  ['jemand etwas Zweideutiges sagt', 'im Chor „... sagte sie!“ oder „... sagte er!“ rufen', 'Zweideutiges bleibt wieder unkommentiert.'],
  ['jemand von einem Date erzählt', '„Und dann? Und dann?“ fordern', 'Date-Geschichten dürfen wieder enden, wo sie wollen.'],
  ['jemand eine Banane, Gurke oder Wurst erwähnt', 'anzüglich kichern', 'Gemüse ist wieder nur Gemüse.'],
  ['jemand sich durch die Haare fährt', 'anerkennend „Rrrrr“ schnurren', 'Ihr müsst nicht mehr schnurren.'],
  ['jemand ein Kleidungsstück ablegt', 'Stripclub-Musik summen', 'Die Stripclub-Musik ist verstummt.'],
  ['jemand sich die Lippen leckt', 'sich Luft zufächeln', 'Ihr dürft aufhören zu fächeln.'],
  ['jemand eine Massage gibt oder bekommt', 'neidisch „Ich auch!“ rufen', 'Massagen sind wieder neidfrei.'],
  ['jemand vom eigenen Liebesleben erzählt', 'gespannt das Kinn auf die Hände stützen', 'Liebesleben-Geschichten bekommen keine Groupies mehr.'],
  ['jemand den Namen eines Schwarms nennt', 'im Chor „Uuuuh!“ rufen', 'Schwärme werden nicht mehr beuuuht.'],
  ['jemand Schlagobers, Honig oder Schokolade erwähnt', 'vielsagend grinsen', 'Süßes ist wieder unschuldig.'],
  ['jemand „Handschellen“ sagt', 'die Handgelenke überkreuzen', 'Die Handgelenke sind wieder frei.'],
  ['jemand von „gestern Nacht“ spricht', '„Details!“ fordern', 'Gestern Nacht bleibt wieder Privatsache.'],
  ['jemand sich streckt oder räkelt', 'anerkennend pfeifen', 'Strecken ist wieder pfeiffrei.'],
];

const themen4: [string, string][] = [
  ['eure ersten Male', 'Genug vom ersten Mal – ihr dürft wieder über alles reden.'],
  ['eure Fantasien', 'Die Fantasie-Stunde ist vorbei.'],
  ['peinliche Bettgeschichten', 'Die peinlichen Bettgeschichten haben Pause.'],
  ['Unterwäsche', 'Ihr dürft wieder über Oberbekleidung reden.'],
  ['Turn-ons', 'Ihr dürft wieder über abtörnende Dinge wie Steuern reden.'],
  ['Turn-offs', 'Die Turn-off-Liste ist geschlossen.'],
  ['Sexspielzeug', 'Das Spielzeug darf zurück in die Lade.'],
  ['Dirty Talk', 'Ihr dürft wieder sauber reden.'],
];

const sprechstil4 = [
  'Sprecher:innen eines Erotik-Hörbuchs', 'Figuren aus einem kitschigen Liebesroman', 'Verführer:innen aus einer Telenovela',
  'französische Liebhaber:innen', 'Moderator:innen einer Nacht-Talkshow über Sex', 'Sexualtherapeut:innen',
  'der Erzähler einer Tierdoku über Paarungsrituale', 'Sänger:innen einer Schmuse-Ballade',
];

const belohnung4 = [
  'jemanden mit einem einzigen Satz erröten lässt', 'eine erotische Geschichte in drei Sätzen erzählt',
  'jemandem auf Wunsch eine Nackenmassage gibt', 'den besten Anmachspruch des Abends bringt', 'ein Geheimnis aus dem Schlafzimmer verrät',
  'mit Dirty Talk über Gemüse jemanden zum Kichern bringt', 'eine verführerische Liebeserklärung an ein Möbelstück hält',
  'den eigenen größten Turn-on verrät', 'zehn Sekunden lang einen Striptease andeutet – angezogen bleibt',
  'die Runde mit dem sinnlichsten Augenaufschlag überzeugt',
];

const items: MixCard[] = [
  // Stufe 3
  ...verboten3.map((w, i) => R(3, pick(verbotTexte3, i)[0](w), pick(verbotTexte3, i)[1](w))),
  ...satzende3.map((x) => R(3, `Neue Regel: Jeder Satz endet ab jetzt mit „... ${x}“. Wer es vergisst, nimmt {s:2}.`, `Sätze dürfen wieder ohne „${x}“ enden.`)),
  ...sprechstil3.map((x, i) => R(3, `Neue Regel: Ab jetzt redet die ganze Runde wie ${x}. Wer zu normal klingt, nimmt {s:2}.`, pick(sprechEnde, i))),
  ...ausloeser3.map(([a, b, end]) => R(3, `Neue Regel: Jedes Mal, wenn ${a}, müssen alle ${b}. Wer nicht mitmacht, nimmt {s:2}.`, end)),
  ...pose3.map((x, i) => R(3, `Neue Regel: Ab jetzt müssen alle ${x}. Wer es vergisst, nimmt {s:2}.`, pick(poseEnde, i))),
  ...kassier3.map((x, i) => R(3, `Neue Regel: Wer kassiert, muss dabei ${x}. Sonst gibt es {s:1} extra.`, pick(kassierEnde, i))),
  ...belohnung3.map((x, i) => R(3, `Neue Regel: Wer ${x}, darf {s:3} verteilen.`, pick(belohnungEnde3, i))),
  ...privileg3.map((x) =>
    R(3, `Neue Regel: Alle ${x} sind ab jetzt privilegiert: Sie dürfen bei jeder Strafe {s:1} davon an jemand anderen abschieben.`, `Die Privilegien für alle ${x} sind abgeschafft.`),
  ),
  R(3, "Neue Regel: Wer kassiert, gibt die Hälfte (aufgerundet) an die Person rechts weiter. Geteiltes Leid ist halbes Leid.", "Ab jetzt wird wieder allein gelitten."),
  R(3, "Neue Regel: Jede Karte wird vor dem Vorlesen geküsst. Wer es vergisst, nimmt {s:2}.", "Die Karten müssen nicht mehr geküsst werden."),
  R(3, "Neue Regel: Wer einen Raum betritt, legt einen großen Auftritt hin wie im Actionfilm. Unspektakuläre Auftritte kosten {s:2}.", "Ihr dürft Räume wieder unspektakulär betreten."),
  R(3, "Neue Regel: Die Person mit dem vollsten Glas darf nach jeder Karte {s:1} verteilen. Langsam trinken zahlt sich aus.", "Volle Gläser bringen keine Macht mehr."),
  R(3, "Neue Regel: Alle sprechen die Person links mit einem selbst erfundenen Adelstitel an – „Gräfin von Gemischter Satz“. Vergessen kostet {s:2}.", "Der Adel ist abgeschafft. Schon wieder."),
  R(3, "Neue Regel: Jede:r tauscht das Getränk mit der Person rechts. Wer zurücktauscht, nimmt {s:3}.", "Jede:r darf das eigene Getränk zurück."),
  R(3, "Neue Regel: Wer zufällig etwas sagt, das sich reimt, darf {s:2} verteilen.", "Reime bringen wieder nichts mehr ein."),
  R(3, "Neue Regel: {p} und {p2} dürfen nur noch gemeinsam reden – abwechselnd ein Wort. Wer allein spricht, nimmt {s:3}.", "{p} und {p2} dürfen wieder solo reden."),
  R(3, "Neue Regel: Wer {p} anlügt, nimmt {s:3}. Wer {p} die Wahrheit sagt, nimmt {s:1}. Viel Spaß.", "Gespräche mit {p} sind wieder kostenlos."),
  R(3, "Neue Regel: Die nächste Nachricht, die jemand bekommt, wird laut vorgelesen. Wer schummelt, nimmt {s:4}.", "Eingehende Nachrichten sind wieder privat."),
  R(3, "Neue Regel: Wer {s:4} oder mehr auf einmal kassiert, darf sich ein Lied wünschen, und alle tanzen dazu. Wer nicht tanzt, nimmt {s:2}.", "Die Trost-Disco ist geschlossen."),
  R(3, "Neue Regel: Ihr kommuniziert nur noch mit Gesten und Pantomime. Jedes gesprochene Wort kostet {s:2}.", "Ihr dürft wieder Wörter benutzen. Halleluja."),
  R(3, "Neue Regel: Wer ein Wort mit „Bier“ drin sagt – Bierdeckel, Biergarten, Bierbauch –, nimmt {s:2}.", "Bier-Wörter sind wieder straffrei."),
  R(3, "Neue Regel: Wer eine Aufgabe verweigert, singt stattdessen ein Lied in voller Länge – oder nimmt {s:3} extra.", "Verweigern geht wieder ohne Ständchen."),
  R(3, "Neue Regel: Wer kassiert, sucht sich eine Person aus, die {s:1} mitnimmt. Leiden liebt Gesellschaft.", "Ab jetzt leidet wieder jede:r allein."),
  R(3, "Neue Regel: Nach jeder Karte zeigt die vorlesende Person auf jemanden, der {s:1} nimmt. Ohne Begründung.", "Willkürliches Zeigen ist wieder abgeschafft."),
  R(3, "Neue Regel: Ihr redet nur noch in der Vergangenheit, als wäre der Abend schon vorbei. Präsens kostet {s:2}.", "Ihr dürft wieder in der Gegenwart leben."),
  R(3, "Neue Regel: Ihr redet nur noch in der Zukunft, wie Wahrsager:innen – „Ich werde jetzt trinken.“ Andere Zeitformen kosten {s:2}.", "Die Zukunft ist vorbei, die Gegenwart wieder erlaubt."),
  R(3, "Neue Regel: Niemand antwortet mehr direkt – nur über eine dritte Person: „Sag {p2}, dass ich Ja sage.“ Direkte Antworten kosten {s:2}.", "Ihr dürft euch wieder direkt antworten."),
  R(3, "Neue Regel: Jeder Weg durch den Raum wird getanzt wie in einem Musical. Wer normal geht, nimmt {s:2}.", "Das Musical ist abgesetzt."),
  R(3, "Neue Regel: Wer zweimal hintereinander verliert, darf eine:n Beschützer:in wählen, der/die die nächste Strafe übernimmt.", "Die Beschützer:innen haben wieder frei."),
  R(3, "Neue Regel: Ab sofort wird jeder Satz geschrien wie im lautesten Club der Stadt. Wer normal redet, nimmt {s:2}.", "Ihr dürft wieder in Zimmerlautstärke reden. Die Nachbarn danken."),
  R(3, "Neue Regel: Wer sein Handy benutzt, gibt es danach {p} – {p} darf durch die letzten fünf Fotos scrollen. Oder {s:3}.", "Eure Handys sind wieder sicher vor {p}."),
  R(3, "Neue Regel: Wer {p3} berührt, singt {p3} ein Liebeslied vor – oder nimmt {s:3}.", "{p3} darf wieder ohne Ständchen berührt werden."),
  R(3, "Neue Regel: Wer die Musik leiser dreht, nimmt {s:3}. Wer sie lauter dreht, verteilt {s:1}.", "Die Lautstärke ist wieder Verhandlungssache."),
  R(3, "Neue Regel: Sitzen ist verboten – Stehparty! Wer sitzt, nimmt {s:2}.", "Ihr dürft euch wieder hinsetzen. Eure Füße danken."),
  R(3, "Neue Regel: Wer sich beschwert, dass das Spiel zu hart ist, nimmt {s:3}.", "Ihr dürft euch wieder beschweren."),
  R(3, "Neue Regel: Läuft ein neues Lied, ruft ihr so schnell wie möglich den Titel. Der/die Langsamste nimmt {s:2}.", "Ihr müsst Lieder nicht mehr erraten."),
  R(3, "Neue Regel: Wer über Politik redet, nimmt {s:3}. Heute regiert die Gaudi.", "Politik ist wieder erlaubt – auf eigene Gefahr."),
  R(3, "Neue Regel: Wer über Geld redet, nimmt {s:2}.", "Ihr dürft wieder über Geld reden, ihr Spießer."),
  R(3, "Neue Regel: {p} wird ab jetzt gesiezt und hofiert. Wer {p} duzt, nimmt {s:2}.", "{p} darf wieder geduzt werden."),
  R(3, "Neue Regel: {p} legt für jede Person einen Satz fest, den sie nicht sagen darf. Wer den eigenen Verbotssatz sagt, nimmt {s:3}.", "Die persönlichen Verbotssätze sind aufgehoben."),
  R(3, "Neue Regel: Die Person rechts flüstert euch ein Geheimwort zu, das ihr unauffällig in Sätze einbauen müsst. Wer dabei ertappt wird, nimmt {s:2}. Wer es unbemerkt schafft, verteilt {s:2}.", "Die Geheimwörter haben ausgedient."),
  R(3, "Neue Regel: Neben jedem Getränk steht ab jetzt ein Glas Wasser. Wer keins hat, nimmt {s:2} – von seinem Wasser.", "Das Wasserglas ist wieder freiwillig. Trinkt trotzdem!"),
  R(3, "Neue Regel: Nach jeder Karte stimmt die Runde ab, wer am langweiligsten war. Diese Person nimmt {s:2}.", "Die Langweiler-Wahl ist abgeschafft."),
  R(3, "Neue Regel: Wer ein Kleidungsstück ablegt (Jacke, Schal, Pulli), bekommt Applaus und darf {s:2} verteilen.", "Ausziehen wird nicht mehr belohnt. Vorerst."),
  R(3, "Neue Regel: Wer über einen Insider-Witz lacht, den nicht alle kennen, muss ihn erklären – oder {s:3} nehmen.", "Insider dürfen wieder geheim bleiben."),
  R(3, "Neue Regel: Sprachnachrichten werden nur noch laut für alle abgespielt. Handy ans Ohr kostet {s:3}.", "Sprachnachrichten dürfen wieder leise gehört werden."),
  R(3, "Neue Regel: Wer eine Strafe kassiert, darf {p} zu Schnick-Schnack-Schnuck herausfordern. Gewinnt ihr, nimmt {p} sie.", "{p} muss keine Strafen mehr verteidigen."),
  R(3, "Neue Regel: Bei jeder neuen Karte wechseln alle die Plätze wie bei der Reise nach Jerusalem. Wer zuletzt einen Platz findet, nimmt {s:2}.", "Die Reise nach Jerusalem ist beendet."),
  R(3, "Neue Regel: Jedes Foto, das heute gemacht wird, landet sofort in einer Gruppe mit allen hier. Heimliche Fotos kosten {s:3}.", "Fotos dürfen wieder privat bleiben."),
  R(3, "Neue Regel: Jede:r darf einmal „Einspruch!“ rufen und eine Strafe an die Person zurückgeben, die sie verteilt hat. Wer zweimal Einspruch ruft, nimmt {s:3}.", "Einsprüche sind nicht mehr zulässig."),
  R(3, "Neue Regel: Wer sich über eine Strafe aufregt, nimmt {s:2} zusätzlich. Lächeln und kassieren!", "Ihr dürft euch wieder über Strafen aufregen."),
  R(3, "Neue Regel: Wer einen Promi erwähnt, liefert sofort eine Imitation. Ohne Imitation gibt es {s:2}.", "Promis dürfen wieder ohne Imitation erwähnt werden."),
  R(3, "Neue Regel: Lall-Modus! Alle reden, als wäre es fünf Uhr früh nach einer langen Nacht – aber verständlich. Wer zu nüchtern klingt, nimmt {s:2}.", "Der Lall-Modus ist beendet. Hoffentlich."),
  R(3, "Neue Regel: Wer eine Karte erfüllt, ohne mit der Wimper zu zucken, darf {s:2} verteilen. Wer jammert, nimmt sie.", "Jammern ist wieder gratis."),
  R(3, "Neue Regel: Jede:r sucht sich ein Lieblingswort von {p} aus. Sagt {p} eines davon, nehmen alle anderen {s:1}.", "{p} kann wieder sagen, was {p} will, ohne Kollateralschaden."),
  R(3, "Neue Regel: Wer am Handy erwischt wird, muss den letzten Chat laut vorlesen – oder {s:3} nehmen.", "Handys sind wieder vorlesefrei."),
  R(3, "Neue Regel: Wer vom Klo zurückkommt, muss sich von der Runde abtasten lassen wie am Flughafen – rein symbolisch, mit Piepsgeräusch. Wer verweigert, nimmt {s:2}.", "Die Sicherheitskontrolle ist abgebaut."),
  R(3, "Neue Regel: Die Runde spricht nur noch über {p}, als wäre {p} nicht da. {p} darf nicht reagieren – sonst {s:2}.", "{p} ist wieder anwesend. Willkommen zurück!"),
  R(3, "Neue Regel: Wer etwas erzählt, muss mindestens einmal dramatisch auf den Tisch hauen. Ohne Tischhauer gibt es {s:2}.", "Der Tisch hat sich erholt – keine Pflicht-Hauer mehr."),
  R(3, "Neue Regel: Wer mit jemandem anstößt, muss ihm oder ihr ein Geheimnis ins Ohr flüstern. Kein Geheimnis? {s:2}.", "Anstoßen geht wieder ohne Geheimnisverrat."),
  R(3, "Neue Regel: Jede:r muss eine Haarspange, ein Gummiband oder eine Serviette im Haar tragen. Wer es verliert, nimmt {s:2}.", "Der Haarschmuck darf wieder abgenommen werden."),
  R(3, "Neue Regel: Wer kassiert, darf dabei nicht lächeln. Lächeln beim Trinken kostet {s:2} extra.", "Ihr dürft beim Trinken wieder grinsen."),

  // Stufe 4
  ...verboten4.map((w, i) => R(4, pick(verbotTexte4, i)[0](w), pick(verbotTexte4, i)[1](w))),
  ...satzende4.map((x) => R(4, `Neue Regel: Jeder Satz endet ab jetzt mit „... ${x}“. Wer es vergisst, nimmt {s:2}.`, `Sätze dürfen wieder ohne „${x}“ enden. Schade eigentlich.`)),
  ...ritual4.map((x, i) => R(4, `Neue Regel: Vor jedem Schluck müsst ihr ${x}. Wer es vergisst, nimmt {s:2}.`, pick(ritualEnde4, i))),
  ...ausloeser4.map(([a, b, end]) => R(4, `Neue Regel: Immer wenn ${a}, müssen alle ${b}. Der/die Letzte nimmt {s:2}.`, end)),
  ...themen4.map(([x, end]) => R(4, `Neue Regel: Ihr dürft nur noch über ${x} reden. Wer das Thema wechselt, nimmt {s:2}.`, end)),
  ...sprechstil4.map((x, i) => R(4, `Neue Regel: Alle reden ab jetzt wie ${x}. Wer zu unsexy klingt, nimmt {s:2}.`, pick(sprechEnde, i))),
  ...belohnung4.map((x, i) => R(4, `Neue Regel: Wer ${x}, darf {s:3} verteilen.`, pick(['Die heißen Prämien sind gestrichen.', 'Das Belohnungssystem hat sich abgekühlt.', 'Keine Belohnungen mehr – es war schön.'], i))),
  R(4, "Neue Regel: Wer {p} berührt, haucht danach ein sinnliches „Mhmm“. Vergessen kostet {s:2}.", "{p} darf wieder ohne Soundeffekt berührt werden."),
  R(4, "Neue Regel: Jede Karte wird vorgelesen, als wäre sie ein Sexting. Zu brav vorgelesen? {s:2}.", "Die Karten dürfen wieder brav klingen."),
  R(4, "Neue Regel: Wer ein Kleidungsstück wieder anzieht, das bei einer Aufgabe ausgezogen wurde, nimmt {s:3}.", "Ihr dürft euch wieder anziehen. Erkältungen sind unsexy."),
  R(4, "Neue Regel: Alle rücken so nah zusammen, dass sich die Knie berühren – wenn alle einverstanden sind. Wer abrückt, nimmt {s:2}.", "Ihr dürft wieder Abstand halten."),
  R(4, "Neue Regel: Wer eine Frage über das eigene Sexleben nicht beantwortet, nimmt {s:3}. Ehrlichkeit ist sexy.", "Euer Sexleben ist wieder Privatsache."),
  R(4, "Neue Regel: Jede:r flüstert der Person links ein heißes Wort ins Ohr, das sie ab jetzt in jeden Satz einbauen muss. Vergessen? {s:2}.", "Die heißen Wörter sind wieder freigegeben."),
  R(4, "Neue Regel: Ihr redet über euer Getränk, als wäre es eure Affäre – „Komm her, du Süßer.“ Wer es wie ein normales Getränk behandelt, nimmt {s:2}.", "Eure Getränke sind wieder nur Getränke."),
  R(4, "Neue Regel: Geflirtet wird nur noch mit vollem Körpereinsatz – Haare werfen, Lippen beißen, Blicke. Halbherziges Flirten kostet {s:2}.", "Flirten darf wieder halbherzig sein."),
  R(4, "Neue Regel: Jede Zahl wird durch „69“ ersetzt. Wer eine andere Zahl sagt, nimmt {s:2}.", "Zahlen sind wieder vielfältig."),
  R(4, "Neue Regel: Wer nebeneinander auf Couch oder Bank sitzt, hält Händchen – wenn beide mögen. Wer loslässt, nimmt {s:2}.", "Ihr dürft eure Hände wieder für euch behalten."),
  R(4, "Neue Regel: Jede:r spricht die Person links mit einem anzüglichen Kosenamen an – „Sahneschnitte“, „Zuckerpopo“, „Sexy Hexy“. Vergessen kostet {s:2}.", "Die anzüglichen Kosenamen sind zurückgezogen."),
  R(4, "Neue Regel: Alles Essbare bekommt einen erotischen Namen – „Lustgurke“, „Verführungskeks“. Wer etwas normal benennt, nimmt {s:2}.", "Essen heißt wieder Essen."),
  R(4, "Neue Regel: Wer {p2} anschaut, beißt sich dabei verführerisch auf die Lippe. Vergessen kostet {s:2}.", "Ihr dürft {p2} wieder ganz unschuldig anschauen."),
  R(4, "Neue Regel: Gegessen wird nur noch so sinnlich wie in einer Schokoladenwerbung. Gieriges Essen kostet {s:2}.", "Ihr dürft wieder gierig essen."),
  R(4, "Neue Regel: Jede Strafe braucht eine heiße Begründung: „Ich trinke, weil {p2} so gut aussieht.“ Ohne Begründung gibt es {s:1} extra.", "Strafen brauchen wieder keine heiße Begründung."),
  R(4, "Neue Regel: Vor jedem Duell schauen sich beide fünf Sekunden tief in die Augen. Wer dabei lacht, nimmt {s:2}.", "Duelle starten wieder ohne Vorspiel."),
  R(4, "Neue Regel: Wer etwas fallen lässt, hebt es so sexy wie möglich auf. Unsexy Bücken kostet {s:2}.", "Ihr dürft euch wieder ganz unsexy bücken."),
  R(4, "Neue Regel: Ein Nein ist ein Nein – und das ist sexy. Wer jemanden nach einem Nein überreden will, nimmt {s:4}.", "Die Strafe ist aufgehoben – aber Nein heißt natürlich weiterhin Nein."),
  R(4, "Neue Regel: Wer sich nachschenkt, zelebriert das Einschenken so erotisch wie möglich. Langweiliges Einschenken kostet {s:2}.", "Einschenken darf wieder unerotisch sein."),
  R(4, "Neue Regel: Jede:r lockert ein Kleidungsstück – Knopf auf, Ärmel hoch, Schuh aus. Wer es wieder richtet, nimmt {s:2}.", "Ihr dürft euch wieder ordentlich herrichten."),
  R(4, "Neue Regel: Statt zu lachen, wird sinnlich geseufzt. Normales Lachen kostet {s:2}.", "Ihr dürft wieder lachen statt seufzen."),
  R(4, "Neue Regel: Wer {p} ein Kompliment macht, muss es auf einen Körperteil beziehen – „Deine Ellbogen sind der Wahnsinn.“ Andere Komplimente kosten {s:2}.", "{p} bekommt wieder ganz normale Komplimente."),
  R(4, "Neue Regel: Alle tragen ein Kleidungsstück von jemand anderem aus der Runde – getauscht wird nur mit Einverständnis. Wer zurücktauscht, nimmt {s:3}.", "Jede:r darf die eigenen Sachen zurück."),
  R(4, "Neue Regel: Kuschelpflicht! Wer mehr als eine Armlänge von allen anderen entfernt sitzt, nimmt {s:2}.", "Ihr dürft wieder auf Abstand gehen."),
  R(4, "Neue Regel: Wer beim Reden die eigenen Lippen berührt, nimmt {s:2}. Ja, ihr macht das öfter, als ihr glaubt.", "Eure Lippen dürfen wieder angefasst werden."),
  R(4, "Neue Regel: Bei jeder neuen Karte krault jede:r der Person links kurz den Nacken – wenn beide mögen. Wer es vergisst, nimmt {s:1}.", "Der Nackenkraul-Service ist eingestellt."),
  R(4, "Neue Regel: Statt zu klatschen, wird gestöhnt. Wer klatscht, nimmt {s:2}.", "Ihr dürft wieder ganz normal klatschen."),
  R(4, "Neue Regel: Wer aufsteht, räkelt und streckt sich dabei lasziv. Einfach aufstehen kostet {s:2}.", "Ihr dürft wieder ohne Räkeln aufstehen."),
  R(4, "Neue Regel: Bei jeder Aufgabe mit Körperkontakt wird vorher laut „Darf ich?“ gefragt. Wer nicht fragt, nimmt {s:3}.", "Die Darf-ich-Regel ist vorbei – fragen bleibt trotzdem sexy."),
  R(4, "Neue Regel: Jede Strafe wird mit einem anzüglichen Spruch eingeleitet: „Ich nehm's, wie's kommt.“ Ohne Spruch {s:1} extra.", "Strafen kommen wieder ohne Spruch."),
  R(4, "Neue Regel: Geflirtet wird nur noch mit den Augen. Wer mit Worten flirtet, nimmt {s:2}.", "Ihr dürft wieder mit Worten flirten."),
  R(4, "Neue Regel: Jede Karte wird vor dem Ausführen mit einem lasziven „Ohhh ja!“ kommentiert. Wer es vergisst, nimmt {s:2}.", "Die Karten bekommen kein „Ohhh ja!“ mehr."),
];

export default items;
