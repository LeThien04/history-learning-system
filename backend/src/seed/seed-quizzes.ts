import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource, In } from 'typeorm';
import { User } from '../entities/user.entity';
import { Topic } from '../entities/topic.entity';
import { Lesson } from '../entities/lesson.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { Badge } from '../entities/badge.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { LevelConfig } from '../entities/level-config.entity';

dotenv.config();

const RESET = process.argv.includes('--reset');
const QUESTIONS_PER_LESSON = 40;

type QuestionSeed = {
  questionText: string;
  correctAnswer: string;
  distractors: string[];
  explanation: string;
  xpReward?: number;
};

const fallbackWrongAnswers = [
  'Một nhận định không phù hợp với nội dung bài',
  'Một dữ kiện thuộc sự kiện lịch sử khác',
  'Một kết luận không được rút ra trong bài học',
  'Một diễn biến không gắn với bài học này',
  'Một thông tin không phản ánh đúng bối cảnh lịch sử',
];

function cleanText(value?: string | null) {
  return (value || '')
    .replace(/\*\*/g, '')
    .replace(/[#>*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSentences(value?: string | null) {
  return cleanText(value)
    .split(/(?<=[.!?。])\s+|\n+|;\s+/)
    .map((item) => item.replace(/^[-\d.)\s]+/, '').trim())
    .filter((item) => item.length >= 35 && !item.startsWith('http'));
}

function shortAnswer(value: string, max = 155) {
  const cleaned = cleanText(value);
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 1).trim()}…`;
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean).map((item) => item.trim()))];
}

function pickDistractors(correct: string, candidates: string[], count = 3) {
  const picked = unique(candidates).filter((item) => item !== correct).slice(0, count);
  for (const fallback of fallbackWrongAnswers) {
    if (picked.length >= count) break;
    if (fallback !== correct && !picked.includes(fallback)) picked.push(fallback);
  }
  return picked.slice(0, count);
}

function rotateAnswers(questionIndex: number, correctAnswer: string, distractors: string[]) {
  const options = [correctAnswer, ...distractors.slice(0, 3)];
  const correctIndex = questionIndex % 4;
  const [correct] = options.splice(0, 1);
  options.splice(correctIndex, 0, correct);
  return options.map((answerText) => ({
    answerText,
    isCorrect: answerText === correctAnswer,
  }));
}

function extractDates(value?: string | null) {
  return unique(cleanText(value).match(/\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{1,2}\/\d{4}\b|\b\d{4}\b/g) || []);
}

function extractFigureEntries(value?: string | null) {
  return (value || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('-'))
    .map((line) => {
      const cleaned = cleanText(line.replace(/^-+\s*/, ''));
      const [namePart, ...roleParts] = cleaned.split(':');
      const name = namePart.replace(/\(.+?\)/g, '').trim();
      const role = roleParts.join(':').trim();
      return { name, role };
    })
    .filter((item) => item.name && item.role.length >= 30);
}

function sectionQuestions({
  lessonTitle,
  label,
  questionPrefix,
  sentences,
  distractorPool,
  limit,
}: {
  lessonTitle: string;
  label: string;
  questionPrefix: string;
  sentences: string[];
  distractorPool: string[];
  limit: number;
}): QuestionSeed[] {
  return sentences.slice(0, limit).map((sentence, index) => {
    const correctAnswer = shortAnswer(sentence);
    return {
      questionText: `${questionPrefix} trong bài "${lessonTitle}"?`,
      correctAnswer,
      distractors: pickDistractors(correctAnswer, distractorPool.slice(index * 3).concat(distractorPool)),
      explanation: `Đáp án đúng thuộc phần ${label} của bài "${lessonTitle}".`,
    };
  });
}

function buildQuestionSeeds(lesson: Lesson, allLessons: Lesson[]): QuestionSeed[] {
  const otherLessons = allLessons.filter((item) => item.id !== lesson.id);
  const contextSentences = splitSentences(lesson.context);
  const developmentSentences = splitSentences(lesson.developments);
  const resultSentences = splitSentences(lesson.result);
  const significanceSentences = splitSentences(lesson.significance);
  const summarySentences = splitSentences(lesson.summary);
  const figureEntries = extractFigureEntries(lesson.figures);
  const allLessonSentences = unique([...summarySentences, ...contextSentences, ...developmentSentences, ...resultSentences, ...significanceSentences]);
  const otherSentences = unique(otherLessons.flatMap((item) => [item.summary, item.context, item.developments, item.result, item.significance].flatMap(splitSentences)).map((item) => shortAnswer(item)));
  const intraLessonDistractors = unique(
    [...contextSentences, ...developmentSentences, ...resultSentences, ...significanceSentences]
      .map((item) => shortAnswer(item))
      .concat(otherSentences),
  );

  const seeds: QuestionSeed[] = [];

  seeds.push(
    ...sectionQuestions({
      lessonTitle: lesson.title,
      label: 'khái quát',
      questionPrefix: 'Đâu là nhận định khái quát đúng',
      sentences: summarySentences,
      distractorPool: intraLessonDistractors,
      limit: 3,
    }),
  );

  seeds.push(
    ...sectionQuestions({
      lessonTitle: lesson.title,
      label: 'bối cảnh',
      questionPrefix: 'Đâu là yếu tố bối cảnh được nêu',
      sentences: contextSentences,
      distractorPool: [...developmentSentences, ...resultSentences, ...significanceSentences, ...otherSentences].map((item) => shortAnswer(item)),
      limit: 8,
    }),
  );

  seeds.push(
    ...sectionQuestions({
      lessonTitle: lesson.title,
      label: 'diễn biến',
      questionPrefix: 'Đâu là diễn biến đúng được nêu',
      sentences: developmentSentences,
      distractorPool: [...contextSentences, ...resultSentences, ...significanceSentences, ...otherSentences].map((item) => shortAnswer(item)),
      limit: 12,
    }),
  );

  seeds.push(
    ...sectionQuestions({
      lessonTitle: lesson.title,
      label: 'kết quả',
      questionPrefix: 'Đâu là kết quả đúng',
      sentences: resultSentences,
      distractorPool: [...contextSentences, ...developmentSentences, ...significanceSentences, ...otherSentences].map((item) => shortAnswer(item)),
      limit: 7,
    }),
  );

  seeds.push(
    ...sectionQuestions({
      lessonTitle: lesson.title,
      label: 'ý nghĩa',
      questionPrefix: 'Đâu là ý nghĩa lịch sử đúng',
      sentences: significanceSentences,
      distractorPool: [...contextSentences, ...developmentSentences, ...resultSentences, ...otherSentences].map((item) => shortAnswer(item)),
      limit: 6,
    }),
  );

  const dateDistractors = unique(otherLessons.flatMap((item) => [item.context, item.developments, item.result, item.significance].flatMap(extractDates)));
  const dateQuestions = allLessonSentences
    .map((sentence) => ({ sentence, dates: extractDates(sentence) }))
    .filter((item) => item.dates.length > 0)
    .slice(0, 4)
    .map((item) => {
      const correctAnswer = item.dates[0];
      return {
        questionText: `Mốc thời gian nào gắn với dữ kiện sau trong bài "${lesson.title}": "${shortAnswer(item.sentence, 115)}"?`,
        correctAnswer,
        distractors: pickDistractors(correctAnswer, dateDistractors),
        explanation: `Mốc ${correctAnswer} xuất hiện trực tiếp trong dữ kiện được nêu của bài.`,
      };
    });
  seeds.push(...dateQuestions);

  const otherFigureNames = unique(otherLessons.flatMap((item) => extractFigureEntries(item.figures).map((figure) => figure.name)));
  const figureQuestions = figureEntries.slice(0, 5).map((figure) => ({
    questionText: `Nhân vật nào trong bài "${lesson.title}" được mô tả với vai trò sau: "${shortAnswer(figure.role, 125)}"?`,
    correctAnswer: figure.name,
    distractors: pickDistractors(figure.name, otherFigureNames),
    explanation: `${figure.name} là nhân vật được bài học mô tả với vai trò trên.`,
  }));
  seeds.push(...figureQuestions);

  const allSeeds = uniqueQuestionSeeds(seeds);
  while (allSeeds.length < QUESTIONS_PER_LESSON) {
    const index = allSeeds.length + 1;
    const source = allLessonSentences[index % Math.max(allLessonSentences.length, 1)] || cleanText(lesson.content);
    const correctAnswer = shortAnswer(source);
    allSeeds.push({
      questionText: `Câu ${index}: Theo nội dung bài "${lesson.title}", nhận định nào là đúng?`,
      correctAnswer,
      distractors: pickDistractors(correctAnswer, intraLessonDistractors),
      explanation: `Đáp án đúng được lấy từ nội dung kiến thức của bài "${lesson.title}".`,
    });
  }

  return allSeeds.slice(0, QUESTIONS_PER_LESSON);
}

function uniqueQuestionSeeds(seeds: QuestionSeed[]) {
  const seen = new Set<string>();
  return seeds.filter((seed) => {
    const key = `${seed.questionText}::${seed.correctAnswer}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return seed.correctAnswer.length >= 10 && seed.distractors.length >= 3;
  });
}

async function run() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.DATABASE_PORT || '3306'),
    username: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'vietnam_history',
    entities: [User, Topic, Lesson, LessonChunk, Quiz, Question, Answer, UserProgress, Badge, UserBadge, LevelConfig],
    synchronize: true,
    charset: 'utf8mb4',
  });

  await dataSource.initialize();
  const lessonRepo = dataSource.getRepository(Lesson);
  const quizRepo = dataSource.getRepository(Quiz);
  const questionRepo = dataSource.getRepository(Question);
  const answerRepo = dataSource.getRepository(Answer);

  const lessons = await lessonRepo.find({
    relations: ['topic'],
    order: { topicId: 'ASC', orderIndex: 'ASC' },
  });

  let createdQuizzes = 0;
  let createdQuestions = 0;
  let skippedLessons = 0;
  let resetQuestions = 0;

  for (const lesson of lessons) {
    let quiz = await quizRepo.findOne({
      where: { lessonId: lesson.id },
      relations: ['questions', 'questions.answers'],
    });

    if (!quiz) {
      quiz = await quizRepo.save(quizRepo.create({ lessonId: lesson.id, title: `Kiểm tra: ${lesson.title}` }));
      createdQuizzes++;
    }

    if (RESET && quiz.questions?.length) {
      const questionIds = quiz.questions.map((item) => item.id);
      await answerRepo.delete({ questionId: In(questionIds) });
      await questionRepo.delete({ id: In(questionIds) });
      resetQuestions += questionIds.length;
      quiz.questions = [];
    }

    const existingCount = quiz.questions?.length || 0;
    if (!RESET && existingCount >= QUESTIONS_PER_LESSON) {
      skippedLessons++;
      console.log(`[seed:quizzes] = Bỏ qua "${lesson.title}" vì đã có ${existingCount} câu hỏi.`);
      continue;
    }

    const seeds = buildQuestionSeeds(lesson, lessons).slice(existingCount, QUESTIONS_PER_LESSON);
    for (let i = 0; i < seeds.length; i++) {
      const seed = seeds[i];
      const orderIndex = existingCount + i + 1;
      const question = await questionRepo.save(
        questionRepo.create({
          quizId: quiz.id,
          questionText: seed.questionText,
          explanation: seed.explanation,
          orderIndex,
          xpReward: seed.xpReward ?? 10,
        }),
      );

      const answers = rotateAnswers(orderIndex, seed.correctAnswer, seed.distractors);
      await answerRepo.save(answers.map((answer) => answerRepo.create({ questionId: question.id, ...answer })));
      createdQuestions++;
    }

    console.log(`[seed:quizzes] + "${lesson.title}": thêm ${seeds.length} câu hỏi.`);
  }

  console.log(`[seed:quizzes] Tổng: tạo quiz ${createdQuizzes}, tạo câu hỏi ${createdQuestions}, reset câu hỏi ${resetQuestions}, bỏ qua ${skippedLessons} bài.`);
  console.log('        Dùng `npm run seed:quizzes -- --reset` để xóa câu hỏi quiz cũ rồi sinh lại.');

  await dataSource.destroy();
}

run().catch((err) => {
  console.error('[seed:quizzes] Lỗi:', err);
  process.exit(1);
});
