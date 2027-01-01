import { BankQuestion } from '../types';

export const LECTURES_6_TO_9: BankQuestion[] = [
  // ==================== LECTURE 6: Computer Networks and Internet ====================
  {
    id: '6.1',
    lecture: 6,
    type: 'mcq',
    prompt: {
      en: 'A network that covers a small area such as a lab or building is a:',
      ar: 'الشبكة التي تغطي مساحة صغيرة كمعمل أو مبنى هي:',
    },
    options: [
      { key: 'a', en: 'WAN', ar: 'WAN' },
      { key: 'b', en: 'LAN', ar: 'LAN' },
      { key: 'c', en: 'Internet', ar: 'الإنترنت' },
      { key: 'd', en: 'Satellite', ar: 'قمر صناعي' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) LAN. LAN = Local Area Network.',
      ar: 'الإجابة: ب) LAN. LAN هي الشبكة المحلية.',
    },
  },
  {
    id: '6.2',
    lecture: 6,
    type: 'mcq',
    prompt: {
      en: 'The largest WAN in the world is:',
      ar: 'أكبر شبكة WAN في العالم هي:',
    },
    options: [
      { key: 'a', en: 'Intranet', ar: 'الإنترانت' },
      { key: 'b', en: 'Bluetooth', ar: 'البلوتوث' },
      { key: 'c', en: 'The Internet', ar: 'الإنترنت' },
      { key: 'd', en: 'A home LAN', ar: 'شبكة منزلية' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) The Internet. The Internet connects networks worldwide.',
      ar: 'الإجابة: ج) الإنترنت. الإنترنت يربط الشبكات حول العالم.',
    },
  },
  {
    id: '6.3',
    lecture: 6,
    type: 'mcq',
    prompt: {
      en: 'Which device connects different networks and forwards data between them?',
      ar: 'أي جهاز يربط شبكات مختلفة ويوجه البيانات بينها؟',
    },
    options: [
      { key: 'a', en: 'Router', ar: 'الراوتر' },
      { key: 'b', en: 'Keyboard', ar: 'لوحة المفاتيح' },
      { key: 'c', en: 'Scanner', ar: 'الماسح' },
      { key: 'd', en: 'Monitor', ar: 'الشاشة' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Router. A router forwards packets between networks.',
      ar: 'الإجابة: أ) الراوتر. الراوتر يوجه الحزم بين الشبكات.',
    },
  },
  {
    id: '6.4',
    lecture: 6,
    type: 'mcq',
    prompt: {
      en: 'Which medium transmits data as light signals?',
      ar: 'أي وسيط ينقل البيانات كإشارات ضوئية؟',
    },
    options: [
      { key: 'a', en: 'Twisted pair', ar: 'الزوج المجدول' },
      { key: 'b', en: 'Coaxial cable', ar: 'الكابل المحوري' },
      { key: 'c', en: 'Fiber-optic cable', ar: 'الألياف الضوئية' },
      { key: 'd', en: 'Power cable', ar: 'كابل الكهرباء' },
    ],
    correctOption: 'c',
    answer: {
      en: 'Answer: c) Fiber-optic cable. Fiber optics uses light pulses.',
      ar: 'الإجابة: ج) الألياف الضوئية. الألياف الضوئية تستخدم نبضات ضوئية.',
    },
  },
  {
    id: '6.5',
    lecture: 6,
    type: 'tf',
    prompt: {
      en: 'A WAN covers a larger geographic area than a LAN.',
      ar: 'شبكة WAN تغطي منطقة جغرافية أوسع من LAN.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '6.6',
    lecture: 6,
    type: 'tf',
    prompt: {
      en: 'The Internet and the World Wide Web are exactly the same thing.',
      ar: 'الإنترنت والويب العالمي هما الشيء نفسه تماماً.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. The Internet is the global network infrastructure; the Web is one service running on it (web pages).',
      ar: 'خطأ. الإنترنت هو البنية العالمية للشبكات أما الويب فهو خدمة تعمل عليه (صفحات الويب).',
    },
  },
  {
    id: '6.7',
    lecture: 6,
    type: 'tf',
    prompt: {
      en: 'A switch connects devices inside the same LAN.',
      ar: 'المحول (Switch) يربط الأجهزة داخل نفس الشبكة المحلية.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '6.8',
    lecture: 6,
    type: 'short',
    prompt: {
      en: 'Define a computer network and give two benefits.',
      ar: 'عرّف شبكة الحاسب واذكر فائدتين.',
    },
    answer: {
      en: 'A network is a group of connected computers and devices that exchange data and share resources. Benefits: sharing hardware (printers) and files, faster communication, centralized data and backup, lower cost.',
      ar: 'شبكة الحاسب مجموعة أجهزة متصلة تتبادل البيانات وتتشارك الموارد. الفوائد: مشاركة الأجهزة (الطابعات) والملفات، اتصال أسرع، مركزية البيانات والنسخ الاحتياطي، تكلفة أقل.',
    },
  },
  {
    id: '6.9',
    lecture: 6,
    type: 'short',
    prompt: {
      en: 'Differentiate between LAN and WAN.',
      ar: 'فرّق بين LAN وWAN.',
    },
    answer: {
      en: 'LAN: small area (building), high speed, privately owned, low cost. WAN: large area (cities/countries), lower speed, uses telecom providers, higher cost; the Internet is the largest WAN.',
      ar: 'LAN: منطقة صغيرة (مبنى)، سرعة عالية، ملكية خاصة، تكلفة قليلة. WAN: منطقة واسعة (مدن/دول)، سرعة أقل، تستخدم مزودي الاتصالات، تكلفة أعلى؛ والإنترنت أكبر WAN.',
    },
  },
  {
    id: '6.10',
    lecture: 6,
    type: 'short',
    prompt: {
      en: 'Name four network devices and their functions.',
      ar: 'اذكر أربعة أجهزة شبكات ووظيفة كل منها.',
    },
    answer: {
      en: 'NIC: connects a computer to the network. Switch: connects devices in a LAN. Router: connects networks and routes data. Modem: converts signals to connect to the ISP. Access point: provides wireless access (any four).',
      ar: 'كارت الشبكة: يوصل الحاسب بالشبكة. السويتش: يربط الأجهزة في الشبكة المحلية. الراوتر: يربط الشبكات ويوجه البيانات. المودم: يحول الإشارات للاتصال بمزود الخدمة. نقطة الوصول: توفر اتصالاً لاسلكياً (أي أربعة).',
    },
  },
  {
    id: '6.11',
    lecture: 6,
    type: 'essay',
    prompt: {
      en: 'Explain how data is exchanged over a network and the Internet, covering network types, devices and basic communication concepts.',
      ar: 'اشرح كيف تتبادل البيانات عبر الشبكة والإنترنت مع ذكر أنواع الشبكات والأجهزة ومفاهيم الاتصال الأساسية.',
    },
    answer: {
      en: 'Communication needs a sender, a receiver, a message, a medium (cable, fiber, wireless) and rules called protocols (such as TCP/IP). Data is split into packets, each with the sender and receiver addresses (IP). Within a LAN a switch delivers packets; to leave the LAN a router sends them toward the destination across WANs and the Internet, via the ISP. The receiver reassembles the packets into the original message. Networks are classified by size: PAN, LAN, MAN, WAN.',
      ar: 'يحتاج الاتصال إلى مرسل ومستقبل ورسالة ووسيط (كابل أو ألياف أو لاسلكي) وقواعد تسمى البروتوكولات (مثل TCP/IP). تُقسم البيانات إلى حزم لكل منها عنوان المرسل والمستقبل (IP). داخل الشبكة المحلية يسلم السويتش الحزم؛ وللخروج منها يرسلها الراوتر نحو الوجهة عبر شبكات WAN والإنترنت بواسطة مزود الخدمة. ثم يعيد المستقبل تجميع الحزم إلى الرسالة الأصلية. وتصنف الشبكات حسب الحجم إلى: PAN وLAN وMAN وWAN.',
    },
  },

  // ==================== LECTURE 7: Information Systems in Business ====================
  {
    id: '7.1',
    lecture: 7,
    type: 'mcq',
    prompt: {
      en: 'Which functional area uses IS for payroll, recruitment and employee records?',
      ar: 'أي مجال وظيفي يستخدم نظم المعلومات للرواتب والتوظيف وسجلات الموظفين؟',
    },
    options: [
      { key: 'a', en: 'Marketing', ar: 'التسويق' },
      { key: 'b', en: 'Human resources', ar: 'الموارد البشرية' },
      { key: 'c', en: 'Production', ar: 'الإنتاج' },
      { key: 'd', en: 'Finance only', ar: 'التمويل فقط' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Human resources. These are HR tasks.',
      ar: 'الإجابة: ب) الموارد البشرية. هذه مهام الموارد البشرية.',
    },
  },
  {
    id: '7.2',
    lecture: 7,
    type: 'mcq',
    prompt: {
      en: 'An IS that tracks inventory and production schedules mainly supports:',
      ar: 'نظام المعلومات الذي يتتبع المخزون وجداول الإنتاج يدعم أساساً:',
    },
    options: [
      { key: 'a', en: 'Production and operations', ar: 'الإنتاج والعمليات' },
      { key: 'b', en: 'Accounting only', ar: 'المحاسبة فقط' },
      { key: 'c', en: 'Advertising', ar: 'الإعلان' },
      { key: 'd', en: 'Legal affairs', ar: 'الشؤون القانونية' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Production and operations. Inventory and scheduling are operations tasks.',
      ar: 'الإجابة: أ) الإنتاج والعمليات. المخزون والجدولة من مهام العمليات.',
    },
  },
  {
    id: '7.3',
    lecture: 7,
    type: 'mcq',
    prompt: {
      en: 'Analyzing customer behavior to target advertising is a use of IS in:',
      ar: 'تحليل سلوك العملاء لاستهداف الإعلانات استخدام لنظم المعلومات في:',
    },
    options: [
      { key: 'a', en: 'Accounting', ar: 'المحاسبة' },
      { key: 'b', en: 'Marketing', ar: 'التسويق' },
      { key: 'c', en: 'Maintenance', ar: 'الصيانة' },
      { key: 'd', en: 'Security guard duties', ar: 'الحراسة' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) Marketing. Customer analysis supports marketing.',
      ar: 'الإجابة: ب) التسويق. تحليل العملاء يدعم التسويق.',
    },
  },
  {
    id: '7.4',
    lecture: 7,
    type: 'mcq',
    prompt: {
      en: 'Which is a benefit of IS in accounting?',
      ar: 'أي مما يلي فائدة لنظم المعلومات في المحاسبة؟',
    },
    options: [
      { key: 'a', en: 'Automatic, accurate record keeping and reports', ar: 'حفظ تلقائي ودقيق للسجلات والتقارير' },
      { key: 'b', en: 'Hiring staff', ar: 'توظيف الموظفين' },
      { key: 'c', en: 'Designing products', ar: 'تصميم المنتجات' },
      { key: 'd', en: 'Delivering goods', ar: 'توصيل البضائع' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Automatic, accurate record keeping and reports. Accounting IS automates ledgers and financial statements.',
      ar: 'الإجابة: أ) حفظ تلقائي ودقيق للسجلات والتقارير. نظم المحاسبة تؤتمت الدفاتر والقوائم المالية.',
    },
  },
  {
    id: '7.5',
    lecture: 7,
    type: 'tf',
    prompt: {
      en: 'Finance information systems help with budgeting, investment analysis and cash management.',
      ar: 'نظم المعلومات المالية تساعد في الموازنات وتحليل الاستثمار وإدارة النقد.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '7.6',
    lecture: 7,
    type: 'tf',
    prompt: {
      en: 'Each business department needs a completely separate IS that never shares data.',
      ar: 'كل قسم في الشركة يحتاج نظاماً منفصلاً تماماً لا يشارك البيانات.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. Integrated systems (such as ERP) share data across departments.',
      ar: 'خطأ. النظم المتكاملة (مثل ERP) تتشارك البيانات بين الأقسام.',
    },
  },
  {
    id: '7.7',
    lecture: 7,
    type: 'tf',
    prompt: {
      en: 'Information systems can help a company gain a competitive advantage.',
      ar: 'نظم المعلومات يمكن أن تساعد الشركة على تحقيق ميزة تنافسية.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '7.8',
    lecture: 7,
    type: 'short',
    prompt: {
      en: 'Give one use of information systems in each of: accounting, finance, marketing, HR, production.',
      ar: 'اذكر استخداماً واحداً لنظم المعلومات في كل من: المحاسبة والتمويل والتسويق والموارد البشرية والإنتاج.',
    },
    answer: {
      en: 'Accounting: general ledger and invoices. Finance: budgeting and investment analysis. Marketing: customer analysis and campaigns. HR: payroll and recruitment. Production: inventory and scheduling.',
      ar: 'المحاسبة: دفتر الأستاذ والفواتير. التمويل: الموازنات وتحليل الاستثمار. التسويق: تحليل العملاء والحملات. الموارد البشرية: الرواتب والتوظيف. الإنتاج: المخزون والجدولة.',
    },
  },
  {
    id: '7.9',
    lecture: 7,
    type: 'short',
    prompt: {
      en: 'What is an ERP system and why is it useful?',
      ar: 'ما هو نظام ERP ولماذا هو مفيد؟',
    },
    answer: {
      en: 'Enterprise Resource Planning integrates the main business functions (finance, HR, sales, production, inventory) in one system with a shared database, so data is entered once, departments coordinate, and managers see a complete picture.',
      ar: 'تخطيط موارد المؤسسة يدمج وظائف الأعمال الرئيسية (المالية والموارد البشرية والمبيعات والإنتاج والمخزون) في نظام واحد بقاعدة بيانات مشتركة، فتدخل البيانات مرة واحدة وتتنسق الأقسام ويرى المديرون صورة كاملة.',
    },
  },
  {
    id: '7.10',
    lecture: 7,
    type: 'short',
    prompt: {
      en: 'How can IS help a company reduce costs?',
      ar: 'كيف تساعد نظم المعلومات الشركة في تقليل التكاليف؟',
    },
    answer: {
      en: 'By automating routine work, reducing errors and paper, optimizing inventory, improving planning and speeding up processes.',
      ar: 'بأتمتة الأعمال الروتينية وتقليل الأخطاء والورق وتحسين المخزون والتخطيط وتسريع العمليات.',
    },
  },
  {
    id: '7.11',
    lecture: 7,
    type: 'essay',
    prompt: {
      en: 'Discuss how information systems support the functional areas of a business (accounting, finance, marketing, HR and production) with examples.',
      ar: 'ناقش كيف تدعم نظم المعلومات المجالات الوظيفية للأعمال (المحاسبة والتمويل والتسويق والموارد البشرية والإنتاج) مع أمثلة.',
    },
    answer: {
      en: 'Accounting IS records transactions, issues invoices and produces financial statements. Finance IS supports budgeting, cash-flow forecasting and investment decisions. Marketing IS analyzes customers and sales, supports pricing, promotions and online campaigns. HR IS manages employee records, payroll, recruitment, training and evaluation. Production IS controls inventory, purchasing, scheduling and quality. When integrated (ERP), they share data, which improves coordination, speed and decision making.',
      ar: 'تسجل نظم المحاسبة المعاملات وتصدر الفواتير والقوائم المالية. نظم التمويل تدعم الموازنات والتنبؤ بالتدفقات النقدية وقرارات الاستثمار. نظم التسويق تحلل العملاء والمبيعات وتدعم التسعير والترويج والحملات الإلكترونية. نظم الموارد البشرية تدير سجلات الموظفين والرواتب والتوظيف والتدريب والتقييم. نظم الإنتاج تتحكم في المخزون والمشتريات والجدولة والجودة. وعند تكاملها (ERP) تتشارك البيانات مما يحسن التنسيق والسرعة واتخاذ القرار.',
    },
  },

  // ==================== LECTURE 8: Types of Information Systems ====================
  {
    id: '8.1',
    lecture: 8,
    type: 'mcq',
    prompt: {
      en: 'TPS stands for:',
      ar: 'اختصار TPS يعني:',
    },
    options: [
      { key: 'a', en: 'Transaction Processing System', ar: 'نظام معالجة المعاملات' },
      { key: 'b', en: 'Total Product System', ar: 'نظام المنتج الكلي' },
      { key: 'c', en: 'Technical Programming Software', ar: 'برمجيات البرمجة الفنية' },
      { key: 'd', en: 'Time Planning Schedule', ar: 'جدول تخطيط الوقت' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Transaction Processing System. TPS records daily transactions such as sales.',
      ar: 'الإجابة: أ) نظام معالجة المعاملات. يسجل TPS المعاملات اليومية مثل المبيعات.',
    },
  },
  {
    id: '8.2',
    lecture: 8,
    type: 'mcq',
    prompt: {
      en: 'Which system gives top executives summarized, strategic information?',
      ar: 'أي نظام يعطي كبار التنفيذيين معلومات استراتيجية ملخصة؟',
    },
    options: [
      { key: 'a', en: 'TPS', ar: 'TPS' },
      { key: 'b', en: 'MIS', ar: 'MIS' },
      { key: 'c', en: 'DSS', ar: 'DSS' },
      { key: 'd', en: 'ESS', ar: 'ESS' },
    ],
    correctOption: 'd',
    answer: {
      en: 'Answer: d) ESS. ESS serves senior management at the strategic level.',
      ar: 'الإجابة: د) ESS. يخدم الإدارة العليا على المستوى الاستراتيجي.',
    },
  },
  {
    id: '8.3',
    lecture: 8,
    type: 'mcq',
    prompt: {
      en: 'Which system provides routine summary reports to middle managers?',
      ar: 'أي نظام يقدم تقارير ملخصة دورية للإدارة الوسطى؟',
    },
    options: [
      { key: 'a', en: 'MIS', ar: 'MIS' },
      { key: 'b', en: 'TPS', ar: 'TPS' },
      { key: 'c', en: 'Operating system', ar: 'نظام التشغيل' },
      { key: 'd', en: 'Browser', ar: 'المتصفح' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) MIS. MIS turns TPS data into management reports.',
      ar: 'الإجابة: أ) MIS. يحول MIS بيانات TPS إلى تقارير إدارية.',
    },
  },
  {
    id: '8.4',
    lecture: 8,
    type: 'mcq',
    prompt: {
      en: 'A system that uses models and "what-if" analysis to support semi-structured decisions is a:',
      ar: 'نظام يستخدم النماذج وتحليل "ماذا لو" لدعم القرارات شبه المهيكلة هو:',
    },
    options: [
      { key: 'a', en: 'TPS', ar: 'TPS' },
      { key: 'b', en: 'DSS', ar: 'DSS' },
      { key: 'c', en: 'Word processor', ar: 'معالج نصوص' },
      { key: 'd', en: 'Database file', ar: 'ملف قاعدة بيانات' },
    ],
    correctOption: 'b',
    answer: {
      en: 'Answer: b) DSS. DSS supports analysis and decisions.',
      ar: 'الإجابة: ب) DSS. يدعم التحليل واتخاذ القرار.',
    },
  },
  {
    id: '8.5',
    lecture: 8,
    type: 'tf',
    prompt: {
      en: "A cashier's sales system at a supermarket is an example of a TPS.",
      ar: 'نظام الكاشير في السوبر ماركت مثال على TPS.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '8.6',
    lecture: 8,
    type: 'tf',
    prompt: {
      en: 'TPS is mainly used by top executives for long-term planning.',
      ar: 'TPS يستخدمه كبار التنفيذيين أساساً للتخطيط طويل الأجل.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. TPS serves operational staff by recording daily transactions; ESS serves top executives.',
      ar: 'خطأ. TPS يخدم المستوى التشغيلي بتسجيل المعاملات اليومية، أما ESS فيخدم كبار التنفيذيين.',
    },
  },
  {
    id: '8.7',
    lecture: 8,
    type: 'tf',
    prompt: {
      en: 'The output of a TPS is often the input to an MIS.',
      ar: 'مخرجات TPS غالباً تكون مدخلات لنظام MIS.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '8.8',
    lecture: 8,
    type: 'short',
    prompt: {
      en: 'Write the full names of TPS, MIS, DSS and ESS.',
      ar: 'اكتب الأسماء الكاملة لـ TPS وMIS وDSS وESS.',
    },
    answer: {
      en: 'TPS: Transaction Processing System; MIS: Management Information System; DSS: Decision Support System; ESS: Executive Support System.',
      ar: 'TPS: نظام معالجة المعاملات؛ MIS: نظام المعلومات الإدارية؛ DSS: نظام دعم القرار؛ ESS: نظام دعم التنفيذيين.',
    },
  },
  {
    id: '8.9',
    lecture: 8,
    type: 'short',
    prompt: {
      en: 'Match each system with its main user level.',
      ar: 'حدد المستوى الإداري الأساسي لمستخدم كل نظام.',
    },
    answer: {
      en: 'TPS: operational staff. MIS: middle management. DSS: middle management and analysts. ESS: senior (top) management.',
      ar: 'TPS: العاملون التشغيليون. MIS: الإدارة الوسطى. DSS: الإدارة الوسطى والمحللون. ESS: الإدارة العليا.',
    },
  },
  {
    id: '8.10',
    lecture: 8,
    type: 'short',
    prompt: {
      en: 'Give one organizational example for each of TPS, MIS, DSS and ESS.',
      ar: 'أعط مثالاً مؤسسياً لكل من TPS وMIS وDSS وESS.',
    },
    answer: {
      en: 'TPS: bank deposits; MIS: monthly sales report; DSS: choosing the best delivery routes; ESS: dashboard of company-wide performance and market trends.',
      ar: 'TPS: إيداعات البنك؛ MIS: تقرير المبيعات الشهري؛ DSS: اختيار أفضل مسارات التوصيل؛ ESS: لوحة مؤشرات أداء الشركة واتجاهات السوق.',
    },
  },
  {
    id: '8.11',
    lecture: 8,
    type: 'essay',
    prompt: {
      en: 'Compare TPS, MIS, DSS and ESS in terms of users, purpose, inputs and outputs, with an example for each.',
      ar: 'قارن بين TPS وMIS وDSS وESS من حيث المستخدمين والغرض والمدخلات والمخرجات مع مثال لكل منها.',
    },
    answer: {
      en: 'TPS: operational staff; records and processes daily transactions; input = raw transaction data; output = updated records and receipts; e.g. point of sale. MIS: middle managers; monitors and controls performance; input = TPS data; output = routine summary and exception reports; e.g. monthly sales report. DSS: managers and analysts; supports non-routine, semi-structured decisions; input = internal and external data plus models; output = analyses and what-if results; e.g. pricing simulation. ESS: senior executives; strategic planning; input = summarized internal and external data; output = dashboards and trends; e.g. company performance dashboard.',
      ar: 'TPS: العاملون التشغيليون؛ يسجل ويعالج المعاملات اليومية؛ المدخلات بيانات المعاملات الخام؛ المخرجات سجلات محدثة وإيصالات؛ مثل نقطة البيع. MIS: الإدارة الوسطى؛ يراقب الأداء ويتحكم فيه؛ المدخلات بيانات TPS؛ المخرجات تقارير ملخصة وتقارير استثناءات؛ مثل تقرير المبيعات الشهري. DSS: المديرون والمحللون؛ يدعم القرارات غير الروتينية وشبه المهيكلة؛ المدخلات بيانات داخلية وخارجية ونماذج؛ المخرجات تحليلات ونتائج ماذا لو؛ مثل محاكاة التسعير. ESS: كبار التنفيذيين؛ للتخطيط الاستراتيجي؛ المدخلات بيانات داخلية وخارجية ملخصة؛ المخرجات لوحات مؤشرات واتجاهات؛ مثل لوحة أداء الشركة.',
    },
  },

  // ==================== LECTURE 9: E-Business and Modern Technologies ====================
  {
    id: '9.1',
    lecture: 9,
    type: 'mcq',
    prompt: {
      en: 'E-commerce means:',
      ar: 'التجارة الإلكترونية تعني:',
    },
    options: [
      { key: 'a', en: 'Buying and selling goods and services over the Internet', ar: 'بيع وشراء السلع والخدمات عبر الإنترنت' },
      { key: 'b', en: 'Repairing computers', ar: 'إصلاح الحاسبات' },
      { key: 'c', en: 'Printing documents', ar: 'طباعة المستندات' },
      { key: 'd', en: 'Designing networks only', ar: 'تصميم الشبكات فقط' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Buying and selling goods and services over the Internet. E-commerce is trading online.',
      ar: 'الإجابة: أ) بيع وشراء السلع والخدمات عبر الإنترنت. التجارة الإلكترونية هي التبادل التجاري عبر الإنترنت.',
    },
  },
  {
    id: '9.2',
    lecture: 9,
    type: 'mcq',
    prompt: {
      en: 'Using remote servers on the Internet to store and process data instead of a local computer is:',
      ar: 'استخدام خوادم بعيدة عبر الإنترنت لتخزين ومعالجة البيانات بدلاً من الحاسب المحلي هو:',
    },
    options: [
      { key: 'a', en: 'Cloud computing', ar: 'الحوسبة السحابية' },
      { key: 'b', en: 'Offline computing', ar: 'الحوسبة غير المتصلة' },
      { key: 'c', en: 'Word processing', ar: 'معالجة النصوص' },
      { key: 'd', en: 'Spooling', ar: 'التخزين المؤقت للطباعة' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Cloud computing. Cloud computing delivers services over the Internet.',
      ar: 'الإجابة: أ) الحوسبة السحابية. الحوسبة السحابية تقدم الخدمات عبر الإنترنت.',
    },
  },
  {
    id: '9.3',
    lecture: 9,
    type: 'mcq',
    prompt: {
      en: 'IoT refers to:',
      ar: 'إنترنت الأشياء IoT يشير إلى:',
    },
    options: [
      {
        key: 'a',
        en: 'Everyday physical objects connected to the Internet that collect and exchange data',
        ar: 'أجسام مادية يومية متصلة بالإنترنت تجمع البيانات وتتبادلها',
      },
      { key: 'b', en: 'Internet of Texts', ar: 'إنترنت النصوص' },
      { key: 'c', en: 'Input of Tables', ar: 'إدخال الجداول' },
      { key: 'd', en: 'A programming language', ar: 'لغة برمجة' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Everyday physical objects connected to the Internet that collect and exchange data. Examples: smart watches, smart homes.',
      ar: 'الإجابة: أ) أجسام مادية يومية متصلة بالإنترنت تجمع البيانات وتتبادلها. أمثلة: الساعات الذكية والمنازل الذكية.',
    },
  },
  {
    id: '9.4',
    lecture: 9,
    type: 'mcq',
    prompt: {
      en: 'Big Data is characterized mainly by:',
      ar: 'تتميز البيانات الضخمة أساساً بـ:',
    },
    options: [
      { key: 'a', en: 'Volume, velocity and variety', ar: 'الحجم والسرعة والتنوع' },
      { key: 'b', en: 'Small size only', ar: 'الحجم الصغير فقط' },
      { key: 'c', en: 'Paper format', ar: 'الشكل الورقي' },
      { key: 'd', en: 'Single source only', ar: 'مصدر واحد فقط' },
    ],
    correctOption: 'a',
    answer: {
      en: 'Answer: a) Volume, velocity and variety. The "3 Vs" describe big data.',
      ar: 'الإجابة: أ) الحجم والسرعة والتنوع. تصف الـ "3 V" البيانات الضخمة.',
    },
  },
  {
    id: '9.5',
    lecture: 9,
    type: 'tf',
    prompt: {
      en: 'B2C e-commerce is selling from a business to individual consumers.',
      ar: 'B2C هو بيع من شركة إلى المستهلكين الأفراد.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '9.6',
    lecture: 9,
    type: 'tf',
    prompt: {
      en: 'Artificial intelligence means machines can only follow fixed instructions and never learn.',
      ar: 'الذكاء الاصطناعي يعني أن الآلات تتبع تعليمات ثابتة ولا تتعلم أبداً.',
    },
    correctBoolean: false,
    answer: {
      en: 'False. AI systems can learn from data, recognize patterns and make decisions (machine learning).',
      ar: 'خطأ. أنظمة الذكاء الاصطناعي تتعلم من البيانات وتتعرف على الأنماط وتتخذ قرارات (تعلم الآلة).',
    },
  },
  {
    id: '9.7',
    lecture: 9,
    type: 'tf',
    prompt: {
      en: 'Cloud computing lets users access data and applications from anywhere with an Internet connection.',
      ar: 'الحوسبة السحابية تتيح الوصول للبيانات والتطبيقات من أي مكان بوجود إنترنت.',
    },
    correctBoolean: true,
    answer: { en: 'True.', ar: 'صح.' },
  },
  {
    id: '9.8',
    lecture: 9,
    type: 'short',
    prompt: {
      en: 'Define e-business and e-commerce and state the difference.',
      ar: 'عرّف الأعمال الإلكترونية والتجارة الإلكترونية واذكر الفرق.',
    },
    answer: {
      en: 'E-commerce is buying and selling online. E-business is broader: all business activities done electronically, including e-commerce, online customer service, supply-chain and internal processes.',
      ar: 'التجارة الإلكترونية هي البيع والشراء عبر الإنترنت. الأعمال الإلكترونية أشمل: كل الأنشطة التجارية المنفذة إلكترونياً ومنها التجارة الإلكترونية وخدمة العملاء وسلسلة الإمداد والعمليات الداخلية.',
    },
  },
  {
    id: '9.9',
    lecture: 9,
    type: 'short',
    prompt: {
      en: 'List three benefits of cloud computing.',
      ar: 'اذكر ثلاث فوائد للحوسبة السحابية.',
    },
    answer: {
      en: 'Lower infrastructure cost, scalability, access from anywhere, automatic backup and updates, easy collaboration (any three).',
      ar: 'تكلفة بنية تحتية أقل، قابلية التوسيع، الوصول من أي مكان، نسخ احتياطي وتحديثات تلقائية، تعاون أسهل (أي ثلاث).',
    },
  },
  {
    id: '9.10',
    lecture: 9,
    type: 'short',
    prompt: {
      en: 'Give one business application each of AI, IoT and Big Data.',
      ar: 'أعط تطبيقاً تجارياً لكل من الذكاء الاصطناعي وإنترنت الأشياء والبيانات الضخمة.',
    },
    answer: {
      en: 'AI: chatbots for customer service. IoT: sensors tracking shipments and stock. Big Data: analyzing customer purchases to predict demand.',
      ar: 'الذكاء الاصطناعي: روبوتات الدردشة لخدمة العملاء. IoT: حساسات لتتبع الشحنات والمخزون. البيانات الضخمة: تحليل مشتريات العملاء للتنبؤ بالطلب.',
    },
  },
  {
    id: '9.11',
    lecture: 9,
    type: 'essay',
    prompt: {
      en: 'Discuss how e-business and modern technologies (cloud computing, AI, IoT and Big Data) are changing the way organizations work, with examples, benefits and challenges.',
      ar: 'ناقش كيف تغير الأعمال الإلكترونية والتقنيات الحديثة (الحوسبة السحابية والذكاء الاصطناعي وإنترنت الأشياء والبيانات الضخمة) طريقة عمل المؤسسات مع أمثلة وفوائد وتحديات.',
    },
    answer: {
      en: 'E-business moves sales, payments, service and supply chains online (e.g. online stores, e-payment). Cloud computing offers scalable storage and software on demand. AI automates tasks and improves decisions (chatbots, recommendations, fraud detection). IoT connects sensors and devices to monitor assets in real time (smart meters, fleet tracking). Big Data analytics finds patterns in huge, fast, varied data to understand customers and predict demand. Benefits: lower cost, speed, personalization, new markets. Challenges: security and privacy, cost of skills and transition, dependence on connectivity, ethical and legal issues.',
      ar: 'تنقل الأعمال الإلكترونية المبيعات والمدفوعات والخدمة وسلاسل الإمداد إلى الإنترنت (مثل المتاجر الإلكترونية والدفع الإلكتروني). توفر الحوسبة السحابية تخزيناً وبرمجيات قابلة للتوسع عند الطلب. يؤتمت الذكاء الاصطناعي المهام ويحسن القرارات (روبوتات الدردشة والتوصيات وكشف الاحتيال). يربط IoT الحساسات والأجهزة لمراقبة الأصول لحظياً (العدادات الذكية وتتبع الأسطول). وتكشف تحليلات البيانات الضخمة الأنماط في بيانات ضخمة وسريعة ومتنوعة لفهم العملاء والتنبؤ بالطلب. الفوائد: تكلفة أقل وسرعة وتخصيص وأسواق جديدة. التحديات: الأمان والخصوصية وتكلفة المهارات والتحول والاعتماد على الاتصال والقضايا الأخلاقية والقانونية.',
    },
  },
];
