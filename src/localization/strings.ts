import { Language } from '../types/game';

const DICT = {
  gameTitle: {
    en: 'THE LAST RECORDING',
    ar: 'آخر تسجيل',
  },
  gameSubtitle: {
    en: 'Mirad Municipal Archive Case · 1998',
    ar: 'قضية أرشيف بلدية ميراد · ١٩٩٨',
  },
  newGame: { en: 'New Investigation', ar: 'تحقيق جديد' },
  continueGame: { en: 'Continue', ar: 'متابعة التحقيق' },
  loadGame: { en: 'Load Case', ar: 'تحميل ملف' },
  settings: { en: 'Settings', ar: 'الإعدادات' },
  languageLabel: { en: 'Language / اللغة', ar: 'اللغة / Language' },
  credits: { en: 'Credits & Specs', ar: 'معلومات المشروع' },
  saveGame: { en: 'Save Case', ar: 'حفظ التقدم' },
  resume: { en: 'Resume', ar: 'استئناف' },
  mainMenu: { en: 'Main Menu', ar: 'القائمة الرئيسية' },
  close: { en: 'Close', ar: 'إغلاق' },
  back: { en: 'Back', ar: 'رجوع' },
  inspect: { en: 'Inspect', ar: 'فحص' },
  interact: { en: 'Interact', ar: 'تفاعل' },
  sprint: { en: 'Sprint', ar: 'ركض' },
  flashlight: { en: 'Flashlight', ar: 'المصباح' },
  journal: { en: 'Journal', ar: 'دفتر التحقيق' },
  board: { en: 'Board', ar: 'لوحة التحقيق' },
  menu: { en: 'Menu', ar: 'القائمة' },
  mute: { en: 'Mute', ar: 'كتم الصوت' },
  unmute: { en: 'Audio On', ar: 'تفعيل الصوت' },
  chapter1Name: { en: 'Chapter 1 · The Arrival', ar: 'الفصل الأول · الوصول' },
  chapter2Name: { en: 'Chapter 2 · The Testimonies', ar: 'الفصل الثاني · الشهادات' },
  chapter3Name: { en: 'Chapter 3 · File R-17', ar: 'الفصل الثالث · ملف R-17' },
  sceneStation: { en: 'Old Railway Station', ar: 'محطة القطار القديمة' },
  sceneArchive: { en: 'Municipal Archive', ar: 'الأرشيف البلدي' },
  sceneBasement: { en: 'Restricted Basement', ar: 'القبو المحظور' },
  travelToArchive: { en: 'Enter Municipal Archive', ar: 'دخول الأرشيف البلدي' },
  travelToStation: { en: 'Return to Railway Station', ar: 'العودة لمحطة القطار' },
  travelToBasement: { en: 'Descend to Archive Basement', ar: 'النزول إلى القبو المحظور' },
  lockedDoor: { en: 'Locked — Requires Key or Code', ar: 'مغلق — يتطلب مفتاحاً أو رمزاً' },
  evidenceCollectedToast: { en: 'Evidence Logged', ar: 'تم تسجيل دليل جديد' },
  puzzleSolvedToast: { en: 'Mechanism Unlocked', ar: 'تم حل اللغز وفتح القفل' },
  connectionFoundToast: { en: 'Deduction Established', ar: 'تم إثبات استنتاج منطقي' },
  contradictionFoundToast: { en: 'Contradiction Exposed', ar: 'تم كشف تناقض في السجلات' },
  savedToast: { en: 'Case Progress Saved', ar: 'تم حفظ التقدم محلياً' },
  controlsHintDesktop: {
    en: 'Click scene to look · WASD Move · Shift Sprint · E Inspect · F Flashlight · B Board · J Journal',
    ar: 'انقر للنظر · WASD للحركة · Shift للركض · E للفحص · F للمصباح · B للوحة · J للدفتر',
  },
  controlsHintMobile: {
    en: 'Left pad Move · Right screen Look · Center crosshair + Inspect',
    ar: 'عصا اليسار للحركة · اسحب اليمين للنظر · وجّه المؤشر ثم اضغط فحص',
  },
  // Journal Tabs
  tabEvidence: { en: 'Evidence', ar: 'الأدلة' },
  tabCharacters: { en: 'Characters', ar: 'الشخصيات' },
  tabTimeline: { en: 'Timeline', ar: 'الخط الزمني' },
  tabObjectives: { en: 'Objectives', ar: 'الأهداف' },
  tabTheories: { en: 'Deductions', ar: 'الاستنتاجات' },
  // Board
  boardInstructions: {
    en: 'Select two pieces of evidence to link them and uncover logical connections or contradictions.',
    ar: 'اختر دليلين لربطهما واكتشاف العلاقات المنطقية أو التناقضات المخفية.',
  },
  boardClearSelection: { en: 'Clear Selection', ar: 'إلغاء التحديد' },
  boardSelectedCount: { en: 'Selected', ar: 'المحدد' },
  boardNoMatch: {
    en: 'No direct logical link between these two items yet.',
    ar: 'لا يوجد رابط منطقي مباشر بين هذين الدليلين حتى الآن.',
  },
  boardAlreadyLinked: {
    en: 'This deduction is already pinned to the board.',
    ar: 'هذا الاستنتاج مثبت بالفعل على اللوحة.',
  },
  boardContradictionLabel: { en: 'CONTRADICTION', ar: 'تناقض' },
  boardDeductionLabel: { en: 'DEDUCTION', ar: 'استنتاج' },
  // Cassette Player
  play: { en: 'Play', ar: 'تشغيل' },
  pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
  replay: { en: 'Restart', ar: 'إعادة' },
  analyzeSplice: { en: 'Isolate Tape Splice', ar: 'عزل وصلة الشريط' },
  transcript: { en: 'Audio Transcript', ar: 'النص المفرغ للتسجيل' },
  anomalyDetected: { en: 'Magnetic splice detected — hidden tone decoded', ar: 'تم رصد قطع مغناطيسي — فك تشفير النغمة المخفية' },
  // Puzzle
  enterCode: { en: 'Enter Combination', ar: 'أدخل الرمز السري' },
  unlock: { en: 'Unlock', ar: 'فتح' },
  hint: { en: 'Request Hint', ar: 'طلب تلميح' },
  wrongCode: { en: 'Incorrect code. Review the collected documents.', ar: 'الرمز غير صحيح. راجع الوثائق التي جمعتها.' },
  // Timeline
  timelineInstructions: {
    en: 'Arrange the discovered events in true chronological order from earliest to latest, then verify.',
    ar: 'رتّب الأحداث المكتشفة حسب تسلسلها الزمني الحقيقي من الأقدم إلى الأحدث، ثم تحقّق.',
  },
  verifyTimeline: { en: 'Verify Timeline', ar: 'التحقق من التسلسل الزمني' },
  timelineCorrect: {
    en: 'Timeline reconstructed! The official departure log was falsified by two hours.',
    ar: 'تمت إعادة بناء الخط الزمني بنجاح! سجل المغادرة الرسمي مزوّر بفارق ساعتين.',
  },
  timelineIncomplete: {
    en: 'Collect more evidence before locking the full timeline.',
    ar: 'اجمع مزيداً من الأدلة أولاً لإكمال ترتيب الخط الزمني.',
  },
  timelineWrong: {
    en: 'Sequence mismatch. Cross-check the station clock, guard log, and medical timestamps.',
    ar: 'الترتيب غير دقيق. راجع ساعة المحطة وسجل الحارس والطوابع الطبية.',
  },
  moveEarlier: { en: 'Earlier', ar: 'أقدم' },
  moveLater: { en: 'Later', ar: 'أحدث' },
  // Settings
  lookSensitivity: { en: 'Camera Sensitivity', ar: 'حساسية الكاميرا' },
  graphicsQuality: { en: 'Graphics Quality', ar: 'جودة الرسوميات' },
  qualityLow: { en: 'Low (Battery)', ar: 'منخفضة (توفير البطارية)' },
  qualityMedium: { en: 'Medium (30 FPS)', ar: 'متوسطة (٣٠ إطار)' },
  qualityHigh: { en: 'High (Cinematic)', ar: 'عالية (سينمائية)' },
  masterVolume: { en: 'Master Audio Volume', ar: 'مستوى الصوت العام' },
  invertY: { en: 'Invert Look Y-Axis', ar: 'عكس محور النظر العمودي' },
  // Save Slots
  slotAuto: { en: 'Autosave', ar: 'حفظ تلقائي' },
  slot1: { en: 'Case Slot 1', ar: 'ملف الحفظ ١' },
  slot2: { en: 'Case Slot 2', ar: 'ملف الحفظ ٢' },
  slot3: { en: 'Case Slot 3', ar: 'ملف الحفظ ٣' },
  emptySlot: { en: 'Empty Slot', ar: 'خانة فارغة' },
  saveHere: { en: 'Save Here', ar: 'حفظ هنا' },
  loadHere: { en: 'Load', ar: 'تحميل' },
  // Final Decision
  finalCaseTitle: { en: 'Final Case Reconstruction · File R-17', ar: 'إعادة البناء النهائية · ملف R-17' },
  finalCaseSubtitle: {
    en: 'Present your official findings before sealing the Mirad Municipal Archive.',
    ar: 'قدّم استنتاجك الرسمي قبل إغلاق أرشيف بلدية ميراد بشكل نهائي.',
  },
  questionCulprit: { en: 'Who manipulated the Mirad Archive?', ar: 'من المسؤول عن التلاعب بسجلات أرشيف ميراد؟' },
  questionFate: { en: 'What happened to Adam Ryan on Nov 14?', ar: 'ماذا حدث لآدم ريان ليلة ١٤ نوفمبر؟' },
  questionProof: { en: 'Which decisive evidence proves the cover-up?', ar: 'ما الدليل القاطع الذي يثبت التستر؟' },
  submitConclusion: { en: 'File Official Report', ar: 'اعتماد التقرير الرسمي' },
  // Categories
  cat_document: { en: 'Document', ar: 'وثيقة' },
  cat_photograph: { en: 'Photograph', ar: 'صورة فوتوغرافية' },
  cat_audio: { en: 'Audio Tape', ar: 'تسجيل صوتي' },
  cat_object: { en: 'Physical Object', ar: 'دليل مادي' },
  cat_testimony: { en: 'Witness Statement', ar: 'شهادة' },
  cat_historical: { en: 'Historical Record', ar: 'سجل تاريخي' },
  // Credits & Environment Transparency
  creditsTitle: { en: 'About The Last Recording', ar: 'حول لعبة آخر تسجيل' },
  creditsBody: {
    en: 'Built as a real-time 3D WebGL detective mystery engine designed for both mobile touchscreens and desktop play, featuring procedural PBR textures, dynamic Web Audio synthesis, offline localStorage persistence, and full Arabic RTL / English LTR localization.',
    ar: 'تم بناء اللعبة بمحرك ثلاثي الأبعاد فوري عبر WebGL مصمم للهواتف اللمسية والحاسوب، مع خامات إجرائية وإضاءة واقعية وصوتيات تفاعلية وحفظ محلي دون إنترنت ودعم كامل للعربية والإنجليزية.',
  },
  // Endings
  playAgain: { en: 'Start New Investigation', ar: 'بدء تحقيق جديد' },
  endingSummaryLabel: { en: 'Investigation Rating', ar: 'تقييم التحقيق' },
} as const;

export type StringKey = keyof typeof DICT;

export function t(lang: Language, key: StringKey): string {
  return DICT[key][lang];
}
