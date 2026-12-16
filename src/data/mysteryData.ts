import {
  AudioTape,
  BoardConnection,
  ChapterId,
  CharacterProfile,
  DialogueEncounter,
  EvidenceCategory,
  EvidenceItem,
  GameProgressState,
  LocalizedText,
  PuzzleDefinition,
  SceneId,
  TimelineEvent,
} from '../types/game';

export const INITIAL_PROGRESS_STATE: GameProgressState = {
  chapter: ChapterId.CHAPTER_1,
  scene: SceneId.STATION,
  playerTransform: { x: 0, y: 1.68, z: 9.5, yaw: 0, pitch: -0.04 },
  collectedEvidence: [],
  solvedPuzzles: [],
  discoveredConnections: [],
  timelineOrder: ['tl_1', 'tl_2', 'tl_3', 'tl_4', 'tl_5'],
  timelineSolved: false,
  talkedChoices: [],
  flashlightOn: true,
  unlockedScenes: [SceneId.STATION],
  endingUnlocked: null,
  playtimeSeconds: 0,
};

export const CHARACTERS: CharacterProfile[] = [
  {
    id: 'detective',
    name: { en: 'The Detective (You)', ar: 'المحقق (أنت)' },
    role: { en: 'Independent Municipal Inspector', ar: 'مفتش تحقيقات مستقل' },
    summary: {
      en: 'Sent to Mirad in late 1998 to audit the municipal archive prior to its permanent closure and verify unresolved personnel files.',
      ar: 'أُرسل إلى بلدة ميراد أواخر عام ١٩٩٨ لتدقيق الأرشيف البلدي قبل إغلاقه النهائي والتحقق من الملفات العالقة.',
    },
    motiveHint: {
      en: 'Follow documented contradictions rather than official summaries.',
      ar: 'تتبّع التناقضات الموثقة بدلاً من الاكتفاء بالتقارير الرسمية.',
    },
  },
  {
    id: 'adam_ryan',
    name: { en: 'Adam Ryan', ar: 'آدم ريان' },
    role: { en: 'Missing Archive Clerk', ar: 'موظف الأرشيف المفقود' },
    summary: {
      en: 'Senior archivist who vanished on November 14, 1994. Official records claim he resigned and boarded the 00:15 midnight train.',
      ar: 'أمين حفظ أول اختفى ليلة ١٤ نوفمبر ١٩٩٤. تدّعي السجلات الرسمية أنه استقال وغادر على قطار منتصف الليل ٠٠:١٥.',
    },
    motiveHint: {
      en: 'Had begun indexing restricted pre-1980 environmental files days before disappearing.',
      ar: 'بدأ فهرسة ملفات بيئية محظورة تعود لما قبل ١٩٨٠ قبل اختفائه بأيام.',
    },
  },
  {
    id: 'layla_mansour',
    name: { en: 'Layla Mansour', ar: 'ليلى منصور' },
    role: { en: 'Archive Administrator', ar: 'مديرة الأرشيف البلدي' },
    summary: {
      en: 'Oversaw Mirad Municipal Archive for twelve years and personally signed the closure order and Adam’s termination report.',
      ar: 'أشرفت على أرشيف بلدية ميراد لاثني عشر عاماً ووقّعت بنفسها أمر الإغلاق وتقرير إنهاء خدمة آدم.',
    },
    motiveHint: {
      en: 'Insists she left at 18:00 on Nov 14 and denies knowing anything about basement file R-17.',
      ar: 'تُصرّ على أنها غادرت الساعة ١٨:٠٠ يوم ١٤ نوفمبر وتنفي معرفتها بملف القبو R-17.',
    },
  },
  {
    id: 'youssef_haddad',
    name: { en: 'Youssef Haddad', ar: 'يوسف حداد' },
    role: { en: 'Former Station Guard', ar: 'حارس المحطة السابق' },
    summary: {
      en: 'Night watchman at Mirad Old Railway Station in 1994. Retired abruptly two weeks after Adam’s disappearance.',
      ar: 'الحارس الليلي لمحطة قطار ميراد عام ١٩٩٤. تقاعد فجأة بعد أسبوعين من اختفاء آدم.',
    },
    motiveHint: {
      en: 'Recorded nightly audio logs on cassette and still fears retaliation from local officials.',
      ar: 'كان يسجل ملاحظاته الليلية على أشرطة كاسيت ولا يزال يخشى انتقام المتنفذين.',
    },
  },
  {
    id: 'dr_samer',
    name: { en: 'Dr. Samer', ar: 'الدكتور سامر' },
    role: { en: 'Former District Physician', ar: 'طبيب المنطقة السابق' },
    summary: {
      en: 'Served as Mirad’s municipal doctor and authored the 1974 quarry health compliance certificates.',
      ar: 'عمل طبيباً للبلدية ووقّع شهادات السلامة الصحية لمحاجر ميراد عام ١٩٧٤.',
    },
    motiveHint: {
      en: 'Owned a private medical van seen near the station during the November storm.',
      ar: 'كان يمتلك مركبة إسعاف خاصة شوهدت قرب المحطة ليلة العاصفة.',
    },
  },
];

export const EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'ev_station_ledger',
    code: 'EV-01',
    category: EvidenceCategory.DOCUMENT,
    name: { en: 'Altered Station Dispatch Log', ar: 'سجل حركة القطارات المعدّل' },
    description: {
      en: 'Official November 14, 1994 ledger from the ticket desk. Passenger "A. Ryan — 00:15" was written in noticeably darker ink.',
      ar: 'سجل ١٤ نوفمبر ١٩٩٤ الرسمي من مكتب التذاكر. اسم المسافر «آدم ريان — ٠٠:١٥» كُتب بحبر مختلف وأحدث عهداً.',
    },
    detailText: {
      en: 'MIRAD STATION LOG — NOV 14, 1994\nTrain #04: Scheduled 00:15 · Actual 00:16\nPassenger Note (added in margin): "A. Ryan departed 00:15, single ticket."\nMaintenance Stamp: "Power surge cut master platform clock at 02:17 AM — fuse blown, never repaired."',
      ar: 'سجل محطة ميراد — ١٤ نوفمبر ١٩٩٤\nالقطار رقم ٠٤: الموعد ٠٠:١٥ · المغادرة ٠٠:١٦\nملاحظة هامشية (مضافة لاحقاً): «غادر آدم ريان الساعة ٠٠:١٥ بتذكرة ذهاب فقط.»\nختم الصيانة: «انقطاع كهربائي أوقف ساعة الرصيف الرئيسية عند ٠٢:١٧ فجراً — المصهر تالف.»',
    },
    location: { en: 'Ticket Office Desk · Station', ar: 'مكتب التذاكر · المحطة' },
    scene: SceneId.STATION,
    relatedCharacters: ['adam_ryan', 'youssef_haddad'],
    relatedEvidence: ['ev_station_photo', 'ev_witness_youssef', 'ev_misleading_ticket'],
    dateStamp: '1994-11-14',
  },
  {
    id: 'ev_station_photo',
    code: 'EV-02',
    category: EvidenceCategory.PHOTOGRAPH,
    name: { en: 'Storm-Damaged Platform Photo', ar: 'صورة الرصيف المتضررة بالمطر' },
    description: {
      en: 'A 35mm snapshot dropped between waiting room bench slats. Shows Adam Ryan standing beneath the frozen station clock.',
      ar: 'صورة فوتوغرافية سقطت بين ألواح مقعد الانتظار، تُظهر آدم ريان واقفاً تحت ساعة المحطة المتوقفة.',
    },
    detailText: {
      en: 'PHOTOGRAPH ANALYSIS (1994-11-14):\nSubject: Adam Ryan holding a sealed archive folder.\nBackground: Platform clock reads 02:17. Beside the pillar stands a man in a dark trench coat carrying a black medical valise marked "DR. S.".\nConclusion: Adam was still in Mirad two hours AFTER the 00:15 train.',
      ar: 'تحليل الصورة (١٩٩٤/١١/١٤):\nالشخص: آدم ريان يحمل ملف أرشيف مختوماً.\nالخلفية: ساعة الرصيف تشير إلى ٠٢:١٧. بجانب العمود يقف رجل بمعطف داكن يحمل حقيبة طبية سوداء تحمل الأحرف «د. س».\nالخلاصة: كان آدم لا يزال في ميراد بعد ساعتين كاملتين من قطار ٠٠:١٥.',
    },
    location: { en: 'Waiting Room Bench · Station', ar: 'مقعد غرفة الانتظار · المحطة' },
    scene: SceneId.STATION,
    relatedCharacters: ['adam_ryan', 'dr_samer'],
    relatedEvidence: ['ev_station_ledger', 'ev_samer_receipt'],
    dateStamp: '1994-11-14 · 02:17',
  },
  {
    id: 'ev_cassette_01',
    code: 'EV-03',
    category: EvidenceCategory.AUDIO,
    name: { en: 'Cassette #01 · Night Shift Tape', ar: 'كاسيت رقم ٠١ · شريط المناوبة الليلية' },
    description: {
      en: 'An iron-oxide audio cassette left in the waiting room recorder. Bears Youssef Haddad’s handwriting and a visible tape splice.',
      ar: 'شريط كاسيت متروك داخل المسجل في غرفة الانتظار، يحمل خط الحارس يوسف حداد وآثار قطع ووصل واضحة.',
    },
    detailText: {
      en: 'CASSETTE #01 — YOUSSEF HADDAD NIGHT LOG\nNote on shell: "Archive Shelf Reference — Inspect splice at 00:18 for hidden recording."\nUse the Cassette Deck inspector to play and isolate the magnetic splice.',
      ar: 'كاسيت ٠١ — تسجيل يوسف حداد الليلي\nملاحظة على الغلاف: «مرجع خزانة الأرشيف — افحص القطع عند الثانية ٠٠:١٨ لسماع التسجيل المخفي.»\nاستخدم مشغل الكاسيت لتشغيل الشريط وعزل الوصلة المغناطيسية.',
    },
    location: { en: 'Waiting Room Table · Station', ar: 'طاولة غرفة الانتظار · المحطة' },
    scene: SceneId.STATION,
    relatedCharacters: ['youssef_haddad', 'adam_ryan', 'layla_mansour'],
    relatedEvidence: ['ev_youssef_memo', 'ev_adam_notebook'],
    audioTapeId: 'tape_01',
  },
  {
    id: 'ev_youssef_memo',
    code: 'EV-04',
    category: EvidenceCategory.OBJECT,
    name: { en: 'Archive Gate Key & Guard Memo', ar: 'مفتاح بوابة الأرشيف ومذكرة الحارس' },
    description: {
      en: 'Recovered from the locked ticket drawer (0217). Includes the brass Archive Gate Key and Youssef’s unsent confession note.',
      ar: 'عُثر عليها داخل الدرج المقفل (٠٢١٧). تضم المفتاح النحاسي لبوابة الأرشيف ومذكرة اعتراف غير مرسلة من يوسف.',
    },
    detailText: {
      en: 'UNSENT MEMO — Y. HADDAD:\n"She told me Adam had lost his mind and that I would lose my pension if I didn’t write 00:15 in the dispatch book. The black van took him toward the quarry road, not the train."',
      ar: 'مذكرة غير مرسلة — يوسف حداد:\n«أخبرتني أن آدم فقد عقله وأنني سأفقد معاشي التقاعدي إن لم أكتب ٠٠:١٥ في سجل المغادرة. السيارة السوداء أخذته نحو طريق المحاجر لا القطار.»',
    },
    location: { en: 'Locked Ticket Drawer · Station', ar: 'درج التذاكر المقفل · المحطة' },
    scene: SceneId.STATION,
    relatedCharacters: ['youssef_haddad', 'layla_mansour'],
    relatedEvidence: ['ev_station_ledger', 'ev_witness_youssef'],
  },
  {
    id: 'ev_layla_ledger',
    code: 'EV-05',
    category: EvidenceCategory.HISTORICAL,
    name: { en: 'Archive Attendance & Hatch Log', ar: 'سجل الدوام وبوابة القبو' },
    description: {
      en: 'Administrative sign-out sheet on Layla Mansour’s desk. Lists her departure at 18:00, yet bears a midnight basement entry.',
      ar: 'كشف الحضور والانصراف على مكتب ليلى منصور. يُظهر انصرافها الساعة ١٨:٠٠، لكنه يتضمن توقيع دخول للقبو بعد منتصف الليل.',
    },
    detailText: {
      en: 'ARCHIVE SIGN-OUT — NOV 14, 1994\nL. Mansour: Out 18:00.\nA. Ryan: In 08:30 / Out — [BLANK].\nBasement Hatch Manual Override (Page 42): "01:45 AM — Keyholder #01 (L.M.) accessed Sub-Vault R-17."',
      ar: 'سجل الأرشيف — ١٤ نوفمبر ١٩٩٤\nليلى منصور: خروج ١٨:٠٠.\nآدم ريان: دخول ٠٨:٣٠ / خروج — [فارغ].\nسجل القبو اليدوي (صفحة ٤٢): «٠١:٤٥ فجراً — حامل المفتاح ٠١ (ل.م) دخل القبو الفرعي R-17.»',
    },
    location: { en: 'Administrator Desk · Archive', ar: 'مكتب المديرة · الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['layla_mansour', 'adam_ryan'],
    relatedEvidence: ['ev_witness_layla', 'ev_file_r17'],
    dateStamp: '1994-11-14 · 01:45',
  },
  {
    id: 'ev_adam_notebook',
    code: 'EV-06',
    category: EvidenceCategory.DOCUMENT,
    name: { en: 'Adam’s Carbon-Paper Notebook', ar: 'دفتر آدم الكربوني المخفي' },
    description: {
      en: 'Tucked beneath Adam’s overturned chair. Reveals his safe combination method and references to the 1974 quarry cover-up.',
      ar: 'مخبأ تحت كرسي آدم المقلوب. يكشف طريقة رمز الخزنة ويشير إلى تستر بيئي يعود لعام ١٩٧٤.',
    },
    detailText: {
      en: 'ADAM RYAN — PERSONAL NOTES:\n"They altered the 1974 quarry reports to hide lead runoff in Mirad’s well water. I moved the original annex into my office safe.\nReminder: Safe combination = Drawer & Ledger numbers from Cassette #01 (48 + 19)."',
      ar: 'ملاحظات آدم ريان الخاصة:\n«زوّروا تقارير المحاجر لعام ١٩٧٤ لإخفاء تسرب الرصاص إلى مياه ميراد. نقلت الملحق الأصلي إلى خزنة مكتبي.\nتذكير: رمز الخزنة = رقم الدرج والسجل المذكور في الكاسيت ٠١ (٤٨ + ١٩).»',
    },
    location: { en: "Adam's Office Desk · Archive", ar: 'مكتب آدم · الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['adam_ryan'],
    relatedEvidence: ['ev_cassette_01', 'ev_file_r17'],
  },
  {
    id: 'ev_samer_receipt',
    code: 'EV-07',
    category: EvidenceCategory.DOCUMENT,
    name: { en: 'Falsified Medical Transfer Order', ar: 'أمر نقل طبي طارئ مزوّر' },
    description: {
      en: 'Signed by Dr. Samer at 02:30 AM on November 14, authorizing emergency sedation of an unnamed "delusional clerk".',
      ar: 'موقّع من الدكتور سامر الساعة ٠٢:٣٠ فجراً يوم ١٤ نوفمبر، يأذن بتخدير ونقل «موظف مصاب بالهذيان» دون ذكر اسمه.',
    },
    detailText: {
      en: 'PRIVATE MEDICAL TRANSFER #74-B\nDate: 1994-11-14 · Time: 02:30 AM\nPhysician: Dr. Samer\nPatient: [REDACTED — Municipal Archive Employee]\nMedication: Chlorpromazine 50mg IM · Destination: North Ridge Sanatorium.\nCountersigned by: L. Mansour. (Vault Reference: 1974)',
      ar: 'أمر نقل طبي خاص #74-B\nالتاريخ: ١٩٩٤/١١/١٤ · الوقت: ٠٢:٣٠ فجراً\nالطبيب: د. سامر\nالمريض: [محجوب — موظف أرشيف البلدية]\nالجرعة: مهدئ عضلي ٥٠ ملغ · الوجهة: مصحة التل الشمالي.\nتوقيع مصادقة: ليلى منصور. (مرجع القبو: ١٩٧٤)',
    },
    location: { en: 'Filing Cabinet B · Archive', ar: 'خزانة الملفات B · الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['dr_samer', 'layla_mansour', 'adam_ryan'],
    relatedEvidence: ['ev_station_photo', 'ev_layla_ledger'],
    dateStamp: '1994-11-14 · 02:30',
  },
  {
    id: 'ev_misleading_ticket',
    code: 'EV-08',
    category: EvidenceCategory.OBJECT,
    name: { en: 'Torn Train Stub #0015', ar: 'قسيمة تذكرة قطار ممزقة #0015' },
    description: {
      en: 'A half-burned ticket stub stamped 00:15 found in the archive wastebasket. Noticeably uncreased despite being "used".',
      ar: 'كعب تذكرة محترق جزئياً مختوم بوقت ٠٠:١٥ عُثر عليه في سلة مهملات الأرشيف، ويبدو غير مثني رغم ادعاء استخدامه.',
    },
    detailText: {
      en: 'MIRAD RAIL TICKET #0015\nDeparture: 00:15 · Destination: Capital Terminal.\nInspector Note: Ticket perforation is intact—the conductor never punched this stub. It appears planted to reinforce the 00:15 departure story.',
      ar: 'تذكرة قطار ميراد #0015\nالمغادرة: ٠٠:١٥ · الوجهة: المحطة المركزية.\nملاحظة المحقق: ثقب التفتيش سليم تماماً ولم يثقبها القاطع؛ يبدو أنها زُرعت لتدعيم رواية السفر.',
    },
    location: { en: 'Archive Wastebasket · Archive', ar: 'سلة المهملات · الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['adam_ryan', 'layla_mansour'],
    relatedEvidence: ['ev_station_ledger', 'ev_station_photo'],
    isMisleading: true,
  },
  {
    id: 'ev_witness_layla',
    code: 'EV-09',
    category: EvidenceCategory.TESTIMONY,
    name: { en: "Layla Mansour's Written Statement", ar: 'إفادة ليلى منصور المكتوبة' },
    description: {
      en: 'Formal statement provided to the 1998 audit committee denying any presence at the archive or station after 18:00.',
      ar: 'إفادة رسمية قدمتها للجنة التدقيق عام ١٩٩٨ تنفي فيها وجودها في الأرشيف أو المحطة بعد السادسة مساءً.',
    },
    detailText: {
      en: 'STATEMENT — LAYLA MANSOUR:\n"I locked my office at 18:00 sharp and went home. Adam must have resigned on impulse and caught the 00:15 train. I have never held keys to the sub-basement."',
      ar: 'إفادة — ليلى منصور:\n«أغلقت مكتبي تمام السادسة مساءً وعدت لمنزلي. لا بد أن آدم استقال باندفاع واستقل قطار ٠٠:١٥. لم أحمل يوماً مفاتيح القبو السفلي.»',
    },
    location: { en: 'Interview Transcript · Archive', ar: 'محضر الاستجواب · الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['layla_mansour'],
    relatedEvidence: ['ev_layla_ledger', 'ev_samer_receipt'],
  },
  {
    id: 'ev_witness_youssef',
    code: 'EV-10',
    category: EvidenceCategory.TESTIMONY,
    name: { en: "Youssef Haddad's Recorded Confession", ar: 'شهادة يوسف حداد المسجلة' },
    description: {
      en: 'Obtained after confronting Youssef’s station phone log with the platform photo. Confirms the 00:15 entry was coerced.',
      ar: 'تم الحصول عليها بعد مواجهة سجل الحارس بالصورة الفوتوغرافية. تؤكد أن تسجيل ٠٠:١٥ جرى تحت الإكراه.',
    },
    detailText: {
      en: 'YOUSSEF HADDAD TESTIMONY:\n"Layla came to the station at 02:10 with Dr. Samer. Adam was trying to board the maintenance railcar with a box marked R-17. Samer injected him behind the waiting room. Layla forced me to alter the ledger."',
      ar: 'شهادة يوسف حداد:\n«جاءت ليلى إلى المحطة الساعة ٠٢:١٠ برفقة الدكتور سامر. كان آدم يحاول الهرب بعربة الصيانة ومعه صندوق عليه رمز R-17. حقنه سامر خلف غرفة الانتظار، وأجبرتني ليلى على تزوير السجل.»',
    },
    location: { en: 'Guard Intercom · Station / Archive', ar: 'هاتف الحراسة · المحطة / الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['youssef_haddad', 'layla_mansour', 'dr_samer'],
    relatedEvidence: ['ev_station_ledger', 'ev_youssef_memo'],
  },
  {
    id: 'ev_cassette_02',
    code: 'EV-11',
    category: EvidenceCategory.AUDIO,
    name: { en: 'Cassette #02 · Basement Vault Key & Tape', ar: 'كاسيت رقم ٠٢ · مفتاح وشريط القبو' },
    description: {
      en: 'Secured inside Adam’s office safe (4819). Includes the Basement Hatch Keycard and Adam’s personal recording from November 13.',
      ar: 'محفوظة داخل خزنة مكتب آدم (٤٨١٩). تتضمن بطاقة فتح القبو وتسجيلاً شخصياً لآدم بتاريخ ١٣ نوفمبر.',
    },
    detailText: {
      en: 'CASSETTE #02 + BASEMENT KEYCARD\nAdam explains why he copied File R-17 and notes the Sub-Vault R-17 code is the year of the original quarry spill: 1974.',
      ar: 'كاسيت ٠٢ + بطاقة القبو\nيشرح آدم سبب نسخه لملف R-17 ويذكر أن رمز بوابة القبو المحظور هو عام حادثة المحاجر الأولى: ١٩٧٤.',
    },
    location: { en: "Adam's Office Safe · Archive", ar: 'خزنة مكتب آدم · الأرشيف' },
    scene: SceneId.ARCHIVE,
    relatedCharacters: ['adam_ryan', 'dr_samer'],
    relatedEvidence: ['ev_adam_notebook', 'ev_file_r17'],
    audioTapeId: 'tape_02',
  },
  {
    id: 'ev_file_r17',
    code: 'EV-12',
    category: EvidenceCategory.HISTORICAL,
    name: { en: 'File R-17 · Mirad Water Contamination', ar: 'ملف R-17 · تلوث مياه ميراد' },
    description: {
      en: 'The suppressed 1974 toxicology dossier hidden inside Sub-Vault R-17. Signed by Layla Mansour and Dr. Samer.',
      ar: 'ملف السموم المخفي لعام ١٩٧٤ داخل القبو المحظور R-17، وممهور بتوقيع ليلى منصور والدكتور سامر.',
    },
    detailText: {
      en: 'CLASSIFIED DOSSIER R-17 (1974–1994)\nFindings: Quarry tailings leaked toxic lead compounds into Mirad municipal reservoirs.\nSuppression Order: Signed by Municipal Clerk L. Mansour & Chief Physician Dr. Samer to prevent compensation lawsuits.\nAttachment: Adam Ryan’s 1994 whistleblowing draft.',
      ar: 'ملف سري R-17 (١٩٧٤–١٩٩٤)\nالنتائج: تسرب مخلفات المحاجر المحتوية على الرصاص إلى خزانات مياه بلدة ميراد.\nأمر الحجب: موقّع من مديرة الأرشيف ليلى منصور والطبيب سامر لمنع الملاحقة القضائية.\nمرفق: مسودة بلاغ آدم ريان عام ١٩٩٤.',
    },
    location: { en: 'Sub-Vault R-17 · Basement', ar: 'خزانة R-17 · القبو المحظور' },
    scene: SceneId.BASEMENT,
    relatedCharacters: ['layla_mansour', 'dr_samer', 'adam_ryan'],
    relatedEvidence: ['ev_samer_receipt', 'ev_cassette_03'],
    dateStamp: '1974 / 1994',
  },
  {
    id: 'ev_cassette_03',
    code: 'EV-13',
    category: EvidenceCategory.AUDIO,
    name: { en: 'The Last Recording · Master Reel', ar: 'آخر تسجيل · الشريط الأصلي' },
    description: {
      en: 'The unedited master tape from 02:14 AM, November 14, locked beside File R-17. Captures the truth behind Adam Ryan’s disappearance.',
      ar: 'الشريط الأصلي غير المعدّل المسجل الساعة ٠٢:١٤ فجر ١٤ نوفمبر بجانب ملف R-17. يوثق الحقيقة الكاملة لاختفاء آدم ريان.',
    },
    detailText: {
      en: 'MASTER REEL — 1994-11-14 · 02:14 AM\nUncut audio confrontation between Adam Ryan, Layla Mansour, and Dr. Samer inside Mirad Station minutes before the power surge stopped the clock at 02:17.',
      ar: 'الشريط الرئيسي — ١٩٩٤/١١/١٤ · ٠٢:١٤ فجراً\nتسجيل كامل غير مقطوع للمواجهة بين آدم ريان وليلى منصور والدكتور سامر داخل محطة ميراد قبل انقطاع الكهرباء وتوقف الساعة عند ٠٢:١٧.',
    },
    location: { en: 'Evidence Reel Desk · Basement', ar: 'طاولة الأشرطة · القبو المحظور' },
    scene: SceneId.BASEMENT,
    relatedCharacters: ['adam_ryan', 'layla_mansour', 'dr_samer'],
    relatedEvidence: ['ev_file_r17', 'ev_cassette_01', 'ev_samer_receipt'],
    audioTapeId: 'tape_03',
  },
];

export const AUDIO_TAPES: Record<string, AudioTape> = {
  tape_01: {
    id: 'tape_01',
    evidenceId: 'ev_cassette_01',
    title: { en: 'Cassette #01 — Station Night Shift (Nov 14)', ar: 'كاسيت ٠١ — تسجيل المناوبة الليلية (١٤ نوفمبر)' },
    durationSec: 32,
    anomalyRangeSec: [16, 23],
    extractedCode: '4819',
    segments: [
      {
        startSec: 0,
        endSec: 8,
        speaker: { en: 'Youssef Haddad', ar: 'يوسف حداد' },
        text: {
          en: '[Rain & distant wind] "Station log, November 14. Midnight train 04 cleared platform one at 00:16. Platform empty."',
          ar: '[صوت مطر ورياح] «سجل المحطة، ١٤ نوفمبر. غادر قطار منتصف الليل ٠٤ الرصيف الأول عند ٠٠:١٦. الرصيف خالٍ.»',
        },
      },
      {
        startSec: 8,
        endSec: 16,
        speaker: { en: 'Tape Static', ar: 'تشويش الشريط' },
        text: {
          en: '[Sharp mechanical click — recorder paused and resumed two hours later]',
          ar: '[نقرة ميكانيكية حادة — تم إيقاف المسجل واستئنافه بعد ساعتين]',
        },
      },
      {
        startSec: 16,
        endSec: 23,
        speaker: { en: 'Spliced Fragment (Adam Ryan)', ar: 'مقطع مقصوص (آدم ريان)' },
        isAnomaly: true,
        text: {
          en: '[Distorted splice] "—won’t stay quiet! File R-17, Drawer 48, Ledger 19! Put that needle away, Samer—"',
          ar: '[وصلة مشوشة] «—لن أصمت! ملف R-17، الدرج ٤٨، السجل ١٩! أبعد تلك الحقنة يا سامر—»',
        },
      },
      {
        startSec: 23,
        endSec: 32,
        speaker: { en: 'Youssef Haddad', ar: 'يوسف حداد' },
        text: {
          en: '[Electrical hum] "...Power just cut out. Platform clock stopped at 02:17. God forgive me."',
          ar: '[طنين كهربائي] «...انقطع التيار للتو. ساعة الرصيف توقفت عند ٠٢:١٧. سامحني يا الله.»',
        },
      },
    ],
  },
  tape_02: {
    id: 'tape_02',
    evidenceId: 'ev_cassette_02',
    title: { en: 'Cassette #02 — Adam Ryan Personal Memo (Nov 13)', ar: 'كاسيت ٠٢ — مذكرة آدم الشخصية (١٣ نوفمبر)' },
    durationSec: 24,
    segments: [
      {
        startSec: 0,
        endSec: 12,
        speaker: { en: 'Adam Ryan', ar: 'آدم ريان' },
        text: {
          en: '"If anything happens to me before Monday, look inside Sub-Vault R-17. The vault code is the year of the quarry spill: 1974."',
          ar: '«إذا حدث لي أي مكروه قبل الإثنين، ابحثوا داخل القبو الفرعي R-17. رمز القبو هو سنة تسرب المحاجر: ١٩٧٤.»',
        },
      },
      {
        startSec: 12,
        endSec: 24,
        speaker: { en: 'Adam Ryan', ar: 'آدم ريان' },
        text: {
          en: '"Layla knows I copied the 1974 toxicology report. I’m taking the night railcar out of Mirad tonight."',
          ar: '«ليلى تعلم أنني نسخت تقرير السموم لعام ١٩٧٤. سأغادر ميراد الليلة عبر عربة الصيانة.»',
        },
      },
    ],
  },
  tape_03: {
    id: 'tape_03',
    evidenceId: 'ev_cassette_03',
    title: { en: 'The Last Recording — Master Reel (02:14 AM)', ar: 'آخر تسجيل — الشريط الأصلي (٠٢:١٤ فجراً)' },
    durationSec: 30,
    segments: [
      {
        startSec: 0,
        endSec: 10,
        speaker: { en: 'Layla Mansour', ar: 'ليلى منصور' },
        text: {
          en: '"Hand over the R-17 copies, Adam. If those 1974 water tests go public, the entire town council—and my career—are finished."',
          ar: '«سلّمني نسخ R-17 يا آدم. إذا نُشرت فحوصات المياه لعام ١٩٧٤، سينتهي المجلس البلدي ومستقبلي بالكامل.»',
        },
      },
      {
        startSec: 10,
        endSec: 20,
        speaker: { en: 'Dr. Samer', ar: 'الدكتور سامر' },
        text: {
          en: '"Hold his arm, Youssef. The transfer papers are already signed—acute exhaustion, fifty milligrams. Nobody checks a private clinic."',
          ar: '«أمسك ذراعه يا يوسف. أوراق النقل الطبي موقعة جاهزة — إرهاق حاد، خمسون ملغ. لن يفتش أحد في المصحة الخاصة.»',
        },
      },
      {
        startSec: 20,
        endSec: 30,
        speaker: { en: 'Adam Ryan', ar: 'آدم ريان' },
        text: {
          en: '[Struggle, heavy rain, breaker snap at 02:17] "You altered the— [Tape ends]"',
          ar: '[عراك، مطر غزير، صوت قاطع كهربائي عند ٠٢:١٧] «لقد زوّرتم الـ— [ينقطع التسجيل]»',
        },
      },
    ],
  },
};

export const PUZZLES: Record<string, PuzzleDefinition> = {
  puz_station_drawer: {
    id: 'puz_station_drawer',
    scene: SceneId.STATION,
    type: 'code',
    title: { en: 'Station Master Locked Drawer', ar: 'درج ناظر المحطة المقفل' },
    prompt: {
      en: 'A brass 4-digit padlock secures the Archive Gate Key. Check the frozen station clock and dispatch maintenance note.',
      ar: 'قفل نحاسي من ٤ أرقام يؤمّن مفتاح بوابة الأرشيف. تحقق من ساعة المحطة المتوقفة وملاحظة الصيانة في السجل.',
    },
    solution: '0217',
    digits: 4,
    hints: [
      {
        en: 'Look up at the platform clock above the waiting room or read the maintenance stamp in the Dispatch Log.',
        ar: 'انظر إلى ساعة الرصيف فوق غرفة الانتظار أو اقرأ ختم الصيانة في سجل حركة القطارات.',
      },
      {
        en: 'The power surge stopped the clock at 02:17 AM. Enter 0217.',
        ar: 'الانقطاع الكهربائي أوقف الساعة عند ٠٢:١٧ فجراً. أدخل ٠٢١٧.',
      },
    ],
    rewardEvidenceId: 'ev_youssef_memo',
    unlocksScene: SceneId.ARCHIVE,
    unlocksChapter: ChapterId.CHAPTER_2,
  },
  puz_archive_safe: {
    id: 'puz_archive_safe',
    scene: SceneId.ARCHIVE,
    type: 'code',
    title: { en: "Adam's Reinforced Desk Safe", ar: 'خزنة مكتب آدم المصفحة' },
    prompt: {
      en: "Adam's safe requires a 4-digit reference. Combine the Drawer and Ledger numbers recovered from Cassette #01's tape splice.",
      ar: 'تتطلب خزنة آدم رمزاً من ٤ أرقام. اجمع رقم الدرج ورقم السجل المستخرجين من وصلة الكاسيت ٠١.',
    },
    solution: '4819',
    digits: 4,
    hints: [
      {
        en: "Open Cassette #01 in your Journal and click 'Isolate Tape Splice' (or check Adam's carbon notebook).",
        ar: 'افتح الكاسيت ٠١ في دفترك واضغط «عزل وصلة الشريط» (أو راجع دفتر آدم الكربوني).',
      },
      {
        en: 'Adam shouts "Drawer 48, Ledger 19!" Combine them: 4819.',
        ar: 'يصرخ آدم: «الدرج ٤٨، السجل ١٩!» اجمع الرقمين: ٤٨١٩.',
      },
    ],
    rewardEvidenceId: 'ev_cassette_02',
    unlocksScene: SceneId.BASEMENT,
    unlocksChapter: ChapterId.CHAPTER_3,
  },
  puz_basement_vault: {
    id: 'puz_basement_vault',
    scene: SceneId.BASEMENT,
    type: 'code',
    title: { en: 'Sub-Vault R-17 Steel Door', ar: 'الباب الفولاذي للقبو R-17' },
    prompt: {
      en: 'The inner vault holding File R-17 and the Master Reel is locked by a 4-digit year dial.',
      ar: 'الخزانة الداخلية التي تضم ملف R-17 والشريط الرئيسي مغلقة بقفل رقمي من ٤ خانات لسنة محددة.',
    },
    solution: '1974',
    digits: 4,
    hints: [
      {
        en: 'Listen to Cassette #02 or inspect the Vault Reference on Dr. Samer’s medical transfer slip.',
        ar: 'استمع إلى الكاسيت ٠٢ أو افحص مرجع القبو في أمر النقل الطبي للدكتور سامر.',
      },
      {
        en: 'The quarry chemical leak happened in 1974.',
        ar: 'وقع تسرب المحاجر الكيميائي عام ١٩٧٤.',
      },
    ],
    rewardEvidenceId: 'ev_file_r17',
  },
};

export const BOARD_CONNECTIONS: BoardConnection[] = [
  {
    id: 'conn_clock_photo',
    evidenceA: 'ev_station_ledger',
    evidenceB: 'ev_station_photo',
    isContradiction: true,
    title: { en: 'The Two-Hour Alibi Contradiction', ar: 'تناقض الساعتين في مغادرة آدم' },
    explanation: {
      en: 'The Dispatch Log claims Adam left on the 00:15 train, yet the platform photograph clearly shows him standing beneath the 02:17 clock.',
      ar: 'يدّعي سجل المحطة أن آدم غادر الساعة ٠٠:١٥، لكن صورة الرصيف تثبت وجوده تحت الساعة المتوقفة عند ٠٢:١٧.',
    },
    unlocksTheory: {
      en: 'Adam Ryan never boarded the 00:15 midnight train; the station ledger was forged.',
      ar: 'لم يصعد آدم ريان قطار ٠٠:١٥ إطلاقاً؛ لقد تم تزوير سجل المحطة.',
    },
  },
  {
    id: 'conn_photo_samer',
    evidenceA: 'ev_station_photo',
    evidenceB: 'ev_samer_receipt',
    isContradiction: false,
    title: { en: "Dr. Samer's 02:30 Transfer", ar: 'نقل الدكتور سامر الطبي عند ٠٢:٣٠' },
    explanation: {
      en: 'The figure carrying a "DR. S." medical valise in the 02:17 photo matches Dr. Samer’s emergency sedation order issued 13 minutes later at 02:30.',
      ar: 'الشخص الذي يحمل حقيبة طبية عليها «د. س» في صورة ٠٢:١٧ يطابق أمر التخدير والنقل الموقع من الدكتور سامر عند ٠٢:٣٠.',
    },
    unlocksTheory: {
      en: 'Dr. Samer personally sedated Adam at the station and removed him by private medical transport.',
      ar: 'الدكتور سامر خدّر آدم شخصياً في المحطة ونقله بسيارة إسعاف خاصة.',
    },
  },
  {
    id: 'conn_layla_contradiction',
    evidenceA: 'ev_layla_ledger',
    evidenceB: 'ev_witness_layla',
    isContradiction: true,
    title: { en: "Layla's False Alibi Exposed", ar: 'انكشاف كذب ليلى منصور' },
    explanation: {
      en: 'Layla swore she left at 18:00 and held no basement keys, yet the manual hatch log records Keyholder #01 (L.M.) entering Sub-Vault R-17 at 01:45 AM.',
      ar: 'أقسمت ليلى أنها غادرت الساعة ١٨:٠٠ ولا تملك مفاتيح القبو، لكن السجل اليدوي يثبت دخولها القبو R-17 الساعة ٠١:٤٥ فجراً.',
    },
    unlocksTheory: {
      en: 'Layla Mansour returned at night to intercept Adam and hide File R-17.',
      ar: 'عادت ليلى منصور ليلاً لاعتراض آدم وإخفاء ملف R-17.',
    },
  },
  {
    id: 'conn_youssef_ledger',
    evidenceA: 'ev_station_ledger',
    evidenceB: 'ev_youssef_memo',
    isContradiction: true,
    title: { en: 'Coerced Dispatch Entry', ar: 'إكراه الحارس على تزوير السجل' },
    explanation: {
      en: 'Youssef’s unsent memo admits he was pressured to write the 00:15 departure entry in darker ink to cover up the black van abduction.',
      ar: 'تعترف مذكرة يوسف بأن ليلى أرغمته على إضافة قيد المغادرة ٠٠:١٥ للتغطية على اختطاف آدم.',
    },
  },
  {
    id: 'conn_r17_master',
    evidenceA: 'ev_file_r17',
    evidenceB: 'ev_cassette_03',
    isContradiction: false,
    title: { en: 'Motive & Master Recording Confirmed', ar: 'تأكيد الدافع والتسجيل الكامل' },
    explanation: {
      en: 'File R-17 proves Layla and Dr. Samer concealed toxic lead contamination since 1974—and the Master Reel captures them silencing Adam to protect the cover-up.',
      ar: 'يثبت ملف R-17 تستر ليلى ود. سامر على تلوث الرصاص منذ ١٩٧٤، ويوثق الشريط الرئيسي إسكانهما لآدم لحماية التستر.',
    },
    unlocksTheory: {
      en: 'Complete Case Solved: Layla orchestrated the cover-up with Dr. Samer’s forced sedation.',
      ar: 'اكتمل حل القضية: دبرت ليلى التستر بمساعدة د. سامر عبر التخدير القسري.',
    },
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'tl_1',
    timeLabel: '00:15',
    correctOrder: 1,
    title: { en: 'Train #04 Departs Without Adam', ar: 'مغادرة القطار ٠٤ دون آدم' },
    summary: {
      en: 'Midnight train departs Mirad empty of Adam Ryan; ticket stub #0015 remains unpunched.',
      ar: 'يغادر قطار منتصف الليل دون آدم، وتبقى التذكرة #0015 غير مثقوبة.',
    },
    requiredEvidenceId: 'ev_station_ledger',
  },
  {
    id: 'tl_2',
    timeLabel: '01:45',
    correctOrder: 2,
    title: { en: 'Layla Enters Sub-Vault R-17', ar: 'دخول ليلى للقبو R-17' },
    summary: {
      en: 'Layla Mansour overrides the basement hatch using Keyholder #01 to retrieve original records.',
      ar: 'تفتح ليلى منصور بوابة القبو السفلية بالبطاقة ٠١ للتحقق من الملفات الأصلية.',
    },
    requiredEvidenceId: 'ev_layla_ledger',
  },
  {
    id: 'tl_3',
    timeLabel: '02:14',
    correctOrder: 3,
    title: { en: 'Confrontation Recorded on Master Reel', ar: 'تسجيل المواجهة على الشريط الرئيسي' },
    summary: {
      en: 'Layla and Dr. Samer corner Adam at the station with his copied R-17 dossier.',
      ar: 'تحاصر ليلى والدكتور سامر آدم في المحطة وبحوزته نسخ ملف R-17.',
    },
    requiredEvidenceId: 'ev_cassette_01',
  },
  {
    id: 'tl_4',
    timeLabel: '02:17',
    correctOrder: 4,
    title: { en: 'Power Surge Freezes Platform Clock', ar: 'انقطاع الكهرباء وتوقف الساعة عند ٠٢:١٧' },
    summary: {
      en: 'Struggle trips the station breaker; platform photo captures Adam and Dr. Samer beneath 02:17.',
      ar: 'ينقطع التيار أثناء العراك وتتوقف الساعة عند ٠٢:١٧ كما يظهر في الصورة.',
    },
    requiredEvidenceId: 'ev_station_photo',
  },
  {
    id: 'tl_5',
    timeLabel: '02:30',
    correctOrder: 5,
    title: { en: 'Falsified Medical Transfer Signed', ar: 'توقيع أمر النقل الطبي المزوّر' },
    summary: {
      en: 'Dr. Samer signs transfer #74-B and removes sedated Adam toward North Ridge Sanatorium.',
      ar: 'يوقع د. سامر أمر النقل ويبعد آدم مخدراً نحو مصحة التل الشمالي.',
    },
    requiredEvidenceId: 'ev_samer_receipt',
  },
];

export const DIALOGUE_ENCOUNTERS: Record<string, DialogueEncounter> = {
  dlg_youssef: {
    id: 'dlg_youssef',
    characterId: 'youssef_haddad',
    scene: SceneId.ARCHIVE,
    greeting: {
      en: 'Guard Intercom Line — Youssef Haddad answers with a trembling voice: "The audit is closing Mirad for good. Why dig up 1994 now, Detective?"',
      ar: 'خط هاتف الحراسة — يجيب يوسف حداد بصوت متوتر: «لجنة التدقيق تغلق ميراد للأبد. لماذا تنبش أحداث ١٩٩٤ الآن أيها المحقق؟»',
    },
    choices: [
      {
        id: 'y_ask_train',
        label: { en: 'Ask about the 00:15 midnight train', ar: 'اسأله عن قطار منتصف الليل ٠٠:١٥' },
        response: {
          en: '"I wrote what I was told to write. On paper, Adam Ryan bought a ticket and stepped onto Train #04. That is all I can say on an open line."',
          ar: '«كتبتُ ما طُلب مني كتابته. على الورق، اشترى آدم تذكرة وصعد القطار ٠٤. هذا كل ما أستطيع قوله على خط مفتوح.»',
        },
      },
      {
        id: 'y_confront_photo',
        label: { en: 'Confront him with the 02:17 Platform Photo', ar: 'واجهه بصورة الرصيف عند الساعة ٠٢:١٧' },
        requiresEvidenceId: 'ev_station_photo',
        grantsEvidenceId: 'ev_witness_youssef',
        response: {
          en: '"...You found the dropped print?! Listen carefully—Layla and Dr. Samer cornered Adam behind the waiting room at 02:14. Samer injected him, and Layla threatened my pension if I refused to alter the 00:15 log!"',
          ar: '«...وجدتَ الصورة الساقطة؟! اسمعني جيداً — حاصرت ليلى والدكتور سامر آدم خلف غرفة الانتظار الساعة ٠٢:١٤. حقنه سامر، وهددتني ليلى بقطع معاشي إن رفضت تعديل سجل ٠٠:١٥!»',
        },
      },
    ],
  },
  dlg_layla: {
    id: 'dlg_layla',
    characterId: 'layla_mansour',
    scene: SceneId.ARCHIVE,
    greeting: {
      en: 'Archive Intercom — Layla Mansour speaks crisply: "Inspector, all personnel files are balanced. Finish your sign-off before the morning transport."',
      ar: 'الهاتف الداخلي للأرشيف — تتحدث ليلى منصور بحزم: «أيها المفتش، جميع ملفات الموظفين مكتملة. أنهِ توقيع الإغلاق قبل قافلة الصباح.»',
    },
    choices: [
      {
        id: 'l_ask_adam',
        label: { en: 'Ask why Adam’s office looks ransacked', ar: 'اسألها عن سبب فوضى مكتب آدم' },
        grantsEvidenceId: 'ev_witness_layla',
        response: {
          en: '"He was erratic in his final week—packing boxes, muttering about old files. I left at 18:00 on Nov 14 and never held basement keys. I have filed my formal statement on my desk."',
          ar: '«كان مضطرباً في أسبوعه الأخير يجمع الصناديق ويهذي حول ملفات قديمة. غادرت الساعة ١٨:٠٠ يوم ١٤ نوفمبر ولم أمتلك مفاتيح القبو يوماً. إفادتي الرسمية على مكتبي.»',
        },
      },
      {
        id: 'l_confront_hatch',
        label: { en: 'Mention the 01:45 Basement Hatch override', ar: 'اذكر سجل دخولها القبو الساعة ٠١:٤٥ فجراً' },
        requiresEvidenceId: 'ev_layla_ledger',
        response: {
          en: '"...A clerical misprint. Or someone forged my keycode. Be careful which doors you open in that basement, Inspector—Mirad does not thank people who ruin its reputation."',
          ar: '«...خطأ مطبعي في السجل، أو أن أحدهم انتحل رمزي. انتبه للأبواب التي تفتحها في ذلك القبو، فبلدة ميراد لا تشكر من يشوّه سمعتها.»',
        },
      },
    ],
  },
};

export function getLocalized(text: LocalizedText, lang: 'en' | 'ar'): string {
  return text[lang];
}
