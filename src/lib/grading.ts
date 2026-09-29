export interface GradedQuestionInput {
  questionId: string;
  correctAnswerIds: string[];
  submittedAnswerIds: string[];
}

export interface GradeResult {
  correctCount: number;
  wrongCount: number;
  totalCount: number;
  percent: number;
  perQuestion: { questionId: string; isCorrect: boolean }[];
}

function areSetsEqual(setA: Set<string>, setB: Set<string>): boolean {
  if (setA.size !== setB.size) {
    return false;
  }
  for (const item of setA) {
    if (!setB.has(item)) {
      return false;
    }
  }
  return true;
}

export function gradeTest(questions: GradedQuestionInput[]): GradeResult {
  if (questions.length === 0) {
    return {
      correctCount: 0,
      wrongCount: 0,
      totalCount: 0,
      percent: 0,
      perQuestion: [],
    };
  }

  let correctCount = 0;
  let wrongCount = 0;
  const perQuestion: { questionId: string; isCorrect: boolean }[] = [];

  for (const question of questions) {
    const correctSet = new Set(question.correctAnswerIds);
    const submittedSet = new Set(question.submittedAnswerIds);
    const isCorrect = areSetsEqual(correctSet, submittedSet);

    if (isCorrect) {
      correctCount++;
    } else {
      wrongCount++;
    }

    perQuestion.push({
      questionId: question.questionId,
      isCorrect,
    });
  }

  const totalCount = questions.length;
  const percent = Math.round((correctCount / totalCount) * 100);

  return {
    correctCount,
    wrongCount,
    totalCount,
    percent,
    perQuestion,
  };
}
