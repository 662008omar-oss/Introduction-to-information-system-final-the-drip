import { BankQuestion, LectureMeta } from '../types';
import { LECTURES_1_TO_5 } from './lectures1to5';
import { LECTURES_6_TO_9 } from './lectures6to9';

export const LECTURES_META: LectureMeta[] = [
  {
    number: 1,
    title: { en: 'Introduction to Information Systems', ar: 'مقدمة في نظم المعلومات' },
    shortTitle: { en: 'Intro to IS', ar: 'مقدمة نظم' },
    focus: { en: 'Data, Information, Knowledge, Goals', ar: 'البيانات، المعلومات، المعرفة' },
    accentColor: '#6366F1',
  },
  {
    number: 2,
    title: { en: 'Components of Information Systems', ar: 'مكونات نظم المعلومات' },
    shortTitle: { en: '6 Components', ar: 'المكونات الستة' },
    focus: { en: 'HW, SW, Data, People, Procedures, Net', ar: 'الأجهزة، البرمجيات، الأفراد، الإجراءات' },
    accentColor: '#22D3EE',
  },
  {
    number: 3,
    title: { en: 'Computer Hardware', ar: 'مكونات الحاسب (الأجهزة)' },
    shortTitle: { en: 'Hardware', ar: 'الأجهزة' },
    focus: { en: 'CPU, RAM, ROM, I/O, Storage', ar: 'المعالج، الذاكرة، الإدخال والإخراج' },
    accentColor: '#3B82F6',
  },
  {
    number: 4,
    title: { en: 'Computer Software', ar: 'برمجيات الحاسب' },
    shortTitle: { en: 'Software', ar: 'البرمجيات' },
    focus: { en: 'OS, Utilities, Applications, Open-Source', ar: 'نظام التشغيل، التطبيقات، الخدمات' },
    accentColor: '#8B5CF6',
  },
  {
    number: 5,
    title: { en: 'Data, Databases and DBMS', ar: 'البيانات وقواعد البيانات ونظم إدارتها' },
    shortTitle: { en: 'Databases & DBMS', ar: 'قواعد البيانات' },
    focus: { en: 'Tables, Records, Fields, Keys, SQL', ar: 'الجداول، السجلات، الحقول، المفاتيح' },
    accentColor: '#10B981',
  },
  {
    number: 6,
    title: { en: 'Computer Networks and Internet', ar: 'شبكات الحاسب والإنترنت' },
    shortTitle: { en: 'Networks', ar: 'الشبكات' },
    focus: { en: 'LAN, WAN, Router, Switch, Fiber', ar: 'LAN، WAN، الراوتر، السويتش' },
    accentColor: '#06B6D4',
  },
  {
    number: 7,
    title: { en: 'Information Systems in Business', ar: 'نظم المعلومات في الأعمال' },
    shortTitle: { en: 'IS in Business', ar: 'نظم الأعمال' },
    focus: { en: 'Accounting, Finance, HR, Marketing, ERP', ar: 'المحاسبة، التمويل، الموارد البشرية، ERP' },
    accentColor: '#F59E0B',
  },
  {
    number: 8,
    title: { en: 'Types of Information Systems', ar: 'أنواع نظم المعلومات' },
    shortTitle: { en: 'Types of IS', ar: 'أنواع النظم' },
    focus: { en: 'TPS, MIS, DSS, ESS Hierarchy', ar: 'هرمية TPS وMIS وDSS وESS' },
    accentColor: '#EC4899',
  },
  {
    number: 9,
    title: { en: 'E-Business and Modern Technologies', ar: 'الأعمال الإلكترونية والتقنيات الحديثة' },
    shortTitle: { en: 'E-Business & AI', ar: 'الأعمال الإلكترونية' },
    focus: { en: 'Cloud, AI, IoT, Big Data, E-Commerce', ar: 'السحابة، الذكاء الاصطناعي، IoT، البيانات الضخمة' },
    accentColor: '#14B8A6',
  },
];

export const ALL_BANK_QUESTIONS: BankQuestion[] = [...LECTURES_1_TO_5, ...LECTURES_6_TO_9];
export const REFERENCE_PDF_URL =
  '/assets/aistudio/Information_Systems_Question_Bank_AR_EN-19222ce4_08ecb1d9.pdf';
