// Villes de tous les clubs : chaque club vit dans SA ville (décision d'Alone, 18-22/12/2026).
// [id, nom affiché, pays, stade par défaut]
const PAL = {
  FR: ['#e9e2d0', '#ddd3bd', '#f2ecdf', '#cfc4ab', '#e4dccb'], EN: ['#b56b4f', '#a65d43', '#c27a5c', '#9a5440', '#b8735a'],
  ES: ['#ead8c0', '#e0c6a3', '#f3e7d6', '#d4b791', '#ecdcc7'], IT: ['#e8c9a0', '#d9a878', '#f0dcc0', '#c98f5e', '#e6c39a'],
  DE: ['#e6e1d8', '#cfc8bb', '#f1ede6', '#b9b2a6', '#ddd6ca'], PT: ['#f3efe6', '#e9d9b8', '#f7f3ea', '#d8c39b', '#efe6d2'],
  NL: ['#9a5a42', '#8a4e3a', '#b06a4f', '#7d4433', '#a86450'], TR: ['#efe3cf', '#e2cfaf', '#f6eee0', '#d2bb94', '#eadcc4'],
  SA: ['#f0e2c4', '#e6d1a6', '#f7efdc', '#d9bf8c', '#efdfbd'], US: ['#d9d6cf', '#c9c4ba', '#e8e5de', '#b7b1a5', '#d2cdc3']
};
const NEW = [
  ['lille', 'Lille', 'FR', 'Decathlon Arena'], ['lens', 'Lens', 'FR', 'Stade Bollaert-Delelis'], ['rennes', 'Rennes', 'FR', 'Roazhon Park'],
  ['strasbourg', 'Strasbourg', 'FR', 'Stade de la Meinau'], ['nice', 'Nice', 'FR', 'Allianz Riviera'], ['toulouse', 'Toulouse', 'FR', 'Stadium de Toulouse'],
  ['brest', 'Brest', 'FR', 'Stade Francis-Le Blé'], ['auxerre', 'Auxerre', 'FR', "Stade de l'Abbé-Deschamps"], ['lorient', 'Lorient', 'FR', 'Stade du Moustoir'],
  ['angers', 'Angers', 'FR', 'Stade Raymond-Kopa'], ['lehavre', 'Le Havre', 'FR', 'Stade Océane'], ['troyes', 'Troyes', 'FR', 'Stade de l\'Aube'], ['lemans', 'Le Mans', 'FR', 'MMArena'],
  ['manchester', 'Manchester', 'EN', 'Old Trafford'], ['liverpool', 'Liverpool', 'EN', 'Anfield'], ['newcastle', 'Newcastle', 'EN', "St James' Park"],
  ['birmingham', 'Birmingham', 'EN', 'Villa Park'], ['brighton', 'Brighton', 'EN', 'Amex Stadium'], ['nottingham', 'Nottingham', 'EN', 'City Ground'],
  ['bournemouth', 'Bournemouth', 'EN', 'Vitality Stadium'], ['leeds', 'Leeds', 'EN', 'Elland Road'], ['sunderland', 'Sunderland', 'EN', 'Stadium of Light'],
  ['coventry', 'Coventry', 'EN', 'Coventry Building Society Arena'], ['ipswich', 'Ipswich', 'EN', 'Portman Road'], ['hull', 'Hull', 'EN', 'MKM Stadium'],
  ['bilbao', 'Bilbao', 'ES', 'San Mamés'], ['villarreal', 'Villarreal', 'ES', 'Estadio de la Cerámica'], ['seville', 'Séville', 'ES', 'Ramón Sánchez-Pizjuán'],
  ['saintsebastien', 'Saint-Sébastien', 'ES', 'Reale Arena'], ['vigo', 'Vigo', 'ES', 'Balaídos'], ['valence', 'Valence', 'ES', 'Mestalla'], ['pampelune', 'Pampelune', 'ES', 'El Sadar'],
  ['vitoria', 'Vitoria', 'ES', 'Mendizorroza'], ['lacorogne', 'La Corogne', 'ES', 'Riazor'], ['elche', 'Elche', 'ES', 'Martínez Valero'], ['santander', 'Santander', 'ES', 'El Sardinero'], ['malaga', 'Málaga', 'ES', 'La Rosaleda'],
  ['milan', 'Milan', 'IT', 'San Siro'], ['naples', 'Naples', 'IT', 'Stade Diego Armando Maradona'], ['turin', 'Turin', 'IT', 'Allianz Stadium'], ['rome', 'Rome', 'IT', 'Stade Olympique'],
  ['bergame', 'Bergame', 'IT', 'Gewiss Stadium'], ['come', 'Côme', 'IT', 'Stadio Sinigaglia'], ['bologne', 'Bologne', 'IT', "Stadio Renato Dall'Ara"], ['florence', 'Florence', 'IT', 'Stadio Artemio Franchi'],
  ['udine', 'Udine', 'IT', 'Bluenergy Stadium'], ['genes', 'Gênes', 'IT', 'Stadio Luigi Ferraris'], ['sassuolo', 'Sassuolo', 'IT', 'Mapei Stadium'], ['parme', 'Parme', 'IT', 'Stadio Ennio Tardini'],
  ['cagliari', 'Cagliari', 'IT', 'Unipol Domus'], ['lecce', 'Lecce', 'IT', 'Via del Mare'], ['venise', 'Venise', 'IT', 'Stadio Penzo'], ['frosinone', 'Frosinone', 'IT', 'Stadio Benito Stirpe'], ['monza', 'Monza', 'IT', 'U-Power Stadium'],
  ['munich', 'Munich', 'DE', 'Allianz Arena'], ['dortmund', 'Dortmund', 'DE', 'Signal Iduna Park'], ['leverkusen', 'Leverkusen', 'DE', 'BayArena'], ['leipzig', 'Leipzig', 'DE', 'Red Bull Arena'],
  ['stuttgart', 'Stuttgart', 'DE', 'MHPArena'], ['francfort', 'Francfort', 'DE', 'Deutsche Bank Park'], ['fribourg', 'Fribourg', 'DE', 'Europa-Park Stadion'], ['sinsheim', 'Sinsheim', 'DE', 'PreZero Arena'],
  ['monchengladbach', 'Mönchengladbach', 'DE', 'Borussia-Park'], ['mayence', 'Mayence', 'DE', 'Mewa Arena'], ['breme', 'Brême', 'DE', 'Weserstadion'], ['berlin', 'Berlin', 'DE', 'Stadion An der Alten Försterei'],
  ['augsbourg', 'Augsbourg', 'DE', 'WWK Arena'], ['cologne', 'Cologne', 'DE', 'RheinEnergieStadion'], ['hambourg', 'Hambourg', 'DE', 'Volksparkstadion'], ['gelsenkirchen', 'Gelsenkirchen', 'DE', 'Veltins-Arena'],
  ['paderborn', 'Paderborn', 'DE', 'Home Deluxe Arena'], ['elversberg', 'Spiesen-Elversberg', 'DE', 'Ursapharm-Arena'],
  ['lisbonne', 'Lisbonne', 'PT', 'Estádio da Luz'], ['porto', 'Porto', 'PT', 'Estádio do Dragão'], ['braga', 'Braga', 'PT', 'Estádio Municipal de Braga'], ['guimaraes', 'Guimarães', 'PT', 'Estádio D. Afonso Henriques'],
  ['famalicao', 'Famalicão', 'PT', 'Estádio Municipal 22 de Junho'], ['barcelos', 'Barcelos', 'PT', 'Estádio Cidade de Barcelos'], ['moreira', 'Moreira de Cónegos', 'PT', 'Parque de Jogos Comendador'], ['estoril', 'Estoril', 'PT', 'Estádio António Coimbra da Mota'], ['vilacondo', 'Vila do Conde', 'PT', 'Estádio dos Arcos'],
  ['eindhoven', 'Eindhoven', 'NL', 'Philips Stadion'], ['amsterdam', 'Amsterdam', 'NL', 'Johan Cruijff ArenA'], ['rotterdam', 'Rotterdam', 'NL', 'De Kuip'], ['alkmaar', 'Alkmaar', 'NL', 'AFAS Stadion'],
  ['enschede', 'Enschede', 'NL', 'De Grolsch Veste'], ['utrecht', 'Utrecht', 'NL', 'Stadion Galgenwaard'], ['nimegue', 'Nimègue', 'NL', 'Goffertstadion'], ['heerenveen', 'Heerenveen', 'NL', 'Abe Lenstra Stadion'], ['deventer', 'Deventer', 'NL', 'De Adelaarshorst'],
  ['istanbul', 'Istanbul', 'TR', 'RAMS Park'], ['trabzon', 'Trabzon', 'TR', 'Papara Park'], ['samsun', 'Samsun', 'TR', 'Samsun 19 Mayıs'], ['izmir', 'Izmir', 'TR', 'Gürsel Aksel'],
  ['riyad', 'Riyad', 'SA', 'Al-Awwal Park'], ['djeddah', 'Djeddah', 'SA', 'King Abdullah Sports City'], ['dammam', 'Dammam', 'SA', 'Prince Mohamed bin Fahd'], ['khobar', 'Khobar', 'SA', 'Prince Saud bin Jalawi'],
  ['buraydah', 'Buraydah', 'SA', 'King Abdullah Sport City'], ['neom', 'Neom', 'SA', 'Neom Stadium'], ['khamis', 'Khamis Mushait', 'SA', 'Prince Sultan bin Abdul Aziz'],
  ['miami', 'Miami', 'US', 'Chase Stadium'], ['losangeles', 'Los Angeles', 'US', 'BMO Stadium'], ['vancouver', 'Vancouver', 'US', 'BC Place'], ['columbus', 'Columbus', 'US', 'Lower.com Field'],
  ['cincinnati', 'Cincinnati', 'US', 'TQL Stadium'], ['seattle', 'Seattle', 'US', 'Lumen Field'], ['atlanta', 'Atlanta', 'US', 'Mercedes-Benz Stadium'], ['newyork', 'New York', 'US', 'Sports Illustrated Stadium'], ['orlando', 'Orlando', 'US', 'Inter&Co Stadium']
];
// club (code court) → ville ; et stade propre quand deux clubs partagent une ville
export const CLUB_CITY = {
  PSG: 'paris', ASM: 'monaco', OM: 'marseille', OL: 'lyon', LOSC: 'lille', RCL: 'lens', SRFC: 'rennes', RCSA: 'strasbourg', OGCN: 'nice', TFC: 'toulouse', PFC: 'paris', SB29: 'brest',
  AJA: 'auxerre', FCL: 'lorient', SCO: 'angers', HAC: 'lehavre', ESTAC: 'troyes', LMFC: 'lemans',
  ARS: 'londres', MCI: 'manchester', LIV: 'liverpool', CHE: 'londres', MUN: 'manchester', NEW: 'newcastle', TOT: 'londres', AVL: 'birmingham', BHA: 'brighton', NFO: 'nottingham',
  CRY: 'londres', BOU: 'bournemouth', FUL: 'londres', BRE: 'londres', EVE: 'liverpool', LEE: 'leeds', SUN: 'sunderland', COV: 'coventry', IPS: 'ipswich', HUL: 'hull',
  BAR: 'barcelone', RMA: 'madrid', ATM: 'madrid', ATH: 'bilbao', VIL: 'villarreal', BET: 'seville', RSO: 'saintsebastien', CEL: 'vigo', SEV: 'seville', VAL: 'valence', OSA: 'pampelune',
  RAY: 'madrid', GET: 'madrid', ESP: 'barcelone', ALA: 'vitoria', DEP: 'lacorogne', ELC: 'elche', RAC: 'santander', LEV: 'valence', MAL: 'malaga',
  INT: 'milan', NAP: 'naples', JUV: 'turin', MIL: 'milan', ROM: 'rome', ATA: 'bergame', COM: 'come', LAZ: 'rome', BOL: 'bologne', FIO: 'florence', TOR: 'turin', UDI: 'udine', GEN: 'genes',
  SAS: 'sassuolo', PAR: 'parme', CAG: 'cagliari', LEC: 'lecce', VEN: 'venise', FRO: 'frosinone', MON: 'monza',
  FCB: 'munich', BVB: 'dortmund', B04: 'leverkusen', RBL: 'leipzig', VFB: 'stuttgart', SGE: 'francfort', SCF: 'fribourg', TSG: 'sinsheim', BMG: 'monchengladbach', M05: 'mayence',
  SVW: 'breme', FCU: 'berlin', FCA: 'augsbourg', KOE: 'cologne', HSV: 'hambourg', S04: 'gelsenkirchen', SCP: 'paderborn', SVE: 'elversberg',
  SLB: 'lisbonne', FCP: 'porto', SPO: 'lisbonne', SCB: 'braga', VSC: 'guimaraes', FAM: 'famalicao', GIL: 'barcelos', MOR: 'moreira', EST: 'estoril', RIO: 'vilacondo',
  PSV: 'eindhoven', AJX: 'amsterdam', FEY: 'rotterdam', AZ: 'alkmaar', TWE: 'enschede', UTR: 'utrecht', NEC: 'nimegue', HEE: 'heerenveen', GAE: 'deventer', SPR: 'rotterdam',
  GS: 'istanbul', FB: 'istanbul', BJK: 'istanbul', TS: 'trabzon', IBFK: 'istanbul', SAM: 'samsun', GOZ: 'izmir', KAS: 'istanbul',
  NAS: 'riyad', HIL: 'riyad', ITT: 'djeddah', AHL: 'djeddah', QAD: 'khobar', ETT: 'dammam', TAA: 'buraydah', NEO: 'neom', SHB: 'riyad', DAM: 'khamis',
  MIA: 'miami', LAFC: 'losangeles', LAG: 'losangeles', VAN: 'vancouver', CLB: 'columbus', CIN: 'cincinnati', SEA: 'seattle', ATL: 'atlanta', NYRB: 'newyork', ORL: 'orlando'
};
export const CLUB_STADE = {
  PSG: 'Parc des Princes', PFC: 'Stade Jean-Bouin', MCI: 'Etihad Stadium', MUN: 'Old Trafford', ARS: 'Emirates Stadium', CHE: 'Stamford Bridge', TOT: 'Tottenham Hotspur Stadium',
  CRY: 'Selhurst Park', FUL: 'Craven Cottage', BRE: 'Gtech Community Stadium', LIV: 'Anfield', EVE: 'Hill Dickinson Stadium', RMA: 'Santiago Bernabéu', ATM: 'Riyadh Air Metropolitano',
  RAY: 'Estadio de Vallecas', GET: 'Coliseum', BAR: 'Spotify Camp Nou', ESP: 'RCDE Stadium', BET: 'Benito Villamarín', SEV: 'Ramón Sánchez-Pizjuán', VAL: 'Mestalla', LEV: 'Ciutat de València',
  INT: 'San Siro', MIL: 'San Siro', JUV: 'Allianz Stadium', TOR: 'Stadio Olimpico Grande Torino', ROM: 'Stade Olympique', LAZ: 'Stade Olympique', SLB: 'Estádio da Luz', SPO: 'Estádio José Alvalade',
  FEY: 'De Kuip', SPR: 'Sparta Stadion', GS: 'RAMS Park', FB: 'Ülker Stadyumu', BJK: 'Tüpraş Stadyumu', IBFK: 'Başakşehir Fatih Terim', KAS: 'Recep Tayyip Erdoğan Stadyumu',
  NAS: 'Al-Awwal Park', HIL: 'Kingdom Arena', SHB: 'Prince Faisal bin Fahd', ITT: 'King Abdullah Sports City', AHL: 'King Abdullah Sports City', LAFC: 'BMO Stadium', LAG: 'Dignity Health Sports Park'
};
const H = { FR: ['train', 3, 90], EN: ['avion', 1.5, 230], ES: ['avion', 1.8, 220], IT: ['avion', 1.6, 210], DE: ['avion', 1.6, 210], PT: ['avion', 2.3, 240], NL: ['avion', 1.3, 200], TR: ['avion', 3.5, 330], SA: ['avion', 6, 650], US: ['avion', 9, 900] };
// ajoute les villes manquantes à la liste du jeu (sans toucher aux 7 villes déjà faites)
export function addCities(CITIES) {
  for (const [id, n, pays, stade] of NEW) {
    if (CITIES.some(c => c.id === id)) continue;
    const [tr, h, cost] = H[pays];
    CITIES.push({ id, n, tr, h: (h >= 1 ? Math.floor(h) + ' h' : '') + (h % 1 ? ' ' + Math.round(h % 1 * 60) : ''), cost, stade, style: 'moderne', wall: PAL[pays], pays, gen: true });
  }
  return CITIES;
}
