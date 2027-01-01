import { BankQuestion } from '../types';

export const LECTURES_1_TO_5: BankQuestion[] = [
  // ==================== LECTURE 1: Introduction to Information Systems ====================
  {
    id: '1.1',
    lecture: 1,
    type: 'mcq',
    prompt: {
      en: 'Raw facts and figures that have no meaning by themselves are called:',
      ar: 'الحقائق والأرقام الخام التي لا معنى لها بمفردها تسمى:',
    },
    options: [
      { key: 'a', en: 'Data', ar: 'بيانات' },
      { key: 'b', en: 'Information', ar: 'معلومات' },
      { key: 'c', en: 'Knowledge', ar: 'معرفة' },
      { key: 'd', en: 'Wisdom', ar: 'حكمة' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Data. Data is unprocessed raw facts.',
      ar: 'الإجابة: أ) بيانات. البيانات هي حقائق خام لم تتم معالجتها.',
    },
  },
  {
    id: '1.2',
    lecture: 1,
    type: 'mcq',
    prompt: {
      en: 'Data that has been processed and is meaningful to the user is:',
      ar: 'البيانات التي تمت معالجتها وأصبحت ذات معنى للمستخدم هي:',
    },
    options: [
      { key: 'a', en: 'Data', ar: 'بيانات' },
      { key: 'b', en: 'Information', ar: 'معلومات' },
      { key: 'c', en: 'A database', ar: 'قاعدة بيانات' },
      { key: 'd', en: 'A network', ar: 'شبكة' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Information. Processing turns data into information.',
      ar: 'الإجابة: ب) معلومات. المعالجة تحول البيانات إلى معلومات.',
    },
  },
  {
    id: '1.3',
    lecture: 1,
    type: 'mcq',
    prompt: {
      en: 'Which of the following is the main goal of an information system?',
      ar: 'ما الهدف الرئيسي لنظام المعلومات؟',
    },
    options: [
      { key: 'a', en: 'Only to store paper files', ar: 'تخزين الملفات الورقية فقط' },
      {
        key: 'b',
        en: 'To collect, process, store and distribute information to support decisions',
        ar: 'جمع المعلومات ومعالجتها وتخزينها وتوزيعها لدعم القرارات',
      },
      { key: 'c', en: 'To repair computers', ar: 'إصلاح الحاسبات' },
      { key: 'd', en: 'To design buildings', ar: 'تصميم المباني' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) To collect, process, store and distribute information to support decisions. An IS supports operations and decision making.',
      ar: 'الإجابة: ب) جمع المعلومات ومعالجتها وتخزينها وتوزيعها لدعم القرارات. نظام المعلومات يدعم العمليات واتخاذ القرار.',
    },
  },
  {
    id: '1.4',
    lecture: 1,
    type: 'mcq',
    prompt: {
      en: 'Which is an example of information (not raw data)?',
      ar: 'أي مما يلي مثال على معلومة (وليس بيانات خام)؟',
    },
    options: [
      { key: 'a', en: '85, 90, 70', ar: '70, 90, 85' },
      { key: 'b', en: '"Ahmed"', ar: '"أحمد"' },
      { key: 'c', en: 'The class average is 81.7 %', ar: 'متوسط الفصل 81.7%' },
      { key: 'd', en: 'A blank form', ar: 'نموذج فارغ' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) The class average is 81.7 %. The average is the result of processing the marks.',
      ar: 'الإجابة: ج) متوسط الفصل 81.7%. المتوسط ناتج معالجة الدرجات.',
    },
  },
  {
    id: '1.5',
    lecture: 1,
    type: 'tf',
    prompt: {
      en: 'Information technology (IT) and information systems (IS) mean exactly the same thing.',
      ar: 'تكنولوجيا المعلومات (IT) ونظم المعلومات (IS) تعنيان الشيء نفسه تماماً.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. IT refers to the technology (hardware, software, networks); an IS combines technology with people, data and procedures.',
      ar: 'خطأ. IT هي التقنية (أجهزة وبرمجيات وشبكات) أما IS فتجمع التقنية مع الأفراد والبيانات والإجراءات.',
    },
  },
  {
    id: '1.6',
    lecture: 1,
    type: 'tf',
    prompt: {
      en: 'Knowledge is information that is organized and understood through experience and use.',
      ar: 'المعرفة هي معلومات منظمة ومفهومة من خلال الخبرة والاستخدام.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '1.7',
    lecture: 1,
    type: 'tf',
    prompt: {
      en: 'Information systems are only useful for large companies.',
      ar: 'نظم المعلومات مفيدة للشركات الكبيرة فقط.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. They are useful for organizations of every size, as well as for individuals and governments.',
      ar: 'خطأ. هي مفيدة للمؤسسات بكل أحجامها وكذلك للأفراد والحكومات.',
    },
  },
  {
    id: '1.8',
    lecture: 1,
    type: 'short',
    prompt: {
      en: 'Define an information system and list its main activities.',
      ar: 'عرّف نظام المعلومات واذكر أنشطته الرئيسية.',
    },
    answer: {
      en: 'An information system is a set of interrelated components that collect (input), process, store and distribute (output) data and information, with feedback, to support decision making and control.',
      ar: 'نظام المعلومات هو مجموعة مكونات مترابطة تقوم بجمع البيانات (المدخلات) ومعالجتها وتخزينها وتوزيعها (المخرجات) مع التغذية الراجعة، لدعم اتخاذ القرار والرقابة.',
    },
  },
  {
    id: '1.9',
    lecture: 1,
    type: 'short',
    prompt: {
      en: 'Explain the difference between data, information and knowledge with an example.',
      ar: 'اشرح الفرق بين البيانات والمعلومات والمعرفة بمثال.',
    },
    answer: {
      en: 'Data: raw facts (marks 60, 75, 90). Information: processed data (average = 75). Knowledge: understanding gained from information and experience (the course needs more practice sessions because the average is low).',
      ar: 'البيانات: حقائق خام (الدرجات 60 و75 و90). المعلومات: بيانات معالجة (المتوسط = 75). المعرفة: فهم مستخلص من المعلومات والخبرة (المقرر يحتاج حصص تدريب أكثر لأن المتوسط منخفض).',
    },
  },
  {
    id: '1.10',
    lecture: 1,
    type: 'essay',
    prompt: {
      en: 'Discuss the importance of information systems for modern organizations.',
      ar: 'ناقش أهمية نظم المعلومات للمؤسسات الحديثة.',
    },
    answer: {
      en: 'Information systems: (1) speed up and automate daily operations; (2) improve accuracy and reduce errors and cost; (3) give managers timely information for better decisions; (4) improve communication and coordination; (5) support customer service and competitive advantage; (6) allow storage and secure sharing of large volumes of data.',
      ar: 'نظم المعلومات: (1) تسرّع وتؤتمت العمليات اليومية؛ (2) ترفع الدقة وتقلل الأخطاء والتكلفة؛ (3) تمد الإدارة بمعلومات في الوقت المناسب لقرارات أفضل؛ (4) تحسن الاتصال والتنسيق؛ (5) تدعم خدمة العملاء والميزة التنافسية؛ (6) تتيح تخزين ومشاركة كميات كبيرة من البيانات بأمان.',
    },
  },

  // ==================== LECTURE 2: Components of Information Systems ====================
  {
    id: '2.1',
    lecture: 2,
    type: 'mcq',
    prompt: {
      en: 'Which list contains the six components of an information system?',
      ar: 'أي قائمة تحتوي المكونات الستة لنظام المعلومات؟',
    },
    options: [
      {
        key: 'a',
        en: 'Hardware, Software, Data, People, Procedures, Networks',
        ar: 'الأجهزة والبرمجيات والبيانات والأفراد والإجراءات والشبكات',
      },
      {
        key: 'b',
        en: 'CPU, RAM, ROM, Disk, Mouse, Screen',
        ar: 'المعالج والذاكرة والقرص والفأرة والشاشة',
      },
      {
        key: 'c',
        en: 'Input, Output, Storage, Cable, Router, Modem',
        ar: 'إدخال وإخراج وتخزين وكابل وراوتر ومودم',
      },
      {
        key: 'd',
        en: 'Data, Web, Cloud, AI, IoT, Big Data',
        ar: 'بيانات وويب وسحابة وذكاء اصطناعي وإنترنت الأشياء',
      },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Hardware, Software, Data, People, Procedures, Networks. These are the six standard components.',
      ar: 'الإجابة: أ) الأجهزة والبرمجيات والبيانات والأفراد والإجراءات والشبكات. هذه هي المكونات الستة المعتمدة.',
    },
  },
  {
    id: '2.2',
    lecture: 2,
    type: 'mcq',
    prompt: {
      en: 'The step-by-step rules and instructions for using the system are the:',
      ar: 'القواعد والتعليمات خطوة بخطوة لاستخدام النظام هي:',
    },
    options: [
      { key: 'a', en: 'Hardware', ar: 'الأجهزة' },
      { key: 'b', en: 'Procedures', ar: 'الإجراءات' },
      { key: 'c', en: 'Data', ar: 'البيانات' },
      { key: 'd', en: 'Networks', ar: 'الشبكات' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Procedures. Procedures define how tasks are done.',
      ar: 'الإجابة: ب) الإجراءات. الإجراءات تحدد كيفية تنفيذ المهام.',
    },
  },
  {
    id: '2.3',
    lecture: 2,
    type: 'mcq',
    prompt: {
      en: 'A printer and a keyboard are examples of which component?',
      ar: 'الطابعة ولوحة المفاتيح مثالان على أي مكون؟',
    },
    options: [
      { key: 'a', en: 'Software', ar: 'البرمجيات' },
      { key: 'b', en: 'People', ar: 'الأفراد' },
      { key: 'c', en: 'Hardware', ar: 'الأجهزة' },
      { key: 'd', en: 'Procedures', ar: 'الإجراءات' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) Hardware. They are physical devices.',
      ar: 'الإجابة: ج) الأجهزة. هما أجهزة مادية ملموسة.',
    },
  },
  {
    id: '2.4',
    lecture: 2,
    type: 'mcq',
    prompt: {
      en: 'Which component connects computers so they can share data and resources?',
      ar: 'أي مكون يربط الحاسبات لتتشارك البيانات والموارد؟',
    },
    options: [
      { key: 'a', en: 'Networks', ar: 'الشبكات' },
      { key: 'b', en: 'Procedures', ar: 'الإجراءات' },
      { key: 'c', en: 'Software', ar: 'البرمجيات' },
      { key: 'd', en: 'Data', ar: 'البيانات' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Networks. Networks provide communication links.',
      ar: 'الإجابة: أ) الشبكات. الشبكات توفر وسائل الاتصال.',
    },
  },
  {
    id: '2.5',
    lecture: 2,
    type: 'tf',
    prompt: {
      en: 'People are a component of an information system, including users and IT specialists.',
      ar: 'الأفراد مكون من مكونات نظام المعلومات ويشملون المستخدمين ومتخصصي تقنية المعلومات.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '2.6',
    lecture: 2,
    type: 'tf',
    prompt: {
      en: 'Software is the physical equipment of the computer.',
      ar: 'البرمجيات هي المعدات المادية للحاسب.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. Software is the set of programs and instructions; hardware is the physical equipment.',
      ar: 'خطأ. البرمجيات هي البرامج والتعليمات، أما الأجهزة فهي المعدات المادية.',
    },
  },
  {
    id: '2.7',
    lecture: 2,
    type: 'tf',
    prompt: {
      en: 'A university student-registration system uses all six components.',
      ar: 'نظام تسجيل الطلاب بالجامعة يستخدم المكونات الستة جميعها.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '2.8',
    lecture: 2,
    type: 'short',
    prompt: {
      en: 'Name the six components of an information system and give one example of each in a bank.',
      ar: 'اذكر المكونات الستة لنظام المعلومات مع مثال لكل منها في بنك.',
    },
    answer: {
      en: 'Hardware: ATM; Software: banking application; Data: account balances; People: tellers and customers; Procedures: loan approval steps; Networks: link between branches and the head office.',
      ar: 'الأجهزة: ماكينة الصراف؛ البرمجيات: تطبيق البنك؛ البيانات: أرصدة الحسابات؛ الأفراد: الموظفون والعملاء؛ الإجراءات: خطوات الموافقة على القرض؛ الشبكات: الربط بين الفروع والمركز الرئيسي.',
    },
  },
  {
    id: '2.9',
    lecture: 2,
    type: 'short',
    prompt: {
      en: 'What is the role of procedures in an information system?',
      ar: 'ما دور الإجراءات في نظام المعلومات؟',
    },
    answer: {
      en: 'Procedures are documented rules and steps that tell people how to use the system and handle data (for example backup, security and data-entry rules), which makes work consistent and reduces errors.',
      ar: 'الإجراءات قواعد وخطوات موثقة توضح للأفراد كيفية استخدام النظام والتعامل مع البيانات (مثل النسخ الاحتياطي والأمان وإدخال البيانات)، مما يوحد العمل ويقلل الأخطاء.',
    },
  },
  {
    id: '2.10',
    lecture: 2,
    type: 'short',
    prompt: {
      en: 'Explain why people are considered the most important component.',
      ar: 'اشرح لماذا يعد الأفراد أهم مكون.',
    },
    answer: {
      en: 'People design, operate, maintain and use the system and decide what to do with its output. Without trained users and specialists, hardware and software cannot deliver value, and most failures come from human error or lack of training.',
      ar: 'الأفراد يصممون النظام ويشغلونه ويصونونه ويستخدمونه ويقررون ما يفعلون بمخرجاته. بدون مستخدمين ومتخصصين مدربين لا تحقق الأجهزة والبرمجيات قيمة، وأغلب الإخفاقات سببها خطأ بشري أو نقص التدريب.',
    },
  },
  {
    id: '2.11',
    lecture: 2,
    type: 'essay',
    prompt: {
      en: 'Describe the six components of an information system and explain how they work together, using a hospital as an example.',
      ar: 'صف المكونات الستة لنظام المعلومات واشرح كيف تعمل معاً مستخدماً المستشفى كمثال.',
    },
    answer: {
      en: 'Hardware (computers, servers, scanners) runs the Software (patient-records application). The software stores and processes Data (patient history, test results). People (doctors, nurses, receptionists) use it by following Procedures (admission, privacy and backup rules). Networks connect departments and let doctors access records from any ward. Together they collect, process, store and deliver patient information.',
      ar: 'الأجهزة (حاسبات وخوادم وماسحات) تشغّل البرمجيات (تطبيق السجلات الطبية). والبرمجيات تخزن وتعالج البيانات (تاريخ المريض ونتائج التحاليل). والأفراد (أطباء وممرضون وموظفو استقبال) يستخدمونه وفق الإجراءات (الدخول والخصوصية والنسخ الاحتياطي). والشبكات تربط الأقسام وتتيح للأطباء الوصول للسجلات من أي قسم. معاً تجمع وتعالج وتخزن وتوصل معلومات المرضى.',
    },
  },

  // ==================== LECTURE 3: Computer Hardware ====================
  {
    id: '3.1',
    lecture: 3,
    type: 'mcq',
    prompt: {
      en: 'Which part is called the "brain" of the computer?',
      ar: 'أي جزء يسمى "عقل" الحاسب؟',
    },
    options: [
      { key: 'a', en: 'RAM', ar: 'الذاكرة العشوائية' },
      { key: 'b', en: 'CPU', ar: 'وحدة المعالجة المركزية' },
      { key: 'c', en: 'ROM', ar: 'ذاكرة القراءة فقط' },
      { key: 'd', en: 'Monitor', ar: 'الشاشة' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) CPU. The CPU executes instructions and controls the computer.',
      ar: 'الإجابة: ب) وحدة المعالجة المركزية. المعالج ينفذ التعليمات ويتحكم في الحاسب.',
    },
  },
  {
    id: '3.2',
    lecture: 3,
    type: 'mcq',
    prompt: {
      en: 'RAM is:',
      ar: 'الذاكرة RAM هي:',
    },
    options: [
      { key: 'a', en: 'Permanent, read-only memory', ar: 'ذاكرة دائمة للقراءة فقط' },
      { key: 'b', en: 'Volatile, temporary working memory', ar: 'ذاكرة مؤقتة متطايرة للعمل' },
      { key: 'c', en: 'An output device', ar: 'وحدة إخراج' },
      { key: 'd', en: 'A network card', ar: 'كارت شبكة' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Volatile, temporary working memory. RAM loses its contents when power is off.',
      ar: 'الإجابة: ب) ذاكرة مؤقتة متطايرة للعمل. تفقد RAM محتواها عند انقطاع الكهرباء.',
    },
  },
  {
    id: '3.3',
    lecture: 3,
    type: 'mcq',
    prompt: {
      en: 'Which is an output device?',
      ar: 'أي مما يلي وحدة إخراج؟',
    },
    options: [
      { key: 'a', en: 'Scanner', ar: 'الماسح الضوئي' },
      { key: 'b', en: 'Microphone', ar: 'الميكروفون' },
      { key: 'c', en: 'Printer', ar: 'الطابعة' },
      { key: 'd', en: 'Keyboard', ar: 'لوحة المفاتيح' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) Printer. Output devices present results to the user.',
      ar: 'الإجابة: ج) الطابعة. وحدات الإخراج تعرض النتائج للمستخدم.',
    },
  },
  {
    id: '3.4',
    lecture: 3,
    type: 'mcq',
    prompt: {
      en: 'ROM usually stores:',
      ar: 'عادةً تخزن ROM:',
    },
    options: [
      { key: 'a', en: "The user's documents", ar: 'مستندات المستخدم' },
      { key: 'b', en: 'Start-up (boot) instructions', ar: 'تعليمات بدء التشغيل' },
      { key: 'c', en: 'Web pages', ar: 'صفحات الويب' },
      { key: 'd', en: 'Temporary results', ar: 'نتائج مؤقتة' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Start-up (boot) instructions. ROM is non-volatile and holds firmware/boot code.',
      ar: 'الإجابة: ب) تعليمات بدء التشغيل. ROM غير متطايرة وتحمل برمجيات التشغيل الأولي.',
    },
  },
  {
    id: '3.5',
    lecture: 3,
    type: 'tf',
    prompt: {
      en: 'Data in RAM is kept when the computer is switched off.',
      ar: 'البيانات في RAM تبقى عند إغلاق الحاسب.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. RAM is volatile; data is lost when power is off. Storage such as an SSD keeps it.',
      ar: 'خطأ. RAM متطايرة وتفقد بياناتها عند انقطاع الكهرباء، أما وسائط التخزين مثل SSD فتحتفظ بها.',
    },
  },
  {
    id: '3.6',
    lecture: 3,
    type: 'tf',
    prompt: {
      en: 'A hard disk and an SSD are secondary storage devices.',
      ar: 'القرص الصلب وSSD وسائط تخزين ثانوية.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '3.7',
    lecture: 3,
    type: 'tf',
    prompt: {
      en: 'A touch screen can work as both an input and an output device.',
      ar: 'الشاشة اللمسية يمكن أن تعمل كوحدة إدخال وإخراج.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '3.8',
    lecture: 3,
    type: 'short',
    prompt: {
      en: 'List four input devices and four output devices.',
      ar: 'اذكر أربع وحدات إدخال وأربع وحدات إخراج.',
    },
    answer: {
      en: 'Input: keyboard, mouse, scanner, microphone. Output: monitor, printer, speakers, projector.',
      ar: 'الإدخال: لوحة المفاتيح، الفأرة، الماسح الضوئي، الميكروفون. الإخراج: الشاشة، الطابعة، السماعات، جهاز العرض.',
    },
  },
  {
    id: '3.9',
    lecture: 3,
    type: 'short',
    prompt: {
      en: 'Differentiate between RAM and ROM.',
      ar: 'فرّق بين RAM وROM.',
    },
    answer: {
      en: 'RAM: read/write, volatile, holds running programs and data, larger. ROM: mainly read-only, non-volatile, holds boot instructions, smaller.',
      ar: 'RAM: قراءة وكتابة، متطايرة، تحمل البرامج والبيانات قيد التشغيل، أكبر سعة. ROM: للقراءة غالباً، غير متطايرة، تحمل تعليمات بدء التشغيل، أصغر سعة.',
    },
  },
  {
    id: '3.10',
    lecture: 3,
    type: 'short',
    prompt: {
      en: 'What are the main parts of the CPU and what does each do?',
      ar: 'ما الأجزاء الرئيسية للمعالج وماذا يفعل كل جزء؟',
    },
    answer: {
      en: 'Control unit: directs and coordinates operations and fetches instructions. Arithmetic and logic unit (ALU): performs calculations and comparisons. Registers/cache: very fast small memory for current data.',
      ar: 'وحدة التحكم: توجه وتنسق العمليات وتجلب التعليمات. وحدة الحساب والمنطق (ALU): تنفذ العمليات الحسابية والمقارنات. المسجلات والذاكرة المخبأة: ذاكرة صغيرة سريعة جداً للبيانات الحالية.',
    },
  },
  {
    id: '3.11',
    lecture: 3,
    type: 'essay',
    prompt: {
      en: 'Explain the main hardware components of a computer and how data flows between them.',
      ar: 'اشرح مكونات الحاسب المادية الرئيسية وكيف تتدفق البيانات بينها.',
    },
    answer: {
      en: 'Input devices (keyboard, mouse) send data to the computer. Data and programs are loaded into RAM. The CPU (control unit + ALU) fetches instructions and data from RAM, processes them and writes results back. Results are saved to secondary storage (HDD/SSD) for permanent use and sent to output devices (monitor, printer). ROM provides start-up instructions.',
      ar: 'وحدات الإدخال (لوحة المفاتيح والفأرة) ترسل البيانات للحاسب. تُحمّل البيانات والبرامج في RAM. يجلب المعالج (وحدة التحكم + ALU) التعليمات والبيانات من RAM ويعالجها ويعيد النتائج إليها. تُحفظ النتائج في وسائط التخزين (HDD/SSD) للاستخدام الدائم وتُرسل إلى وحدات الإخراج (الشاشة والطابعة). وتوفر ROM تعليمات بدء التشغيل.',
    },
  },

  // ==================== LECTURE 4: Computer Software ====================
  {
    id: '4.1',
    lecture: 4,
    type: 'mcq',
    prompt: {
      en: 'Which of the following is system software?',
      ar: 'أي مما يلي برمجيات نظام؟',
    },
    options: [
      { key: 'a', en: 'Microsoft Word', ar: 'مايكروسوفت وورد' },
      { key: 'b', en: 'Operating system', ar: 'نظام التشغيل' },
      { key: 'c', en: 'Web browser game', ar: 'لعبة متصفح' },
      { key: 'd', en: 'Payroll app', ar: 'تطبيق الرواتب' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Operating system. The OS manages hardware and runs applications.',
      ar: 'الإجابة: ب) نظام التشغيل. نظام التشغيل يدير الأجهزة ويشغل التطبيقات.',
    },
  },
  {
    id: '4.2',
    lecture: 4,
    type: 'mcq',
    prompt: {
      en: 'Which is an example of application software?',
      ar: 'أي مما يلي مثال على برمجيات التطبيقات؟',
    },
    options: [
      { key: 'a', en: 'Windows', ar: 'ويندوز' },
      { key: 'b', en: 'Linux', ar: 'لينكس' },
      { key: 'c', en: 'Excel', ar: 'إكسل' },
      { key: 'd', en: 'Android', ar: 'أندرويد' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) Excel. Excel is used for a specific user task (spreadsheets).',
      ar: 'الإجابة: ج) إكسل. إكسل يؤدي مهمة محددة للمستخدم (الجداول).',
    },
  },
  {
    id: '4.3',
    lecture: 4,
    type: 'mcq',
    prompt: {
      en: 'Which is NOT a function of an operating system?',
      ar: 'أي مما يلي ليس وظيفة لنظام التشغيل؟',
    },
    options: [
      { key: 'a', en: 'Memory management', ar: 'إدارة الذاكرة' },
      { key: 'b', en: 'File management', ar: 'إدارة الملفات' },
      { key: 'c', en: 'Managing user interface', ar: 'إدارة واجهة المستخدم' },
      { key: 'd', en: 'Designing company logos', ar: 'تصميم شعارات الشركات' },
    ],
    correctOption: 'd',
    answer: {
      en: 'Answer: d) Designing company logos. Logo design is done by application software.',
      ar: 'الإجابة: د) تصميم شعارات الشركات. تصميم الشعارات تؤديه برامج التطبيقات.',
    },
  },
  {
    id: '4.4',
    lecture: 4,
    type: 'mcq',
    prompt: {
      en: 'Android and iOS are operating systems for:',
      ar: 'أندرويد وiOS نظاما تشغيل لـ:',
    },
    options: [
      { key: 'a', en: 'Mobile devices', ar: 'الأجهزة المحمولة' },
      { key: 'b', en: 'Printers only', ar: 'الطابعات فقط' },
      { key: 'c', en: 'Routers only', ar: 'الراوترات فقط' },
      { key: 'd', en: 'Servers only', ar: 'الخوادم فقط' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Mobile devices. They are mobile operating systems.',
      ar: 'الإجابة: أ) الأجهزة المحمولة. هما نظاما تشغيل للأجهزة المحمولة.',
    },
  },
  {
    id: '4.5',
    lecture: 4,
    type: 'tf',
    prompt: {
      en: 'Application software runs without any operating system.',
      ar: 'برمجيات التطبيقات تعمل دون أي نظام تشغيل.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. Applications depend on the operating system to access hardware.',
      ar: 'خطأ. التطبيقات تعتمد على نظام التشغيل للوصول إلى الأجهزة.',
    },
  },
  {
    id: '4.6',
    lecture: 4,
    type: 'tf',
    prompt: {
      en: 'Utility programs such as antivirus and backup tools are system software.',
      ar: 'برامج الخدمات مثل مضاد الفيروسات والنسخ الاحتياطي هي برمجيات نظام.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '4.7',
    lecture: 4,
    type: 'tf',
    prompt: {
      en: 'Open-source software cannot be modified by users.',
      ar: 'البرمجيات مفتوحة المصدر لا يمكن للمستخدمين تعديلها.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. Open-source code is available for users to view, modify and share under its license.',
      ar: 'خطأ. الشيفرة المفتوحة متاحة للاطلاع والتعديل والمشاركة وفق ترخيصها.',
    },
  },
  {
    id: '4.8',
    lecture: 4,
    type: 'short',
    prompt: {
      en: 'Differentiate between system software and application software with examples.',
      ar: 'فرّق بين برمجيات النظام وبرمجيات التطبيقات مع أمثلة.',
    },
    answer: {
      en: 'System software manages and controls the hardware and provides a platform for other programs (Windows, Linux, drivers, utilities). Application software helps users perform specific tasks (Word, Excel, browsers, accounting programs).',
      ar: 'برمجيات النظام تدير الأجهزة وتتحكم فيها وتوفر منصة لبقية البرامج (ويندوز، لينكس، مشغلات الأجهزة، البرامج الخدمية). برمجيات التطبيقات تساعد المستخدم في مهام محددة (وورد، إكسل، المتصفحات، برامج المحاسبة).',
    },
  },
  {
    id: '4.9',
    lecture: 4,
    type: 'short',
    prompt: {
      en: 'List four main functions of an operating system.',
      ar: 'اذكر أربع وظائف رئيسية لنظام التشغيل.',
    },
    answer: {
      en: 'Process/CPU management, memory management, file management, device management, user interface and security (any four).',
      ar: 'إدارة العمليات والمعالج، إدارة الذاكرة، إدارة الملفات، إدارة الأجهزة، واجهة المستخدم والأمان (أي أربع).',
    },
  },
  {
    id: '4.10',
    lecture: 4,
    type: 'short',
    prompt: {
      en: 'Give three practical examples of application software used in business.',
      ar: 'أعط ثلاثة أمثلة عملية لبرمجيات تطبيقات تستخدم في الأعمال.',
    },
    answer: {
      en: 'Accounting software (QuickBooks) for financial records; spreadsheet software (Excel) for analysis; CRM software for managing customers; word processors for documents (any three).',
      ar: 'برنامج محاسبة (QuickBooks) للسجلات المالية؛ برنامج جداول (إكسل) للتحليل؛ برنامج إدارة العملاء CRM؛ معالج نصوص للمستندات (أي ثلاثة).',
    },
  },
  {
    id: '4.11',
    lecture: 4,
    type: 'essay',
    prompt: {
      en: 'Explain the types of software and discuss the role of the operating system in running a computer.',
      ar: 'اشرح أنواع البرمجيات وناقش دور نظام التشغيل في تشغيل الحاسب.',
    },
    answer: {
      en: 'Software has two main types: system software (operating systems, utilities, drivers) and application software (productivity, business and entertainment programs). The operating system starts the computer, manages the CPU, memory, files and devices, provides the user interface, enforces security and gives applications a standard way to use hardware, so that users and programs do not need to deal with hardware details.',
      ar: 'للبرمجيات نوعان: برمجيات النظام (أنظمة التشغيل والخدمات والمشغلات) وبرمجيات التطبيقات (الإنتاجية والأعمال والترفيه). نظام التشغيل يبدأ تشغيل الحاسب ويدير المعالج والذاكرة والملفات والأجهزة ويوفر واجهة المستخدم ويطبق الأمان ويمنح التطبيقات طريقة موحدة لاستخدام الأجهزة، فلا يحتاج المستخدم أو البرامج للتعامل مع تفاصيل العتاد.',
    },
  },

  // ==================== LECTURE 5: Data, Databases and DBMS ====================
  {
    id: '5.1',
    lecture: 5,
    type: 'mcq',
    prompt: {
      en: 'A database is:',
      ar: 'قاعدة البيانات هي:',
    },
    options: [
      { key: 'a', en: 'An organized collection of related data', ar: 'مجموعة منظمة من البيانات المترابطة' },
      { key: 'b', en: 'A type of printer', ar: 'نوع من الطابعات' },
      { key: 'c', en: 'A network cable', ar: 'كابل شبكة' },
      { key: 'd', en: 'An operating system', ar: 'نظام تشغيل' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) An organized collection of related data. Databases store related data in an organized way.',
      ar: 'الإجابة: أ) مجموعة منظمة من البيانات المترابطة. تخزن قواعد البيانات بيانات مترابطة بشكل منظم.',
    },
  },
  {
    id: '5.2',
    lecture: 5,
    type: 'mcq',
    prompt: {
      en: 'In a table, a single row is called a:',
      ar: 'في الجدول يسمى الصف الواحد:',
    },
    options: [
      { key: 'a', en: 'Field', ar: 'حقل' },
      { key: 'b', en: 'Record', ar: 'سجل' },
      { key: 'c', en: 'Table', ar: 'جدول' },
      { key: 'd', en: 'Key', ar: 'مفتاح' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Record. A record holds all data about one entity.',
      ar: 'الإجابة: ب) سجل. السجل يحوي كل بيانات كيان واحد.',
    },
  },
  {
    id: '5.3',
    lecture: 5,
    type: 'mcq',
    prompt: {
      en: 'A column such as "Student Name" is called a:',
      ar: 'العمود مثل "اسم الطالب" يسمى:',
    },
    options: [
      { key: 'a', en: 'Record', ar: 'سجل' },
      { key: 'b', en: 'Database', ar: 'قاعدة بيانات' },
      { key: 'c', en: 'Field', ar: 'حقل' },
      { key: 'd', en: 'Report', ar: 'تقرير' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) Field. A field holds one attribute of the entity.',
      ar: 'الإجابة: ج) حقل. الحقل يحمل خاصية واحدة للكيان.',
    },
  },
  {
    id: '5.4',
    lecture: 5,
    type: 'mcq',
    prompt: {
      en: 'Which is a DBMS?',
      ar: 'أي مما يلي نظام إدارة قواعد بيانات؟',
    },
    options: [
      { key: 'a', en: 'MySQL', ar: 'MySQL' },
      { key: 'b', en: 'Chrome', ar: 'كروم' },
      { key: 'c', en: 'Windows', ar: 'ويندوز' },
      { key: 'd', en: 'PowerPoint', ar: 'باوربوينت' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) MySQL. MySQL, Oracle, SQL Server and Access are DBMSs.',
      ar: 'الإجابة: أ) MySQL. كل من MySQL وOracle وSQL Server وAccess أنظمة إدارة قواعد بيانات.',
    },
  },
  {
    id: '5.5',
    lecture: 5,
    type: 'tf',
    prompt: {
      en: 'A primary key uniquely identifies each record in a table.',
      ar: 'المفتاح الأساسي يحدد كل سجل في الجدول بشكل فريد.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '5.6',
    lecture: 5,
    type: 'tf',
    prompt: {
      en: 'A DBMS allows data to be duplicated freely, which is its main advantage.',
      ar: 'نظام DBMS يسمح بتكرار البيانات بحرية وهذه ميزته الرئيسية.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. A DBMS reduces data redundancy and keeps data consistent.',
      ar: 'خطأ. يقلل DBMS تكرار البيانات ويحافظ على اتساقها.',
    },
  },
  {
    id: '5.7',
    lecture: 5,
    type: 'tf',
    prompt: {
      en: 'A university student database is an example of a database.',
      ar: 'قاعدة بيانات الطلاب بالجامعة مثال على قاعدة بيانات.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '5.8',
    lecture: 5,
    type: 'short',
    prompt: {
      en: 'What is a DBMS and what are its main functions?',
      ar: 'ما هو نظام إدارة قواعد البيانات DBMS وما وظائفه الرئيسية؟',
    },
    answer: {
      en: 'A DBMS is software that creates, stores, retrieves, updates and controls access to databases. Functions: data definition, data manipulation (add/edit/delete/query), security and access control, backup and recovery, and integrity/consistency.',
      ar: 'DBMS برنامج لإنشاء قواعد البيانات وتخزينها واسترجاعها وتحديثها والتحكم في الوصول إليها. وظائفه: تعريف البيانات، معالجتها (إضافة/تعديل/حذف/استعلام)، الأمان والتحكم في الوصول، النسخ الاحتياطي والاستعادة، وسلامة واتساق البيانات.',
    },
  },
  {
    id: '5.9',
    lecture: 5,
    type: 'short',
    prompt: {
      en: 'Define table, record and field using a Students table.',
      ar: 'عرّف الجدول والسجل والحقل باستخدام جدول الطلاب.',
    },
    answer: {
      en: 'Table: Students (all student data). Record: one row, e.g. all data of Ali. Field: one column, e.g. Student_ID, Name, Level.',
      ar: 'الجدول: الطلاب (كل بيانات الطلاب). السجل: صف واحد مثل كل بيانات علي. الحقل: عمود واحد مثل رقم الطالب والاسم والمستوى.',
    },
  },
  {
    id: '5.10',
    lecture: 5,
    type: 'short',
    prompt: {
      en: 'List three advantages of using a database instead of separate files.',
      ar: 'اذكر ثلاث مزايا لاستخدام قاعدة البيانات بدلاً من الملفات المنفصلة.',
    },
    answer: {
      en: 'Less redundancy, better consistency and integrity, easier sharing, stronger security, faster searching and reporting, easier backup (any three).',
      ar: 'تقليل التكرار، اتساق وسلامة أفضل، مشاركة أسهل، أمان أقوى، بحث وتقارير أسرع، نسخ احتياطي أسهل (أي ثلاث).',
    },
  },
  {
    id: '5.11',
    lecture: 5,
    type: 'essay',
    prompt: {
      en: 'Explain the structure of a relational database (tables, records, fields, keys) and the role of a DBMS, using a university as an example.',
      ar: 'اشرح بنية قاعدة البيانات العلائقية (الجداول والسجلات والحقول والمفاتيح) ودور DBMS مستخدماً الجامعة كمثال.',
    },
    answer: {
      en: 'A relational database stores data in tables. In a university: a Students table (Student_ID, Name, Level), a Courses table (Course_ID, Title) and an Enrollment table linking them. Each row is a record and each column a field. The primary key (Student_ID) identifies a record uniquely; a foreign key (Student_ID in Enrollment) links tables. The DBMS creates the tables, lets users add, update and query data, controls who can access it, prevents inconsistency and manages backup.',
      ar: 'تخزن قاعدة البيانات العلائقية البيانات في جداول. في الجامعة: جدول الطلاب (رقم الطالب، الاسم، المستوى) وجدول المقررات (رقم المقرر، العنوان) وجدول التسجيل الذي يربط بينهما. كل صف سجل وكل عمود حقل. المفتاح الأساسي (رقم الطالب) يحدد السجل بشكل فريد، والمفتاح الأجنبي (رقم الطالب في جدول التسجيل) يربط الجداول. ويقوم DBMS بإنشاء الجداول والسماح بإضافة البيانات وتحديثها والاستعلام عنها والتحكم في من يصل إليها ومنع التعارض وإدارة النسخ الاحتياطي.',
    },
  },
];
