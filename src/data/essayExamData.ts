import { ALL_BANK_QUESTIONS, LECTURES_META } from './questionBankData';
import { BankQuestion, LectureMeta } from '../types';

export interface EssayExamModel {
  lecture: number;
  essayId: string; // e.g. '1.10', '2.11', ..., '9.11'
  meta: LectureMeta;
  mcqs: BankQuestion[];
  tfs: BankQuestion[];
  essay: BankQuestion;
}

export const ESSAY_EXAM_MODELS: EssayExamModel[] = LECTURES_META.map((meta) => {
  const lectureQuestions = ALL_BANK_QUESTIONS.filter((q) => q.lecture === meta.number);
  const mcqs = lectureQuestions.filter((q) => q.type === 'mcq');
  const tfs = lectureQuestions.filter((q) => q.type === 'tf');
  const essay = lectureQuestions.find((q) => q.type === 'essay');

  if (!essay) {
    throw new Error(`Missing essay question for lecture ${meta.number}`);
  }

  return {
    lecture: meta.number,
    essayId: essay.id,
    meta,
    mcqs,
    tfs,
    essay,
  };
});

export function getEssayModelByLecture(lecture: number): EssayExamModel {
  return ESSAY_EXAM_MODELS.find((m) => m.lecture === lecture) ?? ESSAY_EXAM_MODELS[0];
}

export function pickRandomExamPair(exclude?: [number, number]): [number, number] {
  const pool = ESSAY_EXAM_MODELS.map((m) => m.lecture);

  for (let attempt = 0; attempt < 24; attempt++) {
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const pair: [number, number] = [shuffled[0], shuffled[1]];
    if (
      !exclude ||
      !(
        (pair[0] === exclude[0] && pair[1] === exclude[1]) ||
        (pair[0] === exclude[1] && pair[1] === exclude[0])
      )
    ) {
      return pair;
    }
  }

  return exclude?.[0] === 1 && exclude?.[1] === 2 ? [3, 4] : [1, 2];
}
