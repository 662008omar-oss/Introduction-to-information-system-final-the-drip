import {
  DoctorCompletion,
  DoctorDefinition,
  DoctorMcq,
  DoctorTrueFalse,
} from '../types';

export const DOCTOR_DEFINITIONS: DoctorDefinition[] = [
  {
    id: 'doc-def-1',
    number: 1,
    term: { en: 'Information system', ar: 'نظام المعلومات' },
    definition: {
      en: 'A set of interrelated components that collect (input), process, store, and distribute (output) data and information, with feedback, to support decision making and control in an organization.',
      ar: 'مجموعة من المكونات المترابطة التي تقوم بجمع البيانات (المدخلات) ومعالجتها وتخزينها وتوزيع المعلومات (المخرجات)، مع وجود تغذية راجعة، لدعم اتخاذ القرار والرقابة داخل المؤسسة.',
    },
    hint: {
      en: 'Think of the core cycle: input → process → store → output + feedback for decisions.',
      ar: 'تذكر الدورة الأساسية: مدخلات ← معالجة ← تخزين ← مخرجات + تغذية راجعة لدعم القرار.',
    },
    keywords: ['interrelated', 'collect', 'process', 'store', 'distribute', 'decision', 'feedback'],
    keywordsAr: ['مكونات مترابطة', 'جمع', 'معالجة', 'تخزين', 'توزيع', 'قرار'],
    example: {
      en: 'A university student registration system or a bank ATM network.',
      ar: 'نظام تسجيل الطلاب في الجامعة أو شبكة الصراف الآلي في البنك.',
    },
  },
  {
    id: 'doc-def-2',
    number: 2,
    term: { en: 'Data', ar: 'البيانات' },
    definition: {
      en: 'Raw, unprocessed facts and figures (such as numbers, symbols, or text) that have no clear meaning by themselves until they are organized and processed into information.',
      ar: 'حقائق وأرقام خام غير معالجة (مثل الأرقام أو الرموز أو النصوص) لا تحمل معنى واضحاً بمفردها حتى يتم تنظيمها ومعالجتها لتحويلها إلى معلومات.',
    },
    hint: {
      en: 'Focus on the words "raw", "unprocessed", "facts", and "no meaning by themselves".',
      ar: 'ركز على كلمات: خام، غير معالجة، حقائق، لا معنى لها بمفردها.',
    },
    keywords: ['raw', 'facts', 'figures', 'unprocessed', 'meaning'],
    keywordsAr: ['خام', 'حقائق', 'أرقام', 'غير معالجة', 'معنى'],
    example: {
      en: 'Unprocessed exam scores like 85, 90, 70 or a single name like "Ahmed".',
      ar: 'درجات خام مثل 70، 90، 85 أو اسم مفرد مثل "أحمد".',
    },
  },
  {
    id: 'doc-def-3',
    number: 3,
    term: { en: 'DBMS', ar: 'نظام إدارة قواعد البيانات (DBMS)' },
    definition: {
      en: 'Database Management System: software that creates, stores, retrieves, updates, and controls access to databases while reducing redundancy and ensuring data security, integrity, and backup.',
      ar: 'برمجيات متخصصة تقوم بإنشاء قواعد البيانات وتخزينها واسترجاعها وتحديثها والتحكم في صلاحيات الوصول إليها، مع تقليل التكرار وضمان الأمان وسلامة البيانات والنسخ الاحتياطي.',
    },
    hint: {
      en: 'Expand the acronym and name key actions: create, store, retrieve, update, security.',
      ar: 'اذكر الاسم الكامل مع الوظائف الرئيسية: إنشاء، تخزين، استرجاع، تحديث، وأمان.',
    },
    keywords: ['software', 'database', 'create', 'store', 'retrieve', 'update', 'access', 'security'],
    keywordsAr: ['برنامج', 'قواعد البيانات', 'إنشاء', 'تخزين', 'استرجاع', 'تحديث', 'وصول'],
    example: {
      en: 'MySQL, Oracle, Microsoft SQL Server, and Microsoft Access.',
      ar: 'MySQL و Oracle و SQL Server و Microsoft Access.',
    },
  },
  {
    id: 'doc-def-4',
    number: 4,
    term: { en: 'Computer network', ar: 'شبكة الحاسب' },
    definition: {
      en: 'A group of connected computers and devices that exchange data and share resources (such as files, printers, and Internet connections) over wired or wireless communication media.',
      ar: 'مجموعة من أجهزة الحاسب والأجهزة الأخرى المتصلة ببعضها البعض لتبادل البيانات ومشاركة الموارد (مثل الملفات والطابعات والإنترنت) عبر وسائط اتصال سلكية أو لاسلكية.',
    },
    hint: {
      en: 'Mention connected devices + exchange data + share resources.',
      ar: 'اذكر أجهزة متصلة + تبادل بيانات + مشاركة موارد.',
    },
    keywords: ['connected', 'computers', 'devices', 'exchange', 'data', 'share', 'resources'],
    keywordsAr: ['متصلة', 'أجهزة', 'تبادل', 'البيانات', 'مشاركة', 'الموارد'],
    example: {
      en: 'A university computer lab LAN or the global Internet (WAN).',
      ar: 'شبكة محلية (LAN) في معمل جامعة أو شبكة الإنترنت العالمية (WAN).',
    },
  },
  {
    id: 'doc-def-5',
    number: 5,
    term: { en: 'Cloud computing', ar: 'الحوسبة السحابية' },
    definition: {
      en: 'The delivery of computing services—such as remote servers, storage, databases, and applications—over the Internet on demand, allowing users to access data from anywhere.',
      ar: 'تقديم خدمات الحوسبة — مثل الخوادم البعيدة والتخزين وقواعد البيانات والتطبيقات — عبر الإنترنت عند الطلب، مما يتيح للمستخدمين الوصول إلى البيانات من أي مكان.',
    },
    hint: {
      en: 'Key terms: remote servers, Internet, store/process data, access from anywhere.',
      ar: 'كلمات مفتاحية: خوادم بعيدة، الإنترنت، تخزين ومعالجة، الوصول من أي مكان.',
    },
    keywords: ['remote', 'servers', 'internet', 'storage', 'applications', 'anywhere', 'on demand'],
    keywordsAr: ['خوادم', 'بعيدة', 'الإنترنت', 'تخزين', 'أي مكان'],
    example: {
      en: 'Google Drive, Microsoft OneDrive, AWS, and web-based email platforms.',
      ar: 'Google Drive و OneDrive و AWS وخدمات البريد الإلكتروني السحابية.',
    },
  },
];

export const DOCTOR_MCQ: DoctorMcq[] = [
  {
    id: 'doc-mcq-1',
    number: 1,
    question: {
      en: 'Data that has been processed and is meaningful to the user is:',
      ar: 'البيانات التي تمت معالجتها وأصبحت ذات معنى للمستخدم هي:',
    },
    options: [
      { key: 'a', en: 'Data', ar: 'بيانات' },
      { key: 'b', en: 'Information', ar: 'معلومات' },
      { key: 'c', en: 'A database', ar: 'قاعدة بيانات' },
      { key: 'd', en: 'A network', ar: 'شبكة' },
    ],
    correctKey: 'b',
    rationale: {
      en: 'Processing transforms raw, meaningless data into structured, meaningful information that supports decisions.',
      ar: 'المعالجة تحوّل البيانات الخام عديمة المعنى إلى معلومات منظمة ذات معنى تدعم اتخاذ القرار.',
    },
    hint: {
      en: 'Raw input becomes this once calculated or summarized.',
      ar: 'تتحول المدخلات الخام إليها بعد الحساب أو التلخيص.',
    },
  },
  {
    id: 'doc-mcq-2',
    number: 2,
    question: {
      en: 'RAM is:',
      ar: 'الذاكرة RAM هي:',
    },
    options: [
      { key: 'a', en: 'Permanent, read-only memory', ar: 'ذاكرة دائمة للقراءة فقط' },
      { key: 'b', en: 'Volatile, temporary working memory', ar: 'ذاكرة مؤقتة متطايرة للعمل' },
      { key: 'c', en: 'An output device', ar: 'وحدة إخراج' },
      { key: 'd', en: 'A network card', ar: 'كارت شبكة' },
    ],
    correctKey: 'b',
    rationale: {
      en: 'RAM (Random Access Memory) holds active programs and data temporarily and loses its contents when power is turned off.',
      ar: 'ذاكرة الوصول العشوائي (RAM) تحتفظ بالبرامج والبيانات قيد التشغيل مؤقتاً وتفقد محتواها عند انقطاع الكهرباء.',
    },
    hint: {
      en: 'Contrast it with ROM, which is permanent and read-only.',
      ar: 'قارنها بالذاكرة ROM التي تكون دائمة وللقراءة فقط.',
    },
  },
  {
    id: 'doc-mcq-3',
    number: 3,
    question: {
      en: 'Which is an example of application software?',
      ar: 'أي مما يلي مثال على برمجيات التطبيقات؟',
    },
    options: [
      { key: 'a', en: 'Windows', ar: 'ويندوز' },
      { key: 'b', en: 'Linux', ar: 'لينكس' },
      { key: 'c', en: 'Excel', ar: 'إكسل' },
      { key: 'd', en: 'Android', ar: 'أندرويد' },
    ],
    correctKey: 'c',
    rationale: {
      en: 'Microsoft Excel performs a specific user task (spreadsheets). Windows, Linux, and Android are operating systems (system software).',
      ar: 'إكسل يؤدي مهمة محددة للمستخدم (الجداول الحسابية)، بينما ويندوز ولينكس وأندرويد أنظمة تشغيل (برمجيات نظام).',
    },
    hint: {
      en: 'Three choices are operating systems; pick the productivity tool.',
      ar: 'ثلاثة خيارات أنظمة تشغيل؛ اختر برنامج الإنتاجية.',
    },
  },
  {
    id: 'doc-mcq-4',
    number: 4,
    question: {
      en: 'A network that covers a small area such as a lab or building is a:',
      ar: 'الشبكة التي تغطي مساحة صغيرة كمعمل أو مبنى هي:',
    },
    options: [
      { key: 'a', en: 'WAN', ar: 'WAN (شبكة واسعة)' },
      { key: 'b', en: 'LAN', ar: 'LAN (شبكة محلية)' },
      { key: 'c', en: 'Internet', ar: 'الإنترنت' },
      { key: 'd', en: 'Satellite', ar: 'قمر صناعي' },
    ],
    correctKey: 'b',
    rationale: {
      en: 'LAN stands for Local Area Network—high speed, privately owned, covering a limited geographic space such as a single room, lab, or building.',
      ar: 'LAN تعني الشبكة المحلية (Local Area Network) وتغطي نطاقاً جغرافياً محدوداً مثل غرفة أو معمل أو مبنى.',
    },
    hint: {
      en: '"Local" is the first word in the acronym.',
      ar: 'الحرف الأول يعني "محلية" (Local).',
    },
  },
];

export const DOCTOR_COMPLETIONS: DoctorCompletion[] = [
  {
    id: 'doc-comp-1',
    number: 1,
    before: { en: 'The brain of the computer is the', ar: 'عقل الحاسب هو' },
    after: { en: '.', ar: '.' },
    canonicalAnswer: { en: 'CPU (Central Processing Unit)', ar: 'CPU (وحدة المعالجة المركزية)' },
    aliases: [
      'cpu',
      'central processing unit',
      'processor',
      'وحدة المعالجة المركزية',
      'المعالج',
      'سي بي يو',
    ],
    hint: {
      en: 'A 3-letter hardware acronym containing the Control Unit and ALU.',
      ar: 'اختصار من 3 أحرف يضم وحدة التحكم ووحدة الحساب والمنطق.',
    },
    explanation: {
      en: 'The CPU executes instructions, coordinates hardware operations, and performs arithmetic/logic processing.',
      ar: 'تنفذ وحدة المعالجة المركزية التعليمات وتنسق العمليات الحسابية والمنطقية داخل الحاسب.',
    },
  },
  {
    id: 'doc-comp-2',
    number: 2,
    before: { en: 'A single row in a database table is called a', ar: 'يُسمى الصف الواحد في جدول قاعدة البيانات' },
    after: { en: '.', ar: '.' },
    canonicalAnswer: { en: 'Record', ar: 'سجل (Record)' },
    aliases: ['record', 'tuple', 'a record', 'سجل', 'السجل', 'ريكورد'],
    hint: {
      en: 'A column is a Field; a single row holding all data about one entity is a ...',
      ar: 'العمود يسمى حقلاً (Field)؛ أما الصف الواحد فيسمى ...',
    },
    explanation: {
      en: 'Each record (row) contains all attribute values for a single entity, such as one customer or one student.',
      ar: 'يضم السجل (الصف) جميع بيانات كيان واحد مثل عميل واحد أو طالب واحد.',
    },
  },
  {
    id: 'doc-comp-3',
    number: 3,
    before: {
      en: 'The device that connects different networks and routes data between them is the',
      ar: 'الجهاز الذي يربط بين الشبكات المختلفة ويوجه البيانات بينها هو',
    },
    after: { en: '.', ar: '.' },
    canonicalAnswer: { en: 'Router', ar: 'الراوتر / الموجه (Router)' },
    aliases: ['router', 'a router', 'راوتر', 'الراوتر', 'موجه', 'الموجه'],
    hint: {
      en: 'A switch connects devices inside one LAN; this device connects separate networks.',
      ar: 'السويتش يربط الأجهزة داخل نفس الشبكة المحلية؛ أما هذا الجهاز فيربط شبكات مختلفة.',
    },
    explanation: {
      en: 'A router inspects IP addresses and forwards data packets across different networks (such as LAN to WAN/Internet).',
      ar: 'يقوم الموجه (الراوتر) بفحص عناوين IP وتوجيه حزم البيانات بين الشبكات المختلفة.',
    },
  },
];

export const DOCTOR_TRUE_FALSE: DoctorTrueFalse[] = [
  {
    id: 'doc-tf-1',
    number: 1,
    statement: {
      en: 'Software is the physical equipment of the computer.',
      ar: 'البرمجيات هي المعدات المادية للحاسب.',
    },
    isTrue: false,
    wrongSegment: { en: 'Software', ar: 'البرمجيات' },
    rightSegment: {
      en: 'Hardware (Software is the set of programs and instructions)',
      ar: 'الأجهزة (Hardware)، أما البرمجيات فهي البرامج والتعليمات',
    },
    correctedStatement: {
      en: 'Hardware is the physical equipment of the computer; software is the set of programs and instructions that tell hardware what to do.',
      ar: 'الأجهزة (Hardware) هي المعدات المادية للحاسب، أما البرمجيات (Software) فهي البرامج والتعليمات.',
    },
    requiredKeywords: ['hardware', 'program', 'instruction', 'physical', 'الأجهزة', 'البرامج', 'مادية'],
    hint: {
      en: 'Which component can you actually touch—software or hardware?',
      ar: 'أي مكون يمكنك لمسه فعلياً: البرمجيات أم الأجهزة؟',
    },
    explanation: {
      en: 'Software consists of intangible code, operating systems, and applications. Physical equipment is Hardware.',
      ar: 'البرمجيات غير ملموسة (برامج ونظم تشغيل وتطبيقات)، بينما المعدات الملموسة تسمى الأجهزة.',
    },
  },
  {
    id: 'doc-tf-2',
    number: 2,
    statement: {
      en: 'Data in RAM is kept when the computer is switched off.',
      ar: 'البيانات في RAM تبقى محفوظة عند إغلاق الحاسب.',
    },
    isTrue: false,
    wrongSegment: { en: 'is kept', ar: 'تبقى محفوظة' },
    rightSegment: {
      en: 'is lost (RAM is volatile; secondary storage like HDD/SSD keeps data)',
      ar: 'تُفقد (RAM متطايرة؛ بينما التخزين الثانوي مثل SSD/HDD يحتفظ بها)',
    },
    correctedStatement: {
      en: 'RAM is volatile, so data in RAM is lost when the computer is switched off. Permanent storage such as an SSD or hard disk keeps data.',
      ar: 'الذاكرة RAM متطايرة وتفقد بياناتها عند انقطاع الكهرباء، أما وسائط التخزين الثانوي مثل القرص الصلب وSSD فتحتفظ بالبيانات.',
    },
    requiredKeywords: ['lost', 'volatile', 'erased', 'cleared', 'ssd', 'hdd', 'storage', 'تفقد', 'تُفقد', 'متطايرة', 'تخزين'],
    hint: {
      en: 'Remember RAM is temporary working memory—what happens on power loss?',
      ar: 'تذكر أن RAM ذاكرة عمل مؤقتة — ماذا يحدث عند إغلاق الكهرباء؟',
    },
    explanation: {
      en: 'Because RAM requires constant electrical power to retain bits, shutting down clears all unsaved data in RAM.',
      ar: 'تحتاج RAM إلى طاقة كهربائية مستمرة للاحتفاظ بالبيانات، لذا تُمسح محتوياتها عند إيقاف التشغيل.',
    },
  },
  {
    id: 'doc-tf-3',
    number: 3,
    statement: {
      en: 'A DBMS allows data to be duplicated freely, which is its main advantage.',
      ar: 'نظام DBMS يسمح بتكرار البيانات بحرية وهذه ميزته الرئيسية.',
    },
    isTrue: false,
    wrongSegment: { en: 'allows data to be duplicated freely', ar: 'يسمح بتكرار البيانات بحرية' },
    rightSegment: {
      en: 'reduces data duplication (redundancy) and keeps data consistent',
      ar: 'يقلل تكرار البيانات ويحافظ على اتساقها وسلامتها',
    },
    correctedStatement: {
      en: 'A DBMS reduces data redundancy (duplication) and keeps data consistent, accurate, and secure across applications.',
      ar: 'يقلل نظام إدارة قواعد البيانات (DBMS) من تكرار البيانات ويحافظ على اتساقها وسلامتها وأمانها.',
    },
    requiredKeywords: ['reduce', 'redundancy', 'minimize', 'consistent', 'integrity', 'duplicat', 'يقلل', 'تكرار', 'اتساق'],
    hint: {
      en: 'The core problem of separate flat files is redundancy—does DBMS encourage or minimize it?',
      ar: 'المشكلة الأساسية في الملفات المنفصلة هي التكرار — هل يقللها DBMS أم يشجعها؟',
    },
    explanation: {
      en: 'Controlled sharing in a DBMS eliminates unnecessary duplicate copies, preventing update anomalies and inconsistency.',
      ar: 'تقلل قواعد البيانات التكرار غير الضروري مما يمنع تعارض التحديثات ويحافظ على دقة البيانات.',
    },
  },
];

export const APPLIED_PROBLEM_PROMPT = {
  title: {
    en: 'Applied Storage & Database Sizing Problem',
    ar: 'مسألة تطبيقية: حساب سعة التخزين والمفتاح الأساسي',
  },
  scenario: {
    en: 'A shop stores 5,000 customer records in a database. Each record needs 2 KB of storage space. (Use binary units: 1 MB = 1,024 KB; 1 GB = 1,024 MB.)',
    ar: 'يخزّن متجر 5,000 سجل عميل في قاعدة بيانات، ويحتاج كل سجل إلى مساحة 2 كيلوبايت (KB). (استخدم الوحدات الثنائية: 1 ميجابايت = 1,024 كيلوبايت؛ 1 جيجابايت = 1,024 ميجابايت.)',
  },
  defaultRecords: 5000,
  scaledRecords: 500000,
  defaultKbPerRecord: 2,
  primaryKeyAnswer: {
    en: 'Customer_ID (a unique customer number / code)',
    ar: 'رقم العميل (Customer_ID — مُعرّف فريد لكل عميل)',
  },
  primaryKeyExplanation: {
    en: 'Customer_ID is the ideal primary key because it enforces two strict relational database constraints: (1) Uniqueness — no two customers ever share the same ID (unlike names, which can repeat); and (2) NOT NULL — every customer record must have a valid ID value so records can be accurately retrieved, updated, and linked as foreign keys in Orders or Invoices tables.',
    ar: 'يُعد رقم العميل (Customer_ID) المفتاح الأساسي الأنسب لأنه يحقق قيدين أساسيين في قواعد البيانات العلائقية: (1) التفرد (Uniqueness) بحيث لا يتكرر الرقم بين عميلين (على عكس الأسماء التي قد تتشابه)، و(2) عدم القيمة الفارغة (NOT NULL) بحيث يملك كل سجل قيمة صالحة تتيح البحث والتحديث والربط كمفتاح أجنبي مع جدول الطلبات أو الفواتير.',
  },
};
