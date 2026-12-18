import type { SpyLocation } from './types';
import SPYFALL_x_1 from './more/SPYFALL.x-1';
import SPYFALL_x_2 from './more/SPYFALL.x-2';

export const SPYFALL: SpyLocation[] = [
  {
    ort: 'Heuriger',
    emoji: '🍷',
    rollen: ['Wirt', 'Kellnerin', 'Stammgast', 'Ziehharmonikaspieler', 'Weinbauer', 'Tourist', 'Taxifahrer', 'Betrunkener Onkel'],
  },
  {
    ort: 'Skihütte',
    emoji: '⛷️',
    rollen: ['Hüttenwirt', 'Skilehrer', 'Kellnerin', 'DJ', 'Bergretter', 'Skianfänger', 'Snowboarder', 'Liftwart'],
  },
  {
    ort: 'Wiener Kaffeehaus',
    emoji: '☕',
    rollen: ['Ober', 'Stammgast', 'Zeitungsleser', 'Konditor', 'Schriftsteller', 'Tourist', 'Pensionistin', 'Klavierspieler'],
  },
  {
    ort: 'Prater',
    emoji: '🎡',
    rollen: ['Riesenrad-Betreiber', 'Zuckerwattenverkäufer', 'Kind', 'Schausteller', 'Liebespaar', 'Tourist', 'Taschendieb', 'Losverkäufer'],
  },
  {
    ort: 'Bundesheer-Kaserne',
    emoji: '🪖',
    rollen: ['Rekrut', 'Ausbildner', 'Koch', 'Offizier', 'Sanitäter', 'Wachsoldat', 'Kraftfahrer', 'Militärmusiker'],
  },
  {
    ort: 'Zeltfest',
    emoji: '🍺',
    rollen: ['Feuerwehrmann', 'Bürgermeister', 'Blasmusiker', 'Kellnerin', 'Bauer', 'Schankbursch', 'Jugendlicher', 'Betrunkener'],
  },
  {
    ort: 'Würstelstand',
    emoji: '🌭',
    rollen: ['Würstelmann', 'Nachtschwärmer', 'Taxifahrer', 'Polizist', 'Tourist', 'Student', 'Bauarbeiter', 'Obdachloser'],
  },
  {
    ort: 'Christkindlmarkt',
    emoji: '🎄',
    rollen: ['Punschverkäufer', 'Standlerin', 'Tourist', 'Kind', 'Christkind', 'Musiker', 'Taschendieb', 'Glühwein-Fan'],
  },
  {
    ort: 'Opernball',
    emoji: '💃',
    rollen: ['Debütantin', 'Baumeister Lugner', 'Opernsänger', 'Kellner', 'Politiker', 'Journalist', 'Security', 'Tanzlehrer'],
  },
  {
    ort: 'Almhütte',
    emoji: '🐄',
    rollen: ['Sennerin', 'Wanderer', 'Bauer', 'Jäger', 'Kuh', 'Bergführer', 'Hüttenhund', 'Mountainbiker'],
  },
  {
    ort: 'Bim',
    emoji: '🚋',
    rollen: ['Fahrer', 'Kontrolleur', 'Schwarzfahrer', 'Pensionist', 'Schülerin', 'Tourist', 'Mutter mit Kinderwagen', 'Musiker'],
  },
  {
    ort: 'Trafik',
    emoji: '📰',
    rollen: ['Trafikant', 'Raucher', 'Lottospieler', 'Pensionist', 'Schüler', 'Zeitungsbote', 'Tourist', 'Stammkunde'],
  },
  {
    ort: 'Wiener Staatsoper',
    emoji: '🎭',
    rollen: ['Dirigent', 'Sopranistin', 'Platzanweiserin', 'Stehplatzbesucher', 'Kritiker', 'Garderobiere', 'Ballerina', 'Souffleur'],
  },
  {
    ort: 'Thermalbad',
    emoji: '♨️',
    rollen: ['Bademeister', 'Masseurin', 'Pensionist', 'Kurgast', 'Rezeptionistin', 'Saunameister', 'Arzt', 'Kind'],
  },
  {
    ort: 'Flugzeug',
    emoji: '✈️',
    rollen: ['Pilot', 'Co-Pilot', 'Flugbegleiterin', 'Passagier in der ersten Klasse', 'Passagier mit Flugangst', 'Mechaniker', 'Air Marshal', 'Baby'],
  },
  {
    ort: 'Krankenhaus',
    emoji: '🏥',
    rollen: ['Chirurg', 'Krankenschwester', 'Patient', 'Besucher', 'Primar', 'Anästhesist', 'Reinigungskraft', 'Sanitäter'],
  },
  {
    ort: 'Piratenschiff',
    emoji: '🏴‍☠️',
    rollen: ['Kapitän', 'Steuermann', 'Schiffskoch', 'Gefangener', 'Matrose', 'Ausguck', 'Schatzmeister', 'Papagei'],
  },
  {
    ort: 'Polizeistation',
    emoji: '👮',
    rollen: ['Kommissar', 'Streifenpolizist', 'Verdächtiger', 'Anwalt', 'Zeuge', 'Journalist', 'Kriminaltechniker', 'Sekretärin'],
  },
  {
    ort: 'Schule',
    emoji: '🏫',
    rollen: ['Direktor', 'Lehrerin', 'Schüler', 'Schulwart', 'Elternvertreter', 'Klassensprecher', 'Nachhilfelehrer', 'Schulärztin'],
  },
  {
    ort: 'Supermarkt',
    emoji: '🛒',
    rollen: ['Kassiererin', 'Filialleiter', 'Regalbetreuer', 'Kunde', 'Ladendieb', 'Fleischhauer', 'Kind', 'Lieferant'],
  },
  {
    ort: 'Restaurant',
    emoji: '🍽️',
    rollen: ['Koch', 'Kellner', 'Gast', 'Sommelier', 'Tellerwäscher', 'Restaurantkritiker', 'Oberkellner', 'Musiker'],
  },
  {
    ort: 'Bank',
    emoji: '🏦',
    rollen: ['Bankdirektor', 'Kassier', 'Kunde', 'Bankräuber', 'Sicherheitsmann', 'Kreditberater', 'Geldtransporter', 'Reinigungskraft'],
  },
  {
    ort: 'Hotel',
    emoji: '🏨',
    rollen: ['Rezeptionist', 'Zimmermädchen', 'Portier', 'Gast', 'Hoteldirektor', 'Barkeeper', 'Koch', 'Hochzeitspaar'],
  },
  {
    ort: 'Kino',
    emoji: '🎬',
    rollen: ['Kartenverkäufer', 'Popcornverkäufer', 'Filmvorführer', 'Liebespaar', 'Kritiker', 'Kind', 'Platzanweiser', 'Raubkopierer'],
  },
  {
    ort: 'Zirkus',
    emoji: '🎪',
    rollen: ['Clown', 'Dompteur', 'Akrobat', 'Zauberer', 'Zirkusdirektor', 'Jongleur', 'Zuschauer', 'Seiltänzer'],
  },
  {
    ort: 'Zoo',
    emoji: '🦁',
    rollen: ['Tierpfleger', 'Tierarzt', 'Besucher', 'Kind', 'Zoodirektor', 'Fotograf', 'Eisverkäufer', 'Schulklasse'],
  },
  {
    ort: 'Strand',
    emoji: '🏖️',
    rollen: ['Rettungsschwimmer', 'Eisverkäufer', 'Surfer', 'Tourist', 'Kind', 'Fotograf', 'Liegenvermieter', 'Masseur'],
  },
  {
    ort: 'Raumstation',
    emoji: '🚀',
    rollen: ['Kommandant', 'Ingenieur', 'Wissenschaftler', 'Arzt', 'Pilot', 'Weltraumtourist', 'Außerirdischer', 'Techniker'],
  },
  {
    ort: 'U-Boot',
    emoji: '⚓',
    rollen: ['Kapitän', 'Sonarspezialist', 'Koch', 'Torpedoschütze', 'Ingenieur', 'Funker', 'Matrose', 'Navigator'],
  },
  {
    ort: 'Militärbasis',
    emoji: '🎖️',
    rollen: ['General', 'Soldat', 'Scharfschütze', 'Arzt', 'Spion', 'Koch', 'Panzerfahrer', 'Gefangener'],
  },
  {
    ort: 'Universität',
    emoji: '🎓',
    rollen: ['Professor', 'Studentin', 'Dekan', 'Assistent', 'Bibliothekar', 'Erstsemestriger', 'Hausmeister', 'Gastredner'],
  },
  {
    ort: 'Hochzeit',
    emoji: '💍',
    rollen: ['Braut', 'Bräutigam', 'Trauzeuge', 'Brautmutter', 'Fotograf', 'Pfarrer', 'Hochzeitsplaner', 'Ex-Freund'],
  },
  {
    ort: 'Kreuzfahrtschiff',
    emoji: '🛳️',
    rollen: ['Kapitän', 'Steward', 'Animateur', 'Passagier', 'Koch', 'Barkeeper', 'Schiffsarzt', 'Musiker'],
  },
  {
    ort: 'Zug',
    emoji: '🚆',
    rollen: ['Lokführer', 'Schaffner', 'Passagier', 'Speisewagen-Kellner', 'Pendler', 'Tourist', 'Schwarzfahrer', 'Student'],
  },
  {
    ort: 'Fußballstadion',
    emoji: '🏟️',
    rollen: ['Schiedsrichter', 'Tormann', 'Trainer', 'Fan', 'Kommentator', 'Ordner', 'Bierverkäufer', 'Stürmer'],
  },
  {
    ort: 'Fitnessstudio',
    emoji: '🏋️',
    rollen: ['Personal Trainer', 'Bodybuilder', 'Rezeptionistin', 'Anfänger', 'Yogalehrerin', 'Influencer', 'Physiotherapeut', 'Reinigungskraft'],
  },
  {
    ort: 'Friseursalon',
    emoji: '💇',
    rollen: ['Friseurin', 'Kundin', 'Lehrling', 'Chef', 'Kosmetikerin', 'Kind', 'Bräutigam', 'Stammkundin'],
  },
  {
    ort: 'Casino',
    emoji: '🎰',
    rollen: ['Croupier', 'Spieler', 'Kartenzähler', 'Kellnerin', 'Sicherheitsmann', 'Manager', 'Millionär', 'Falschspieler'],
  },
  {
    ort: 'Polarstation',
    emoji: '🧊',
    rollen: ['Forscher', 'Koch', 'Arzt', 'Hundeschlittenführer', 'Meteorologe', 'Fotograf', 'Pilot', 'Techniker'],
  },
  {
    ort: 'Bauernhof',
    emoji: '🚜',
    rollen: ['Bäuerin', 'Bauer', 'Knecht', 'Tierarzt', 'Traktorfahrer', 'Urlaubsgast', 'Erntehelfer', 'Melker'],
  },
  {
    ort: 'Feuerwehrhaus',
    emoji: '🚒',
    rollen: ['Kommandant', 'Feuerwehrmann', 'Maschinist', 'Funker', 'Jugendfeuerwehr', 'Kassier', 'Zeugwart', 'Taucher'],
  },
  {
    ort: 'Kirche',
    emoji: '⛪',
    rollen: ['Pfarrer', 'Ministrant', 'Mesner', 'Organist', 'Chorsängerin', 'Gläubige', 'Tourist', 'Brautpaar'],
  },
  {
    ort: 'Gefängnis',
    emoji: '🔒',
    rollen: ['Wärter', 'Häftling', 'Gefängnisdirektor', 'Anwalt', 'Besucher', 'Koch', 'Psychologe', 'Neuzugang'],
  },
  {
    ort: 'Tankstelle',
    emoji: '⛽',
    rollen: ['Tankwart', 'Kassier', 'Autofahrer', 'Lkw-Fahrer', 'Motorradfahrer', 'Pannenhelfer', 'Räuber', 'Nachtschwärmer'],
  },
  {
    ort: 'Disco',
    emoji: '🪩',
    rollen: ['DJ', 'Türsteher', 'Barkeeper', 'Tänzerin', 'Garderobiere', 'Stammgast', 'Junggesellin', 'Security'],
  },
  {
    ort: 'Campingplatz',
    emoji: '🏕️',
    rollen: ['Platzwart', 'Camper', 'Wohnmobilfahrer', 'Kind', 'Pfadfinder', 'Rucksacktourist', 'Grillmeister', 'Rezeptionistin'],
  },
  {
    ort: 'Museum',
    emoji: '🖼️',
    rollen: ['Kurator', 'Wächter', 'Besucher', 'Kunstdieb', 'Restaurator', 'Führerin', 'Schulklasse', 'Kunststudent'],
  },
  {
    ort: 'Baustelle',
    emoji: '🏗️',
    rollen: ['Polier', 'Maurer', 'Kranführer', 'Architekt', 'Baggerfahrer', 'Lehrling', 'Bauherr', 'Elektriker'],
  },
  {
    ort: 'Fernsehstudio',
    emoji: '📺',
    rollen: ['Moderator', 'Kameramann', 'Regisseur', 'Gast', 'Maskenbildnerin', 'Publikum', 'Tontechniker', 'Produzent'],
  },
  {
    ort: 'Skisprungschanze',
    emoji: '🎿',
    rollen: ['Skispringer', 'Trainer', 'Kampfrichter', 'Kommentator', 'Zuschauer', 'Pistenbully-Fahrer', 'Arzt', 'Fotograf'],
  },
  {
    ort: 'Kindergarten',
    emoji: '🧸',
    rollen: ['Kindergartenpädagogin', 'Kind', 'Helferin', 'Mama', 'Papa', 'Koch', 'Leiterin', 'Opa'],
  },
  {
    ort: 'Weinkeller',
    emoji: '🍇',
    rollen: ['Winzer', 'Kellermeister', 'Sommelier', 'Weinhändler', 'Erntehelfer', 'Tourist', 'Weinkönigin', 'Weinbauernsohn'],
  },
  {
    ort: 'Bergwerk',
    emoji: '⛏️',
    rollen: ['Bergmann', 'Sprengmeister', 'Steiger', 'Ingenieur', 'Geologe', 'Besucher', 'Grubenführer', 'Lehrling'],
  },
  {
    ort: 'Flughafen',
    emoji: '🛫',
    rollen: ['Pilot', 'Zollbeamter', 'Passagier', 'Sicherheitskontrolle', 'Gepäckträger', 'Fluglotse', 'Check-in-Mitarbeiterin', 'Taxifahrer'],
  },
  {
    ort: 'Seefestspiele',
    emoji: '🎶',
    rollen: ['Sänger', 'Dirigent', 'Zuschauer', 'Bühnentechniker', 'Intendant', 'Kartenverkäufer', 'Gelse', 'Rettungsschwimmer'],
  },
  {
    ort: 'Autowerkstatt',
    emoji: '🔧',
    rollen: ['Mechaniker', 'Lehrling', 'Chef', 'Kunde', 'Lackierer', 'Ersatzteilhändler', 'Pickerl-Prüfer', 'Abschleppwagenfahrer'],
  },
  ...SPYFALL_x_1,
  ...SPYFALL_x_2,
];
