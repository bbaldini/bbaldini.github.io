// "Come è stato fatto": una pagina per progetto, sul modello di tiny.london/how.
// Fonti: README, docs e cronologia git dei repository (dicembre 2026).
// Testo: paragrafi separati da \n\n, righe che iniziano con "- " diventano elenchi, **grassetto**.
window.HOWTO = {
isobologna: {
  date: { it: 'Dicembre 2026', en: 'December 2026' },
  stand: { it: 'Una mappa isometrica di tutto il Comune di Bologna, disegnata a inchiostro. Prima un render 3D fedele dalla nuvola di punti del Comune, poi un modello di immagini che lo ridisegna, a blocchi che si continuano l\'un l\'altro, così non c\'è una giunta da nascondere. Qui racconto come l\'ho fatta, cosa è andato storto e quanto ci è voluto.',
           en: 'An isometric map of the whole of Bologna, drawn in ink. First a faithful 3D render from the city\'s point cloud, then an image model redraws it, in blocks that carry each other on, so there is no seam to hide. This is how I made it, what went wrong and how long it took.' },
  facts: [[{it:'Area',en:'Area'},{it:'tutto il Comune di Bologna, più la Città metropolitana intorno (3.680 km², 54 comuni) a 2 px per metro',en:'the whole Comune di Bologna, plus the metropolitan area around it (3,680 km², 54 municipalities) at 2 px per metre'}],
          [{it:'Dati di partenza',en:'Source data'},{it:'nuvola di punti 2026 del Comune, circa 5,9 miliardi di punti; ortofoto 2024 a 10 cm',en:'the city\'s 2026 point cloud, about 5.9 billion points; 2024 orthophoto at 10 cm'}],
          [{it:'Riquadri',en:'Tiles'},{it:'7.733 riquadri da 1.024 px nella vista da sud-est, 11 livelli di zoom; quattro direzioni',en:'7,733 tiles of 1,024 px in the south-east view, 11 zoom levels; four directions'}],
          [{it:'Modello',en:'Model'},{it:'Qwen-Image-2.1-Turbo, 4 passi, su finestre da 1.024 px sovrapposte',en:'Qwen-Image-2.1-Turbo, 4 steps, on overlapping 1,024 px windows'}],
          [{it:'Calcolo',en:'Compute'},{it:'blocchi da 80 riquadri, circa 11 minuti l\'uno su una NVIDIA L40S, lanciati con Slurm; la provincia sono altri 4 giorni di GPU circa',en:'blocks of 80 tiles, about 11 minutes each on one NVIDIA L40S, run through Slurm; the province is about 4 more GPU-days'}],
          [{it:'Disco',en:'Disk'},{it:'213 GB di griglie per rifare il render, 49 GB di octree',en:'213 GB of grids to redo the render, 49 GB of octree'}]],
  sections: [
    { h: { it: 'Il metodo', en: 'The method' }, t: {
      it: 'L\'idea viene da Isometric Toronto e dalla mappa di Zurigo, e tiny.london l\'ha portata a un\'intera metropoli: non chiedere a un modello di inventare la città, ma dargli un render 3D fedele e chiedergli solo di ridisegnarlo. La geometria la mettono i dati, lo stile lo mette il modello.',
      en: 'The idea comes from Isometric Toronto and the Zurich map, and tiny.london took it to a whole metropolis: don\'t ask a model to invent the city, give it a faithful 3D render and ask it only to redraw it. The data provide the geometry, the model provides the style.' } },
    { h: { it: 'Dalla nuvola di punti al render', en: 'From point cloud to render' }, t: {
      it: 'Il Comune pubblica la nuvola di punti del 2026: nell\'area della mappa sono circa 5,9 miliardi di punti. Da lì, su una griglia da 10 cm, ricavo il terreno, le falde dei tetti e le chiome degli alberi; l\'ortofoto 2024 dà i colori. Strade, nomi, lampioni e confine vengono da OpenStreetMap e dai dati del Comune. Poi un render ortografico, con maschere e profondità, nelle quattro direzioni.\n\nIl server del Comune ogni tanto consegna blocchi della nuvola corrotti: il programma li controlla uno per uno e riscarica quelli sbagliati.',
      en: 'The city publishes its 2026 point cloud: about 5.9 billion points over the map area. From it, on a 10 cm grid, I derive the terrain, the roof planes and the tree crowns; the 2024 orthophoto provides the colours. Streets, names, street lights and the boundary come from OpenStreetMap and the city\'s data. Then an orthographic render, with masks and depth, in four directions.\n\nThe city\'s server now and then delivers corrupted blocks of the cloud: the program checks them one by one and downloads the bad ones again.' } },
    { h: { it: 'Niente giunte', en: 'No seams' }, t: {
      it: 'Se si disegna riquadro per riquadro, ai bordi si vedono le giunte. Qui il modello lavora su finestre da 1.024 px che si sovrappongono e si spostano a ogni passo. Ogni blocco di 80 riquadri continua quelli già disegnati, che restano fissi. Appena un blocco è finito va in pagina, e dove l\'inchiostro non è ancora arrivato si vede il render.',
      en: 'Draw tile by tile and the seams show at the edges. Here the model works on 1,024 px windows that overlap and shift at every step. Each block of 80 tiles carries on from those already drawn, which stay fixed. As soon as a block is done it goes live, and where the ink has not arrived yet you see the render.' } },
    { h: { it: 'Il prompt dice come, mai cosa', en: 'The prompt says how, never what' }, t: {
      it: 'La correzione più importante è stata nelle parole del prompt. Quando il prompt nominava gli alberi, il modello li piantava in Piazza Maggiore. Ora dice solo come disegnare, mai che cosa c\'è: quello che c\'è lo decide il render.',
      en: 'The most important fix was in the wording of the prompt. When the prompt mentioned trees, the model planted them in Piazza Maggiore. Now it only says how to draw, never what is there: what is there is up to the render.' } },
    { h: { it: 'Cosa ho dovuto rifare a mano', en: 'What I had to model by hand' }, t: {
      it: '- **La Fontana del Nettuno**: il LiDAR la schiaccia a terra. L\'ho rifatta in voxel da 5 cm, con le misure dalla nuvola di punti e le forme dalle foto, e il render la compone sopra la città con la sua ombra.\n- **Piazza Maggiore**: l\'ortofoto 2024 è stata scattata durante il cinema estivo, con sedie e schermo sulla piazza. Crescentone, sagrato e selciato sono ridisegnati a parte.\n- **San Petronio, San Silverio di Chiesa Nuova e il Tecnopolo DAMA** sono modellati a mano. Per il Tecnopolo i volumi vengono dai poligoni comunali e dal LiDAR di marzo 2026.',
      en: '- **The Neptune Fountain**: the LiDAR flattens it to the ground. I rebuilt it in 5 cm voxels, with measurements from the point cloud and shapes from photos, and the render composes it over the city with its shadow.\n- **Piazza Maggiore**: the 2024 orthophoto was taken during the summer cinema, with chairs and screen on the square. The Crescentone, the churchyard and the paving are redrawn separately.\n- **San Petronio, San Silverio di Chiesa Nuova and the DAMA Tecnopolo** are modelled by hand. For the Tecnopolo the volumes come from the city\'s polygons and the March 2026 LiDAR.' } },
    { h: { it: 'Una città che si muove', en: 'A city that moves' }, t: {
      it: 'Il sole è calcolato per Bologna minuto per minuto, con ombre, tramonto e notte. Il meteo è quello vero, da Open-Meteo: pioggia, neve e nebbia compaiono solo se ci sono davvero. Gli autobus seguono l\'orario TPER, i treni gli arrivi e le partenze reali di Bologna Centrale, gli aerei la loro posizione in diretta. A Natale si accendono l\'albero e le luci di via D\'Azeglio, e i segnalini degli eventi arrivano dall\'agenda culturale del Comune.',
      en: 'The sun is computed for Bologna minute by minute, with shadows, sunset and night. The weather is the real one, from Open-Meteo: rain, snow and fog appear only when they are really there. Buses follow the TPER timetable, trains the real arrivals and departures at Bologna Centrale, planes their live position. At Christmas the tree and the lights of via D\'Azeglio switch on, and event markers come from the city\'s cultural agenda.' } },
    { h: { it: 'Cosa è vero e cosa no', en: 'What is real and what is not' }, t: {
      it: 'Vengono dai dati: terreno e quote, pianta e altezza degli edifici, forma e colore dei tetti, alberi, strade, piazze, portici e confine. Sono ricostruiti: finestre, porte, arcate e colori della maggior parte delle facciate. Le finestre accese e una parte dei lampioni sono simulate.',
      en: 'From the data: terrain and heights, footprint and height of buildings, shape and colour of roofs, trees, streets, squares, porticoes and the boundary. Reconstructed: windows, doors, arches and the colours of most façades. Lit windows and some of the street lights are simulated.' } },
    { h: { it: 'Come l\'ho costruita', en: 'How it was built' }, t: {
      it: 'Il codice l\'ha scritto un agente AI (Claude Code): ha preparato i dati, lanciato i job sulle GPU di pandora e messo insieme la pagina. Io ho deciso le regole e lo stile, e ho giudicato i risultati. Ogni lavoro lungo riprende da dove si era fermato: se un job viene interrotto, rilanciandolo riparte dal blocco successivo.',
      en: 'The code was written by an AI agent (Claude Code): it prepared the data, ran the jobs on the pandora GPUs and assembled the page. I set the rules and the style, and judged the results. Every long job resumes where it stopped: if a job is interrupted, relaunching it starts from the next block.' } },
  ],
  timeline: [['2026-12-15', { it: 'Prima versione disegnata dal codice, con gli edifici del Comune e gli autobus TPER', en: 'First version drawn by code, with the city\'s buildings and TPER buses' }],
             ['2026-12-16', { it: 'Primo ridisegno su pandora con SDXL e un LoRA: tutta la città in 12 minuti su una L40S. Lo stile non basta, e la sera passo a Qwen-Image-2.1-Turbo', en: 'First redraw on pandora with SDXL and a LoRA: the whole city in 12 minutes on one L40S. The style is not enough, and that evening I switch to Qwen-Image-2.1-Turbo' }],
             ['2026-12-17', { it: 'Nuvola di punti 2026 e nuovo render; Nettuno, San Petronio e Tecnopolo modellati a mano; Natale e Marconi Express', en: 'The 2026 point cloud and a new render; Neptune, San Petronio and Tecnopolo modelled by hand; Christmas and the Marconi Express' }],
             ['2026-12-18', { it: 'Vista da sud-est completa a inchiostro (7.733 riquadri); aerei in diretta; la Città metropolitana intorno', en: 'South-east view fully inked (7,733 tiles); live planes; the metropolitan area around it' }]],
  lessons: { it: '- Le giunte si evitano disegnando su finestre sovrapposte che si continuano, non correggendole dopo.\n- Nel prompt, descrivere come disegnare e mai che cosa: ogni nome finisce dove non deve.\n- I dati veri sono il controllo: dove il LiDAR o l\'ortofoto sbagliano (il Nettuno, il cinema in piazza) si rifà a mano, non si spera nel modello.\n- Ogni lavoro lungo deve poter ripartire da dove si è fermato.',
             en: '- Seams are avoided by drawing on overlapping windows that carry on, not by fixing them afterwards.\n- In the prompt, describe how to draw, never what: every noun ends up where it should not.\n- Real data are the check: where the LiDAR or the orthophoto is wrong (the Neptune, the cinema on the square) you model it by hand, you don\'t hope the model fixes it.\n- Every long job must be able to resume where it stopped.' },
  credits: { it: 'Dati: Comune di Bologna (nuvola di punti 2026, ortofoto 2024, Carta tecnica comunale, agenda Bologna Cultura, CC BY 4.0), TPER (GTFS), © OpenStreetMap (ODbL), Open-Meteo, ViaggiaTreno, adsb.fi (uso personale non commerciale). Provincia: TINITALY (INGV, CC BY 4.0), chiome Meta/WRI (CC BY 4.0), ortofoto AGEA 2023 (Regione Emilia-Romagna). Modello: Qwen-Image-2.1-Turbo (Qwen Research License), Built with Qwen. Ispirata a Isometric Toronto, alla mappa di Zurigo e a tiny.london.',
             en: 'Data: Comune di Bologna (2026 point cloud, 2024 orthophoto, city technical map, Bologna Cultura agenda, CC BY 4.0), TPER (GTFS), © OpenStreetMap (ODbL), Open-Meteo, ViaggiaTreno, adsb.fi (personal non-commercial use). Province: TINITALY (INGV, CC BY 4.0), Meta/WRI canopy height (CC BY 4.0), AGEA 2023 orthophoto (Emilia-Romagna Region). Model: Qwen-Image-2.1-Turbo (Qwen Research License), Built with Qwen. Inspired by Isometric Toronto, the Zurich map and tiny.london.' },
},
protego: {
  date: { it: 'Dicembre 2026', en: 'December 2026' },
  stand: { it: 'Diagnostica remota per deviatoi, circuiti di binario e passaggi a livello: dalla pinza amperometrica sul motore del deviatoio alla vita utile residua sulla console di manutenzione, su una vera linea svizzera.',
           en: 'Remote diagnostics for point machines, track circuits and level crossings: from the current clamp on a point motor to a remaining-useful-life estimate on the maintenance console, on a real Swiss line.' },
  facts: [[{it:'Linea',en:'Line'},{it:'SBB Seetal, S9 Lenzburg – Luzern (Baldegg – Eschenbach LU)',en:'SBB Seetal line, S9 Lenzburg – Luzern (Baldegg – Eschenbach LU)'}],
          [{it:'Asset monitorati',en:'Monitored assets'},{it:'11 tra deviatoi, circuiti di binario e passaggi a livello',en:'11 point machines, track circuits and level crossings'}],
          [{it:'Dati veri',en:'Real data'},{it:'orario e ritardi di tutta la Svizzera, perturbazioni, geometria dei binari, ortofoto swisstopo',en:'timetable and live delays for all of Switzerland, disruptions, track geometry, swisstopo imagery'}],
          [{it:'Dati simulati',en:'Simulated data'},{it:'sensori degli asset e apparato centrale (non sono mai pubblici)',en:'asset sensors and interlocking (never public)'}],
          [{it:'Documenti',en:'Documents'},{it:'9: brief, architettura, roadmap, cybersecurity, piano V&V, configurazione, design-to-cost, rischi, design review',en:'9: brief, architecture, roadmap, cybersecurity, V&V plan, configuration, design-to-cost, risks, design reviews'}]],
  sections: [
    { h: { it: 'Il problema', en: 'The problem' }, t: {
      it: 'Deviatoi, circuiti di binario e passaggi a livello si guastano in modi che si vedono giorni o settimane prima: una piastra di scorrimento secca alza la corrente del motore, una connessione corrosa erode il margine di tensione di un circuito di binario, un riduttore usurato rallenta una barriera. Oggi quasi sempre il guasto si scopre quando succede, con un treno fermo a un segnale rosso. La manutenzione correttiva è la più cara: intervento notturno, interruzione della linea, minuti di ritardo e penali.',
      en: 'Point machines, track circuits and level crossings fail in ways that are visible days or weeks in advance: a dry slide chair raises the motor current, a corroding rail bond eats the voltage margin of a track circuit, a worn gearbox slows a barrier. Today most of these failures are found when they happen, as a train held at a red signal. Corrective maintenance is the most expensive kind: night call-out, possession of the line, delay minutes and penalties.' } },
    { h: { it: 'Come funziona', en: 'How it works' }, t: {
      it: '- un **datalogger** in sala apparati, collegato a sensori non intrusivi (pinze amperometriche, prese di tensione isolate, contatti puliti);\n- un **collegamento sicuro** verso il server di manutenzione, che regge le interruzioni: almeno 72 ore di buffer, consegna in ordine, niente perso in silenzio;\n- un servizio di **condition monitoring** che confronta ogni asset con la propria firma di collaudo, segue il trend e alza WATCH / ALERT / FAULT con le ragioni;\n- una **console di manutenzione** per il centro di controllo e le squadre.\n\nÈ uno strato diagnostico: non comanda mai il segnalamento e resta fuori dal suo safety case.',
      en: '- a **site datalogger** in the equipment room, wired to non-intrusive sensors (current clamps, isolated voltage taps, dry contacts);\n- a **secure uplink** to the maintenance server, tolerant of outages: at least 72 h of buffer, in-order delivery, nothing silently lost;\n- a **condition-monitoring service** that compares each asset with its own commissioning signature, follows the trend and raises WATCH / ALERT / FAULT with reasons;\n- a **maintenance console** for the control centre and the field teams.\n\nIt is a diagnostic overlay: it never commands the signalling system and stays outside its safety case.' } },
    { h: { it: 'La console', en: 'The console' }, t: {
      it: 'Mostra ogni treno in circolazione in Svizzera, colorato per ritardo, che si muove sui binari veri (la posizione è stimata da orario e ritardo, e la console lo dice). Per ogni asset dice quali treni veri ci passano sopra oggi e quanto costerebbe un guasto adesso, in treni e minuti di ritardo: così lo stato di salute diventa una priorità di manutenzione. Il pannello dell\'asset ha il misuratore di salute, la vita utile residua, la diagnosi a parole, la corrente del motore in diretta contro la firma di collaudo e i trend di 30 giorni.',
      en: 'It shows every running train in Switzerland, coloured by delay, moving on the real track (the position is estimated from timetable and delay, and the console says so). For each asset it lists the real trains that pass over it today and what a failure now would cost in trains and delay-minutes: health becomes a maintenance priority. The asset panel has a health gauge, remaining useful life, the diagnosis in plain words, a live scope of the motor current against the commissioning signature and 30-day trends.' } },
    { h: { it: 'Il gemello digitale', en: 'The digital twin' }, t: {
      it: '«Cosa succede se interveniamo?» Il gemello prende lo stato vero della linea e lo fa avanzare con il binario sopra l\'asset chiuso: i treni aspettano all\'ultima stazione, passano uno alla volta quando il binario riapre, recuperano parte del ritardo, e un mezzo in ritardo fa ritardare la corsa successiva. Confronta tre scenari (lavoro adesso, la finestra migliore nelle prossime 24 ore, guasto adesso) e li rigioca sulla mappa. Con il tasto destro si può fare la stessa domanda su qualsiasi binario della Svizzera.',
      en: '"What if we intervene?" The twin takes the real state of the line and plays it forward with the track over the asset closed: trains wait at the last station, pass one at a time when the track reopens, recover part of the delay, and a late vehicle delays the trip it works next. It compares three scenarios (work now, the best slot in the next 24 h, failure now) and replays them on the map. Right-click any track in Switzerland to ask the same question there.' } },
    { h: { it: 'Non solo codice', en: 'Not just code' }, t: {
      it: 'Il repository contiene anche gli artefatti di ingegneria di un prodotto vero: requisiti con tracciabilità automatica, architettura, concetto di cybersecurity (IEC 62443, CLC/TS 50701), piano di verifica e validazione, gestione della configurazione, design-to-cost (obiettivo: hardware sotto i 400 € per asset a 300 siti) e registro dei rischi. Accanto c\'è Reparo, il servizio di assistenza tecnica sulla stessa mappa.',
      en: 'The repository also holds the engineering artefacts of a real product: requirements with automated traceability, architecture, cybersecurity concept (IEC 62443, CLC/TS 50701), V&V plan, configuration management, design-to-cost (target: hardware under €400 per asset at 300 sites) and a risk register. Next to it sits Reparo, the technical-assistance desk on the same map.' } },
  ],
  timeline: [['2026-12-02', { it: 'Prima versione pubblica (baseline BL1.2)', en: 'First public version (baseline BL1.2)' }],
             ['2026-12-03', { it: 'La demo avvia anche Reparo, l\'assistenza tecnica', en: 'The demo starts Reparo, the field-service layer, too' }]],
  credits: { it: 'Dati: opentransportdata.swiss (GTFS, GTFS-RT, GTFS-SA), OpenStreetMap, swisstopo. Progetto di portfolio, non affiliato a SBB né approvato da SBB.',
             en: 'Data: opentransportdata.swiss (GTFS, GTFS-RT, GTFS-SA), OpenStreetMap, swisstopo. Portfolio project, not affiliated with or endorsed by SBB.' },
},
aind: {
  date: { it: '2024 – 2025', en: '2024 – 2025' },
  stand: { it: 'Un datalake sanitario sicuro e conforme al GDPR sul cloud HPC di CINECA, per prevedere il rischio di Alzheimer anni prima dei sintomi.',
           en: 'A secure, GDPR-compliant health data lake on CINECA\'s HPC cloud, to predict the risk of Alzheimer\'s disease years before symptoms.' },
  facts: [[{it:'Finanziamento',en:'Funding'},{it:'Centro Nazionale ICSC, innovation grant',en:'ICSC National Centre, innovation grant'}],
          [{it:'Il mio ruolo',en:'My role'},{it:'setup e mantenimento del datalake',en:'data lake setup and maintenance'}],
          [{it:'Infrastruttura',en:'Infrastructure'},{it:'7 macchine virtuali, MongoDB, MinIO, Slurm, 16 TB',en:'7 virtual machines, MongoDB, MinIO, Slurm, 16 TB'}],
          [{it:'Repository',en:'Repository'},{it:'189 commit, settembre 2024 – dicembre 2025',en:'189 commits, September 2024 – December 2025'}]],
  sections: [
    { h: { it: 'L\'obiettivo', en: 'The goal' }, t: {
      it: 'Costruire prototipi di intelligenza artificiale che stimino il rischio individuale di sviluppare malattie neurodegenerative (Alzheimer, Parkinson) da dati multimodali. Prima di qualsiasi modello serve un posto dove i dati delle coorti internazionali possano stare insieme, in sicurezza e con le regole dei loro accordi d\'uso.',
      en: 'Build AI proof-of-concepts that estimate an individual\'s risk of neurodegenerative disease (Alzheimer\'s, Parkinson\'s) from multimodal data. Before any model, the international cohort data need a place where they can live together, securely and under the rules of their data-use agreements.' } },
    { h: { it: 'Il datalake', en: 'The data lake' }, t: {
      it: 'Sette macchine virtuali dietro due router. Una ospita **MongoDB**, il catalogo dei metadati; sei sono nodi di calcolo, e l\'ultimo è il nodo di login, con un volume su cui gira **MinIO** come object storage. Dal nodo di login si caricano e scaricano i file, si lanciano i job con **Slurm** e si gestiscono cartelle private e condivise per ruolo. I file non si caricano mai direttamente su MinIO: passano dal client del datalake, così ogni file ha i suoi metadati nel catalogo e resta interrogabile.',
      en: 'Seven virtual machines behind two routers. One hosts **MongoDB**, the metadata catalogue; six are compute nodes, the last being the login node, with a volume running **MinIO** as object storage. From the login node you upload and download files, launch **Slurm** jobs and manage private and shared folders by role. Files are never uploaded to MinIO directly: they go through the data lake client, so each file has its metadata in the catalogue and stays queryable.' } },
    { h: { it: 'Dalle coorti ai modelli', en: 'From cohorts to models' }, t: {
      it: 'Il lavoro è diviso in pacchetti: costruzione del datalake con lo scaricamento automatico e la pulizia dei dati (WP2), modelli del decorso della malattia (WP3) e algoritmi predittivi (WP4). Con AIND 2.0 l\'obiettivo diventa prevedere l\'Alzheimer 5–10 anni prima dei sintomi, con dati armonizzati, pazienti sintetici per aumentare quelli disponibili e la migrazione del datalake.',
      en: 'The work is split into packages: building the data lake with automated download and data cleaning (WP2), disease-course models (WP3) and predictive algorithms (WP4). With AIND 2.0 the goal becomes predicting Alzheimer\'s 5–10 years before symptoms, with harmonised data, synthetic patients to augment the real ones and a migration of the data lake.' } },
  ],
  timeline: [['2024-09', { it: 'Primo commit del repository', en: 'First commit of the repository' }],
             ['2025-05', { it: 'Il mese più intenso: 33 commit', en: 'The busiest month: 33 commits' }],
             ['2025-12', { it: 'Ultimo commit di AIND 1.0', en: 'Last commit of AIND 1.0' }],
             ['2026', { it: 'AIND 2.0 finanziato (ICSC, 2026–2028)', en: 'AIND 2.0 funded (ICSC, 2026–2028)' }]],
  credits: { it: 'Progetto IFAB con partner clinici. Codice nel repository ifabfoundation/AIND.', en: 'IFAB project with clinical partners. Code in the ifabfoundation/AIND repository.' },
},
eurocc: {
  date: { it: '2023 – 2025', en: '2023 – 2025' },
  stand: { it: 'Un datalake open source che EuroCC Italy offre gratis alle PMI: metadati su una VM cloud, file e calcolo sull\'HPC, e un\'interfaccia a riga di comando per usarlo.',
           en: 'An open-source data lake that EuroCC Italy offers free of charge to SMEs: metadata on a cloud VM, files and compute on HPC, and a text interface to use it.' },
  facts: [[{it:'Programma',en:'Programme'},{it:'EuroCC 2 e 3 (EuroHPC), centro di competenza nazionale con CINECA',en:'EuroCC 2 & 3 (EuroHPC), national competence centre with CINECA'}],
          [{it:'Componenti',en:'Components'},{it:'dl_tui (interfaccia), dl_api (API), dl_deploy (Ansible)',en:'dl_tui (interface), dl_api (API), dl_deploy (Ansible)'}],
          [{it:'Commit',en:'Commits'},{it:'547 su dl_tui, 75 su dl_deploy',en:'547 on dl_tui, 75 on dl_deploy'}],
          [{it:'Licenza',en:'Licence'},{it:'open source, su GitHub (Eurocc-Italy)',en:'open source, on GitHub (Eurocc-Italy)'}]],
  sections: [
    { h: { it: 'Per chi è', en: 'Who it is for' }, t: {
      it: 'Le piccole e medie imprese che hanno molti dati e nessuna infrastruttura per analizzarli. Il Data Lake Ready to Use si installa in fretta e si adatta a chi lo chiede: è uno dei servizi che il centro di competenza offre alle aziende insieme a formazione e consulenza.',
      en: 'Small and medium-sized enterprises with plenty of data and no infrastructure to analyse it. Data Lake Ready to Use deploys quickly and adapts to whoever requests it: it is one of the services the competence centre offers companies, alongside training and consulting.' } },
    { h: { it: 'Due macchine, un solo sistema', en: 'Two machines, one system' }, t: {
      it: '- una **VM cloud** con MongoDB e il server delle API: il database contiene i metadati di tutti i file, compreso il percorso sul filesystem parallelo dell\'HPC;\n- un **cluster HPC** con i file veri, in doppia modalità filesystem parallelo e object storage S3. Lì gira lo script di elaborazione che l\'utente manda sui file che corrispondono alla sua query.\n\nL\'utente scrive una query e uno script; il server li controlla e lancia un job Slurm sull\'HPC con la richiesta.',
      en: '- a **cloud VM** running MongoDB and the API server: the database holds the metadata of every file, including its path on the HPC parallel filesystem;\n- an **HPC cluster** holding the actual files, in dual parallel-filesystem / S3 object-storage mode. It runs the processing script the user sends on the files matching their query.\n\nThe user writes a query and a script; the server checks them and launches a Slurm job on HPC with the request.' } },
    { h: { it: 'Il mio contributo', en: 'My part' }, t: {
      it: 'Sono tra gli autori del servizio: ho sviluppato il Data Lake-as-a-Service open source (API REST, object storage S3, catalogo dei metadati, interfaccia testuale) e il manuale utente.',
      en: 'I am one of the service\'s authors: I developed the open-source Data Lake-as-a-Service (REST API, S3 object storage, metadata catalogue, text interface) and its user manual.' } },
  ],
  timeline: [['2023-02', { it: 'Tirocinio in CINECA sui datalake per EuroCC 2', en: 'Internship at CINECA on data lakes for EuroCC 2' }],
             ['2023-10', { it: 'Primi commit di dl_tui e dl_deploy', en: 'First commits of dl_tui and dl_deploy' }],
             ['2024-10', { it: 'Ultimo aggiornamento del deploy', en: 'Last deployment update' }],
             ['2025-02', { it: 'Ultimo aggiornamento dell\'interfaccia', en: 'Last interface update' }]],
  credits: { it: 'Sviluppato dal centro di competenza nazionale EuroCC Italy con CINECA e IFAB.', en: 'Developed by the EuroCC Italy national competence centre with CINECA and IFAB.' },
},
geostream: {
  date: { it: 'Novembre – dicembre 2026', en: 'November – December 2026' },
  stand: { it: 'Un gemello digitale predittivo per fiumi, argini e versanti del territorio bolognese: non solo quanto sale il fiume, ma dove e quando cede l\'argine, con l\'incertezza sempre in vista.',
           en: 'A predictive digital twin for the rivers, levees and slopes around Bologna: not just how high the river rises, but where and when the levee gives way, with the uncertainty always in view.' },
  facts: [[{it:'Fiume di partenza',en:'First river'},{it:'Idice',en:'Idice'}],
          [{it:'Frana contro rumore',en:'Landslide vs noise'},{it:'AUC 0,965 con AG-CWT, senza addestramento (STA/LTA: 0,847)',en:'AUC 0.965 with AG-CWT, no training (STA/LTA: 0.847)'}],
          [{it:'Frana / terremoto / rumore',en:'Landslide / quake / noise'},{it:'96% di accuratezza con un secondo stadio random forest',en:'96% accuracy with a random-forest second stage'}],
          [{it:'Sentinel-2',en:'Sentinel-2'},{it:'ritrova le frane di maggio 2023 con AUC 0,91–0,92',en:'finds the May 2023 landslides with AUC 0.91–0.92'}]],
  sections: [
    { h: { it: 'Livelli del gemello', en: 'Layers of the twin' }, t: {
      it: '- **Territorio**: dove può franare? (LiDAR, geologia, inventario frane);\n- **Innesco**: quando diventa probabile? (pioggia, umidità del suolo, previsioni d\'ensemble);\n- **Movimento lento**: si sta muovendo? (InSAR, inclinometri dei nodi);\n- **Movimento rapido**: è appena franato, quando, con che confidenza? (sismometri e AG-CWT).\n\nPer gli argini il gemello unisce il carico della piena (dati aperti Arpae, LiDAR) e lo stato dell\'argine (tane, cedimenti, rotte passate).',
      en: '- **Terrain**: where can it slide? (LiDAR, geology, landslide inventory);\n- **Trigger**: when does it become likely? (rain, soil moisture, ensemble forecasts);\n- **Slow movement**: is it moving? (InSAR, node inclinometers);\n- **Fast movement**: has it just slid, when, with what confidence? (seismometers and AG-CWT).\n\nFor levees the twin combines the flood load (Arpae open data, LiDAR) with the state of the levee (burrows, settlements, past breaches).' } },
    { h: { it: 'Il livello sismico', en: 'The seismic layer' }, t: {
      it: 'AG-CWT, il rivelatore nato nel mio dottorato per l\'emissione acustica, separa un record con frana da un record di solo rumore senza addestramento. Da solo però non distingue una frana da un terremoto: con un secondo stadio supervisionato, e una validazione a blocchi che non spezza gli eventi tra addestramento e test, la catena arriva al 96%, in linea con lo stato dell\'arte pubblicato (93–99%).',
      en: 'AG-CWT, the detector born in my PhD for acoustic emission, separates a landslide record from pure noise with no training. On its own it cannot tell a landslide from an earthquake: with a supervised second stage, and block validation that never splits events between training and test, the chain reaches 96%, in line with the published state of the art (93–99%).' } },
    { h: { it: 'Quello che i dati hanno detto', en: 'What the data said' }, t: {
      it: 'Su otto stazioni INGV a maggio 2023, durante l\'alluvione, la rete sismica regionale **non vede** le frane: sono piccole (area mediana 410 m²) e lontane dalle stazioni. Copernicus serve, ma per il «dove» e non per il «quando»: il calo di NDVI di Sentinel-2 le ritrova, Sentinel-1 le data entro 1,5–10 giorni. Per il gemello quindi: mappa post-evento dal satellite, innesco dal modello di pioggia e, sui versanti critici, sensori locali nei nodi GeoStream.',
      en: 'On eight INGV stations in May 2023, during the flood, the regional seismic network **does not see** the landslides: they are small (median area 410 m²) and far from the stations. Copernicus helps, but for the "where", not the "when": the Sentinel-2 NDVI drop finds them, Sentinel-1 dates them within 1.5–10 days. So, for the twin: post-event map from satellite, trigger time from the rain model and, on critical slopes, local sensors in the GeoStream nodes.' } },
  ],
  timeline: [['2026-11-26', { it: 'Risultati preliminari riprodotti esattamente sul PC (0 differenze su 635 valori)', en: 'Preliminary results reproduced exactly (0 differences out of 635 values)' }],
             ['2026-11-27', { it: 'Primo commit del livello sismico', en: 'First commit of the seismic layer' }],
             ['2026-12-09', { it: 'Retrospettiva INGV e Sentinel-1/2', en: 'INGV retrospective and Sentinel-1/2' }]],
  credits: { it: 'Dati: INGV, Arpae Emilia-Romagna, Copernicus Sentinel-1 e Sentinel-2, dataset Landquake.', en: 'Data: INGV, Arpae Emilia-Romagna, Copernicus Sentinel-1 and Sentinel-2, Landquake dataset.' },
},
pylo: {
  date: { it: 'Novembre – dicembre 2026', en: 'November – December 2026' },
  stand: { it: 'L\'app per preparare i turni di un reparto ospedaliero, con un assistente a cui chiedere i cambi e una web app per i telefoni dei medici.',
           en: 'An app to plan the shifts of a hospital ward, with an assistant to ask for changes and a web app for the doctors\' phones.' },
  facts: [[{it:'Sistemi',en:'Platforms'},{it:'Windows, Mac (Apple Silicon e Intel), Linux',en:'Windows, Mac (Apple Silicon and Intel), Linux'}],
          [{it:'Assistente',en:'Assistant'},{it:'Ollama in locale (qwen3.5:9b) o Claude',en:'local Ollama (qwen3.5:9b) or Claude'}],
          [{it:'Dati',en:'Data'},{it:'restano sul computer; archivio condiviso opzionale su un server',en:'stay on the computer; optional shared archive on a server'}],
          [{it:'Telefoni',en:'Phones'},{it:'Pylo Mobile, collegati con un QR monouso',en:'Pylo Mobile, paired with a one-time QR code'}]],
  sections: [
    { h: { it: 'Da un foglio Excel a un\'app', en: 'From a spreadsheet to an app' }, t: {
      it: 'Il reparto preparava i turni su un foglio Excel, un foglio per mese più il «rullo». Pylo legge quei file così come sono (si trascinano nello storico), riconosce i medici nuovi e li aggiunge con un clic, e riesporta nello stesso formato. Ogni medico ha le sue regole: notti, festivi, esenzioni, giorni esclusi. Da lì genera i turni del mese, partendo dalla griglia delle guardie.',
      en: 'The ward planned its shifts on a spreadsheet, one sheet per month plus the rota. Pylo reads those files as they are (drag them into the history), spots new doctors and adds them with one click, and exports back in the same format. Each doctor has their rules: nights, holidays, exemptions, excluded days. From there it generates the month\'s shifts, starting from the on-call grid.' } },
    { h: { it: 'L\'assistente', en: 'The assistant' }, t: {
      it: 'A Pylo, il batterio verde, si chiedono i cambi di turno a parole, anche allegando file: «aggiungi il dottor Rossi, non fa le notti». Di base usa **Ollama** sul computer: gratis, senza Internet, e i dati non escono. Al primo avvio l\'app installa Ollama da sola, senza permessi di amministratore, e scarica il modello mentre il resto si usa normalmente. In alternativa c\'è **Claude**, più bravo e capace di leggere foto e PDF.',
      en: 'You ask Pylo, the green bacterium, for shift changes in words, attaching files too: "add Dr Rossi, no nights". By default it uses **Ollama** on the computer: free, offline, and the data never leave. On first launch the app installs Ollama by itself, without admin rights, and downloads the model while everything else stays usable. Alternatively there is **Claude**, smarter and able to read photos and PDFs.' } },
    { h: { it: 'I telefoni e il server', en: 'Phones and the server' }, t: {
      it: 'Con Pylo Mobile ogni medico ha sul telefono i suoi turni (anche in PDF e nel calendario), il calendario del team, gli annunci e le richieste: ferie, malattia, desiderata, congressi. Il responsabile approva dal telefono. Il telefono si collega con un QR che vale una volta sola. Pylo Hub, scritto solo con la libreria standard di Python, può girare su un NAS raggiungibile in HTTPS senza aprire porte sul router: così i telefoni restano sincronizzati anche a computer spento, e più computer condividono lo stesso archivio, con le modifiche unite giorno per giorno e medico per medico.',
      en: 'With Pylo Mobile each doctor has their shifts on the phone (also as PDF and in the calendar), the team calendar, announcements and requests: leave, sickness, preferences, conferences. The head of ward approves from the phone. A phone pairs with a QR code that works once. Pylo Hub, written with the Python standard library only, can run on a NAS reachable over HTTPS without opening router ports: phones stay in sync even with the computer off, and several computers share the same archive, with changes merged day by day and doctor by doctor.' } },
  ],
  timeline: [['2026-11-21', { it: 'Prima versione per Windows e Mac', en: 'First version for Windows and Mac' }],
             ['2026-12-15', { it: 'Il giorno più intenso: 11 commit', en: 'The busiest day: 11 commits' }],
             ['2026-12-16', { it: 'Archivio condiviso sul server', en: 'Shared archive on the server' }],
             ['2026-12-18', { it: 'Certificati HTTPS verificati da Windows, per le reti d\'ospedale con ispezione', en: 'HTTPS certificates checked by Windows, for hospital networks with inspection' }]],
  credits: { it: 'Sviluppato per un reparto ospedaliero di Bologna. Repository privato.', en: 'Built for a hospital ward in Bologna. Private repository.' },
},
agcwt: {
  date: { it: '2026', en: '2026' },
  stand: { it: 'Rilevare l\'inizio di un segnale di emissione acustica trattando lo scalogramma come un\'immagine, e localizzarne la sorgente con processi gaussiani, indipendentemente dal materiale.',
           en: 'Detecting the onset of an acoustic-emission signal by reading the scalogram as an image, and locating its source with Gaussian processes, whatever the material.' },
  facts: [[{it:'Errore mediano, dati puliti',en:'Median error, clean data'},{it:'7,2 mm su alluminio, 11,3 mm su CFRP',en:'7.2 mm on aluminium, 11.3 mm on CFRP'}],
          [{it:'Miglior confronto',en:'Best benchmark'},{it:'26,6 mm (Hinkley), 22,1 mm (PhaseNet)',en:'26.6 mm (Hinkley), 22.1 mm (PhaseNet)'}],
          [{it:'Confronti',en:'Benchmarks'},{it:'12 metodi, stessa regola e stesso budget di taratura',en:'12 methods, same tuning rule and budget'}],
          [{it:'Validazione',en:'Validation'},{it:'cross-validation annidata 5 × 5, stratificata nello spazio',en:'nested 5 × 5 cross-validation, spatially stratified'}],
          [{it:'Autori',en:'Authors'},{it:'B. Baldini, F. Zonzini, L. De Marchi',en:'B. Baldini, F. Zonzini, L. De Marchi'}]],
  sections: [
    { h: { it: 'L\'idea', en: 'The idea' }, t: {
      it: 'L\'inizio di un evento di emissione acustica è un bordo nel tempo: una salita coerente di energia su più scale. AG-CWT legge lo scalogramma della trasformata wavelet continua come un\'immagine 2D e cerca quel bordo, invece di guardare la forma d\'onda campione per campione.',
      en: 'The onset of an acoustic-emission event is an edge in time: a coherent, multi-scale rise of spectral energy. AG-CWT reads the continuous-wavelet scalogram as a 2-D image and looks for that edge, instead of looking at the waveform sample by sample.' } },
    { h: { it: 'La catena', en: 'The pipeline' }, t: {
      it: '- filtro passa-banda a fase zero, con banda e finestra di rumore ricavate dagli eventi di sviluppo di ogni fold;\n- CWT di Morlet su frequenze in scala logaritmica;\n- **inviluppo** e **gradiente** mediati sulle scale, con z-score robusti sulla finestra di rumore;\n- soglia CFAR, «cancello» sull\'inviluppo, poi l\'onset sul gradiente con interpolazione sotto il campione. I pick mancanti si contano, non si inventano;\n- localizzazione: un processo gaussiano per coppia di sensori modella la differenza dei tempi d\'arrivo in funzione della posizione; la stima è il massimo a posteriori su una griglia, con le regioni di confidenza.',
      en: '- zero-phase band-pass, with band and noise window derived from the development events of each fold;\n- Morlet CWT on log-spaced frequencies;\n- scale-averaged **envelope** and **signed gradient**, with robust z-scores on the noise window;\n- CFAR threshold, a gate on the envelope, then the onset on the gradient with sub-sample interpolation. Missing picks are counted, never filled in;\n- localisation: one Gaussian process per sensor pair models the time-difference of arrival as a function of position; the estimate is the posterior maximum on a grid, with confidence regions.' } },
    { h: { it: 'Un protocollo senza scorciatoie', en: 'A protocol without shortcuts' }, t: {
      it: 'Ogni parametro è misurato, ricavato dai dati, preso dalla letteratura o tarato con cross-validation annidata, e AG-CWT e i dodici metodi di confronto hanno la stessa regola e lo stesso budget. Sotto rumore AG-CWT è migliore o statisticamente indistinguibile nella maggior parte dei confronti; le eccezioni (rumore molto forte su alluminio, rumore fortemente impulsivo) sono scritte nel paper. Lo stesso rivelatore è poi finito in GeoStream, sulle frane.',
      en: 'Every parameter is measured, derived from data, taken from the literature or tuned by nested cross-validation, and AG-CWT and the twelve benchmarks share the same rule and budget. Under noise AG-CWT is better or statistically indistinguishable in most comparisons; the exceptions (very strong noise on aluminium, strongly impulsive noise) are written in the paper. The same detector later went into GeoStream, on landslides.' } },
  ],
  timeline: [['2023-11', { it: 'Inizio del dottorato', en: 'PhD starts' }],
             ['2026-11', { it: 'Repository con codice, benchmark e script che rifanno ogni tabella e figura', en: 'Repository with code, benchmarks and scripts that rebuild every table and figure' }],
             ['2026', { it: 'Preprint su SSRN', en: 'Preprint on SSRN' }]],
  credits: { it: 'Dati: piastra di alluminio (Donati et al. 2024) e piastra in CFRP (Ternelli et al. 2026).', en: 'Data: aluminium plate (Donati et al. 2024) and CFRP plate (Ternelli et al. 2026).' },
},
sonorus: {
  date: { it: 'Novembre 2026', en: 'November 2026' },
  stand: { it: 'Trascrive le riunioni tutto sul tuo computer: testo in diretta mentre parli, poi un verbale pulito con le voci separate e i nomi. Niente cloud, nessun bot nella call.',
           en: 'Transcribes meetings entirely on your own computer: live text while you talk, then clean minutes with separate speakers and their names. No cloud, no bot joining the call.' },
  facts: [[{it:'Riunione di prova',en:'Test meeting'},{it:'23 minuti, 6 persone, GPU da portatile da 4 GB',en:'23 minutes, 6 people, 4 GB laptop GPU'}],
          [{it:'Parole recuperate unendo le due trascrizioni',en:'Words recovered by merging'},{it:'+6,2%',en:'+6.2%'}],
          [{it:'La tua voce coperta dal canale del microfono',en:'Your voice covered by the mic channel'},{it:'99,2%',en:'99.2%'}],
          [{it:'Velocità del verbale rifinito',en:'Refinement speed'},{it:'0,15 × tempo reale',en:'0.15 × real time'}],
          [{it:'Strumenti',en:'Stack'},{it:'faster-whisper, pyannote, Ollama, pywebview',en:'faster-whisper, pyannote, Ollama, pywebview'}]],
  sections: [
    { h: { it: 'Due canali', en: 'Two channels' }, t: {
      it: 'Sonorus registra separatamente quello che il computer riproduce («gli altri») e il microfono («tu»), ognuno con il suo segmentatore. Così sa quando parli tu senza bisogno di registrare prima la tua voce: il parlante di pyannote che coincide con quei momenti prende il tuo nome.',
      en: 'Sonorus records what the computer plays ("others") and the microphone ("you") separately, each with its own segmenter. So it knows when you speak without enrolling your voice first: the pyannote speaker that overlaps those moments takes your name.' } },
    { h: { it: 'Unire due trascrizioni imperfette', en: 'Merging two imperfect transcripts' }, t: {
      it: 'Le due trascrizioni sbagliano in modi diversi. Quella in diretta taglia le frasi ogni 20 secondi ma perde poco; quella rifinita è pulita ma a volte salta interi passaggi e inventa frasi di cortesia sul silenzio. Sonorus le usa una per riparare l\'altra: per tratti, ripristina dalla diretta i passaggi saltati e toglie le frasi inventate; parola per parola, dove i due sistemi non sono d\'accordo vince la versione con un termine del glossario o con la confidenza nettamente più alta.',
      en: 'The two transcripts fail in different ways. The live one cuts sentences every 20 s but rarely misses anything; the refined one is clean but sometimes drops whole stretches and invents courtesy phrases over silence. Sonorus uses each to repair the other: by stretch, it restores skipped passages from the live text and removes invented phrases; word by word, where the two disagree, the version with a glossary term or clearly higher confidence wins.' } },
    { h: { it: 'Dopo la riunione', en: 'After the meeting' }, t: {
      it: 'Un modello locale scrive il verbale: presenti, argomenti, decisioni, azioni con chi, cosa ed entro quando. Durante la riunione un modello più piccolo, sulla CPU, aggiorna ogni 5 minuti un riassunto «fin qui» senza rubare memoria alla GPU. Le azioni diventano promemoria, si cerca in tutte le riunioni e si possono fare domande con le fonti cliccabili. C\'è anche una valutazione integrata: correggi qualche minuto di testo e Sonorus calcola WER e cpWER di ogni versione.',
      en: 'A local model writes the minutes: attendees, topics, decisions, actions with who, what and by when. During the meeting a smaller model on the CPU updates a "so far" summary every 5 minutes without taking GPU memory. Actions become reminders, you can search every meeting and ask questions with clickable sources. There is built-in evaluation too: correct a few minutes of text and Sonorus computes WER and cpWER for each version.' } },
  ],
  timeline: [['2026-11-24', { it: 'Prima versione pubblica', en: 'First public version' }],
             ['2026-11-30', { it: 'Pacchetti per Windows, macOS e Linux, testati a ogni release', en: 'Packages for Windows, macOS and Linux, tested on every release' }]],
  credits: { it: 'Verbali con le voci: motore Neon Minutes (pyannote + Whisper).', en: 'Speaker-separated minutes: Neon Minutes engine (pyannote + Whisper).' },
},
safe: {
  date: { it: 'IFAB', en: 'IFAB' },
  stand: { it: 'Rilevamento di anomalie con edge AI per un impianto industriale in atmosfera esplosiva (ATEX), con modelli abbastanza piccoli da stare su un microcontrollore.',
           en: 'Edge-AI anomaly detection for an industrial plant in an explosive (ATEX) atmosphere, with models small enough for a microcontroller.' },
  facts: [[{it:'Finanziamento',en:'Funding'},{it:'Innovation grant ICSC',en:'ICSC innovation grant'}],
          [{it:'Dati',en:'Data'},{it:'7,6 milioni di campioni da sensori',en:'7.6 million sensor samples'}],
          [{it:'Modelli',en:'Models'},{it:'CNN, CNN–LSTM e autoencoder variazionale, quantizzati',en:'CNN, CNN–LSTM and variational autoencoder, quantised'}]],
  sections: [
    { h: { it: 'Il progetto', en: 'The project' }, t: {
      it: 'In un impianto ATEX non si può portare un computer qualunque vicino alle macchine: l\'intelligenza deve stare dentro un dispositivo piccolo e a basso consumo. Ho sviluppato modelli CNN, CNN–LSTM e un autoencoder variazionale per riconoscere le anomalie, e li ho quantizzati per farli girare su un microcontrollore.',
      en: 'In an ATEX plant you cannot bring any computer near the machines: the intelligence has to live in a small, low-power device. I developed CNN, CNN–LSTM and variational-autoencoder models to recognise anomalies, and quantised them to run on a microcontroller.' } },
  ],
  timeline: [],
  credits: { it: 'Progetto IFAB.', en: 'IFAB project.' },
},
'adapt-ai': {
  date: { it: 'In corso', en: 'Ongoing' },
  stand: { it: 'Un nodo sensore multimodale a basso consumo che impara sul dispositivo, per leggere livello di liquido e schiuma nei digestori anaerobici del biometano.',
           en: 'A low-power multimodal sensor node that learns on the device, to read the level of liquid and foam inside anaerobic digesters for biomethane.' },
  facts: [[{it:'Partner',en:'Partners'},{it:'SECO, SUPSI-IDSIA, Legacoop Bologna',en:'SECO, SUPSI-IDSIA, Legacoop Bologna'}],
          [{it:'Sensori',en:'Sensors'},{it:'telecamera e laser a tempo di volo (ToF)',en:'camera and time-of-flight (ToF) laser'}],
          [{it:'Modello attuale',en:'Current model'},{it:'circa 98% sul test set sintetico',en:'about 98% on the synthetic test set'}],
          [{it:'Dati reali previsti',en:'Planned real data'},{it:'circa 20.000 immagini, due configurazioni',en:'about 20,000 images, two setups'}]],
  sections: [
    { h: { it: 'Perché', en: 'Why' }, t: {
      it: 'Controllare a mano il livello di liquido e schiuma dentro un digestore è costoso e rischioso. Una telecamera con un laser ToF può farlo dall\'alto, ma l\'ambiente cambia nel tempo: il modello deve continuare a imparare sul dispositivo, senza rimandare i dati a un server.',
      en: 'Checking liquid and foam levels inside a digester by hand is costly and risky. A camera with a ToF laser can do it from above, but the environment changes over time: the model must keep learning on the device, without sending data back to a server.' } },
    { h: { it: 'Dal simulatore al serbatoio', en: 'From simulator to tank' }, t: {
      it: 'Il modello è addestrato su immagini sintetiche (Isaac Sim) e lì funziona. Il passo successivo è dimostrare il «domain gap» con un piccolo dataset sintetico volutamente diverso (colori e geometria del contenitore), poi provare il ToF su piccola scala, anche sull\'acqua, prima di comprare un serbatoio da 500 litri e acquisire i dati veri, di giorno e di notte, con e senza schiuma. IDSIA lavora al riaddestramento continuo e auto-supervisionato a bordo.',
      en: 'The model is trained on synthetic images (Isaac Sim) and works there. The next step is to prove the domain gap with a small, deliberately different synthetic dataset (container colours and geometry), then test the ToF at small scale, on water too, before buying a 500-litre tank and acquiring real data, day and night, with and without foam. IDSIA works on continual, self-supervised on-device retraining.' } },
  ],
  timeline: [['2026-11-24', { it: 'Call di avanzamento: piano per domain gap, prove ToF e acquisizione', en: 'Progress call: plan for domain gap, ToF tests and acquisition' }]],
  credits: { it: 'Progetto IFAB con SECO, SUPSI-IDSIA e Legacoop Bologna.', en: 'IFAB project with SECO, SUPSI-IDSIA and Legacoop Bologna.' },
},
si4: {
  date: { it: 'IFAB', en: 'IFAB' },
  stand: { it: 'Catalogo dati e pipeline per un indice SaaS che collega l\'impatto sociale e il rendimento finanziario degli investimenti in infrastrutture sociali.',
           en: 'Data catalogue and pipelines for a SaaS index linking the social impact and financial returns of social-infrastructure investments.' },
  facts: [[{it:'Bando',en:'Call'},{it:'europeo',en:'EU call'}],
          [{it:'Il mio ruolo',en:'My role'},{it:'catalogo dati e pipeline',en:'data catalogue and pipelines'}]],
  sections: [
    { h: { it: 'Il progetto', en: 'The project' }, t: {
      it: 'Per misurare insieme impatto sociale e rendimento servono dati da fonti molto diverse, messi in un formato che si possa interrogare. Ho costruito il catalogo dei dati e le pipeline che li alimentano.',
      en: 'Measuring social impact and returns together needs data from very different sources, brought into a format you can query. I built the data catalogue and the pipelines that feed it.' } },
  ],
  timeline: [],
  credits: { it: 'Progetto IFAB.', en: 'IFAB project.' },
},
};
