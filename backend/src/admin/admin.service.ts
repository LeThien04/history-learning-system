import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { Lesson } from '../entities/lesson.entity';
import { Topic } from '../entities/topic.entity';
import { Quiz } from '../entities/quiz.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { User } from '../entities/user.entity';
import { UserProgress } from '../entities/user-progress.entity';
import { UserBadge } from '../entities/user-badge.entity';
import { Badge } from '../entities/badge.entity';
import { LevelConfig } from '../entities/level-config.entity';
import { QuizAttempt } from '../entities/quiz-attempt.entity';
import { XpTransaction } from '../entities/xp-transaction.entity';
import { Exam } from '../entities/exam.entity';
import { ExamAttempt } from '../entities/exam-attempt.entity';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { GamificationService } from '../gamification/gamification.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Lesson) private lessonRepo: Repository<Lesson>,
    @InjectRepository(Topic) private topicRepo: Repository<Topic>,
    @InjectRepository(Quiz) private quizRepo: Repository<Quiz>,
    @InjectRepository(Question) private questionRepo: Repository<Question>,
    @InjectRepository(Answer) private answerRepo: Repository<Answer>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(UserProgress) private progressRepo: Repository<UserProgress>,
    @InjectRepository(UserBadge) private userBadgeRepo: Repository<UserBadge>,
    @InjectRepository(Badge) private badgeRepo: Repository<Badge>,
    @InjectRepository(LevelConfig) private levelConfigRepo: Repository<LevelConfig>,
    @InjectRepository(QuizAttempt) private attemptRepo: Repository<QuizAttempt>,
    @InjectRepository(XpTransaction) private xpTransactionRepo: Repository<XpTransaction>,
    @InjectRepository(Exam) private examRepo: Repository<Exam>,
    @InjectRepository(ExamAttempt) private examAttemptRepo: Repository<ExamAttempt>,
    @InjectRepository(LessonChunk) private chunkRepo: Repository<LessonChunk>,
    private gamificationService: GamificationService,
    private configService: ConfigService,
  ) {}

  async getStats() {
    const [
      totalUsers,
      totalLessons,
      totalTopics,
      totalQuizzes,
      totalQuestions,
      totalQuizSubmissions,
      totalExams,
      activeExams,
      totalExamSubmissions,
      completedLessons,
      completedQuizzes,
      users,
      quizAttempts,
      examAttempts,
      xpTransactions,
      levelConfigs,
      totalBadges,
      totalEarnedBadges,
    ] = await Promise.all([
      this.userRepo.count(),
      this.lessonRepo.count(),
      this.topicRepo.count(),
      this.quizRepo.count(),
      this.questionRepo.count(),
      this.attemptRepo.count(),
      this.examRepo.count(),
      this.examRepo.count({ where: { isActive: true } }),
      this.examAttemptRepo.count(),
      this.progressRepo.count({ where: { isCompleted: true } }),
      this.progressRepo.count({ where: { quizCompleted: true } }),
      this.userRepo.find({ select: ['xp', 'level'] }),
      this.attemptRepo.find({ select: ['score', 'xpEarned'] }),
      this.examAttemptRepo.find({ select: ['score', 'xpEarned', 'isValid'] }),
      this.xpTransactionRepo.find({ select: ['amount'] }),
      this.levelConfigRepo.find({ order: { level: 'DESC' }, take: 1 }),
      this.badgeRepo.count(),
      this.userBadgeRepo.count(),
    ]);

    const totalXpAwarded = users.reduce((sum, u) => sum + u.xp, 0);
    const totalXpTransactions = xpTransactions.reduce((sum, item) => sum + item.amount, 0);
    const averageUserXp = totalUsers ? Math.round(totalXpAwarded / totalUsers) : 0;
    const averageQuizScore = quizAttempts.length ? Math.round(quizAttempts.reduce((sum, item) => sum + item.score, 0) / quizAttempts.length) : null;
    const averageExamScore = examAttempts.length ? Math.round(examAttempts.reduce((sum, item) => sum + item.score, 0) / examAttempts.length) : null;
    const validExamSubmissions = examAttempts.filter((item) => item.isValid).length;
    const maxLevel = levelConfigs[0]?.level || Math.max(1, ...users.map((item) => item.level || 1));

    return {
      totalUsers,
      totalLessons,
      totalTopics,
      totalQuizzes,
      totalQuestions,
      totalQuizSubmissions,
      totalExams,
      activeExams,
      totalExamSubmissions,
      validExamSubmissions,
      completedLessons,
      completedQuizzes,
      totalXpAwarded,
      totalXpTransactions,
      averageUserXp,
      averageQuizScore,
      averageExamScore,
      maxLevel,
      totalBadges,
      totalEarnedBadges,
    };
  }

  private sanitizeUser(user: User) {
    const { password: _password, ...safe } = user;
    return safe;
  }

  getUsers() {
    return this.userRepo.find({
      select: ['id', 'username', 'email', 'role', 'xp', 'level', 'createdAt', 'updatedAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async createUser(data: { username: string; email: string; password: string; role?: string; xp?: number; level?: number }) {
    const exists = await this.userRepo.findOne({ where: [{ email: data.email }, { username: data.username }] });
    if (exists) throw new ConflictException('Email hoặc tên người dùng đã tồn tại');
    if (!data.password || data.password.length < 6) throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự');

    const user = this.userRepo.create({
      username: data.username,
      email: data.email,
      password: await bcrypt.hash(data.password, 10),
      role: data.role || 'user',
      xp: Number(data.xp || 0),
      level: Number(data.level || 1),
    });
    const saved = await this.userRepo.save(user);
    await this.gamificationService.checkAndAwardBadges(saved.id);
    return this.sanitizeUser(saved);
  }

  async updateUser(id: number, data: { username?: string; email?: string; role?: string; xp?: number; level?: number; password?: string }) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');

    if (data.email || data.username) {
      const duplicate = await this.userRepo
        .createQueryBuilder('user')
        .where('(user.email = :email OR user.username = :username)', {
          email: data.email || user.email,
          username: data.username || user.username,
        })
        .andWhere('user.id != :id', { id })
        .getOne();
      if (duplicate) throw new ConflictException('Email hoặc tên người dùng đã tồn tại');
    }

    if (data.username !== undefined) user.username = data.username;
    if (data.email !== undefined) user.email = data.email;
    if (data.role !== undefined) user.role = data.role;
    if (data.xp !== undefined) user.xp = Number(data.xp);
    if (data.level !== undefined) user.level = Number(data.level);
    else if (data.xp !== undefined) user.level = await this.gamificationService.calculateLevel(user.xp);
    if (data.password) {
      if (data.password.length < 6) throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự');
      user.password = await bcrypt.hash(data.password, 10);
    }

    const saved = await this.userRepo.save(user);
    await this.gamificationService.checkAndAwardBadges(saved.id);
    return this.sanitizeUser(saved);
  }

  async deleteUser(id: number, currentUserId: number) {
    if (id === currentUserId) throw new ForbiddenException('Không thể tự xóa tài khoản đang đăng nhập');
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');
    await this.progressRepo.delete({ userId: id });
    await this.userBadgeRepo.delete({ userId: id });
    await this.userRepo.delete(id);
    return { deleted: true };
  }

  getLessons() {
    return this.lessonRepo.find({ relations: ['topic'], order: { topicId: 'ASC', orderIndex: 'ASC' } });
  }

  private normalizeLessonData(data: Partial<Lesson>) {
    const linkImages = Array.isArray(data.linkImages) ? data.linkImages.filter(Boolean) : [];
    const linkVideos = Array.isArray(data.linkVideos) ? data.linkVideos.filter(Boolean) : [];
    return {
      ...data,
      xpReward: Number(data.xpReward ?? 10),
      linkImages,
      linkVideos,
      thumbnailUrl: data.thumbnailUrl || linkImages[0] || null,
    };
  }

  async createLesson(data: Partial<Lesson>) {
    const lesson = this.lessonRepo.create(this.normalizeLessonData(data));
    const saved = await this.lessonRepo.save(lesson);
    const quiz = this.quizRepo.create({ lessonId: saved.id, title: `Kiểm tra: ${saved.title}` });
    await this.quizRepo.save(quiz);
    return saved;
  }

  async updateLesson(id: number, data: any) {
    await this.lessonRepo.update(id, this.normalizeLessonData(data));
    return this.lessonRepo.findOne({ where: { id } });
  }

  deleteLesson(id: number) {
    return this.lessonRepo.delete(id);
  }

  async getQuestions(lessonId: number) {
    const quiz = await this.quizRepo.findOne({ where: { lessonId }, relations: ['questions', 'questions.answers'] });
    return quiz?.questions || [];
  }

  async getQuizAttempts(lessonId: number) {
    const attempts = await this.attemptRepo.find({
      where: { lessonId },
      relations: ['user'],
      order: { submittedAt: 'DESC' },
    });

    return attempts.map((attempt) => ({
      id: attempt.id,
      userId: attempt.userId,
      username: attempt.user?.username,
      email: attempt.user?.email,
      lessonId: attempt.lessonId,
      quizId: attempt.quizId,
      questionCount: attempt.questionCount,
      correctCount: attempt.correctCount,
      score: attempt.score,
      xpEarned: attempt.xpEarned,
      submittedAt: attempt.submittedAt,
    }));
  }

  async getXpHistory() {
    return this.xpTransactionRepo.find({
      relations: ['user', 'lesson', 'quizAttempt', 'examAttempt', 'examAttempt.exam'],
      order: { createdAt: 'DESC' },
    });
  }

  async getBadges() {
    const [badges, earnedRows] = await Promise.all([
      this.badgeRepo.find({ order: { conditionType: 'ASC', conditionValue: 'ASC', id: 'ASC' } }),
      this.userBadgeRepo
        .createQueryBuilder('userBadge')
        .select('userBadge.badgeId', 'badgeId')
        .addSelect('COUNT(userBadge.id)', 'earnedCount')
        .groupBy('userBadge.badgeId')
        .getRawMany(),
    ]);
    const earnedByBadge = earnedRows.reduce<Record<number, number>>((acc, row) => {
      acc[Number(row.badgeId)] = Number(row.earnedCount);
      return acc;
    }, {});
    return badges.map((badge) => ({ ...badge, earnedCount: earnedByBadge[badge.id] || 0 }));
  }

  async createBadge(data: Partial<Badge>) {
    const normalized = this.normalizeBadge(data);
    const saved = await this.badgeRepo.save(this.badgeRepo.create(normalized));
    await this.gamificationService.checkAndAwardBadgesForAllUsers();
    return this.getBadgeWithEarnedCount(saved.id);
  }

  async updateBadge(id: number, data: Partial<Badge>) {
    const badge = await this.badgeRepo.findOne({ where: { id } });
    if (!badge) throw new NotFoundException('Không tìm thấy thành tích');
    Object.assign(badge, this.normalizeBadge(data));
    const saved = await this.badgeRepo.save(badge);
    await this.gamificationService.checkAndAwardBadgesForAllUsers();
    return this.getBadgeWithEarnedCount(saved.id);
  }

  async deleteBadge(id: number) {
    await this.userBadgeRepo.delete({ badgeId: id });
    return this.badgeRepo.delete(id);
  }

  private normalizeBadge(data: Partial<Badge>) {
    if (!data.name?.trim()) throw new BadRequestException('Vui lòng nhập tên thành tích');
    if (!data.conditionType?.trim()) throw new BadRequestException('Vui lòng chọn điều kiện');
    const conditionValue = Number(data.conditionValue ?? 1);
    if (!Number.isFinite(conditionValue) || conditionValue < 0) throw new BadRequestException('Giá trị điều kiện không hợp lệ');
    return {
      name: data.name.trim(),
      description: data.description?.trim() || '',
      icon: data.icon?.trim() || '🏅',
      conditionType: data.conditionType.trim(),
      conditionValue,
    };
  }

  private async getBadgeWithEarnedCount(id: number) {
    const badge = await this.badgeRepo.findOne({ where: { id } });
    if (!badge) throw new NotFoundException('Không tìm thấy thành tích');
    const earnedCount = await this.userBadgeRepo.count({ where: { badgeId: id } });
    return { ...badge, earnedCount };
  }

  async createQuestion(data: { quizId?: number; lessonId?: number; questionText: string; explanation?: string; orderIndex?: number; xpReward?: number; answers: { answerText: string; isCorrect: boolean }[] }) {
    let quizId = data.quizId;
    if (data.lessonId) {
      let quiz = await this.quizRepo.findOne({ where: { lessonId: Number(data.lessonId) } });
      if (!quiz) {
        quiz = await this.quizRepo.save(this.quizRepo.create({ lessonId: Number(data.lessonId), title: 'Kiểm tra bài học' }));
      }
      quizId = quiz.id;
    }
    if (!quizId) throw new Error('Quiz not found');

    const question = await this.questionRepo.save(
      this.questionRepo.create({
        quizId,
        questionText: data.questionText,
        explanation: data.explanation,
        orderIndex: Number(data.orderIndex ?? 0),
        xpReward: Number(data.xpReward ?? 10),
      }),
    );
    for (const a of data.answers) {
      await this.answerRepo.save(this.answerRepo.create({ questionId: question.id, ...a }));
    }
    return this.questionRepo.findOne({ where: { id: question.id }, relations: ['answers'] });
  }

  async updateQuestion(id: number, data: any) {
    const { answers, ...questionData } = data;
    if (questionData.xpReward !== undefined) questionData.xpReward = Number(questionData.xpReward);
    if (questionData.orderIndex !== undefined) questionData.orderIndex = Number(questionData.orderIndex);
    await this.questionRepo.update(id, questionData);
    if (answers) {
      await this.answerRepo.delete({ questionId: id });
      for (const a of answers) {
        await this.answerRepo.save(this.answerRepo.create({ questionId: id, ...a }));
      }
    }
    return this.questionRepo.findOne({ where: { id }, relations: ['answers'] });
  }

  deleteQuestion(id: number) {
    return this.questionRepo.delete(id);
  }

  getTopics() {
    return this.topicRepo.find({ order: { orderIndex: 'ASC' } });
  }

  async getLevelConfigs() {
    await this.ensureDefaultLevels();
    return this.levelConfigRepo.find({ order: { level: 'ASC' } });
  }

  async createLevelConfig(data: Partial<LevelConfig>) {
    const level = Number(data.level);
    const minXp = Number(data.minXp);
    if (!level || level < 1) throw new BadRequestException('Cấp độ phải lớn hơn 0');
    if (!data.name) throw new BadRequestException('Vui lòng nhập tên cấp độ');
    if (Number.isNaN(minXp) || minXp < 0) throw new BadRequestException('XP tối thiểu không hợp lệ');

    const exists = await this.levelConfigRepo.findOne({ where: { level } });
    if (exists) throw new ConflictException('Cấp độ này đã tồn tại');
    return this.levelConfigRepo.save(this.levelConfigRepo.create({ level, name: data.name, minXp }));
  }

  async updateLevelConfig(id: number, data: Partial<LevelConfig>) {
    const config = await this.levelConfigRepo.findOne({ where: { id } });
    if (!config) throw new NotFoundException('Không tìm thấy cấu hình cấp độ');

    if (data.level !== undefined) config.level = Number(data.level);
    if (data.name !== undefined) config.name = data.name;
    if (data.minXp !== undefined) config.minXp = Number(data.minXp);
    return this.levelConfigRepo.save(config);
  }

  async deleteLevelConfig(id: number) {
    return this.levelConfigRepo.delete(id);
  }

  async getUserLearningProgress() {
    const [users, lessons, progress, attempts] = await Promise.all([
      this.userRepo.find({ select: ['id', 'username', 'email', 'role', 'xp', 'level'], order: { xp: 'DESC' } }),
      this.lessonRepo.find({ select: ['id', 'title', 'xpReward'] }),
      this.progressRepo.find({ relations: ['lesson'] }),
      this.attemptRepo.find({ select: ['userId', 'lessonId', 'score'] }),
    ]);
    const totalLessons = lessons.length;
    const bestScoreByUserLesson = attempts.reduce<Record<string, number>>((best, attempt) => {
      const key = `${attempt.userId}:${attempt.lessonId}`;
      best[key] = Math.max(best[key] ?? 0, attempt.score);
      return best;
    }, {});

    return users.map((user) => {
      const userProgress = progress.filter((item) => item.userId === user.id);
      const hydratedProgress = userProgress.map((item) => {
        const bestQuizScore = bestScoreByUserLesson[`${item.userId}:${item.lessonId}`];
        return {
          item,
          quizScore: bestQuizScore ?? item.quizScore,
          quizCompleted: item.quizCompleted || bestQuizScore !== undefined,
        };
      });
      const completedLessons = hydratedProgress.filter(({ item }) => item.isCompleted);
      const completedQuizzes = hydratedProgress.filter((item) => item.quizCompleted);
      const quizScores = completedQuizzes.map((item) => item.quizScore).filter((score) => score !== null && score !== undefined);
      const averageQuizScore = quizScores.length ? Math.round(quizScores.reduce((sum, score) => sum + score, 0) / quizScores.length) : null;

      return {
        user,
        totalLessons,
        completedLessons: completedLessons.length,
        completedQuizzes: completedQuizzes.length,
        progressPercent: totalLessons ? Math.round((completedLessons.length / totalLessons) * 100) : 0,
        averageQuizScore,
        lessons: hydratedProgress.map(({ item, quizScore, quizCompleted }) => ({
          lessonId: item.lessonId,
          lessonTitle: item.lesson?.title,
          lessonXpReward: item.lesson?.xpReward ?? 10,
          isCompleted: item.isCompleted,
          completedAt: item.completedAt,
          quizCompleted,
          quizScore,
          quizCompletedAt: item.quizCompletedAt,
        })),
      };
    });
  }

  private async ensureDefaultLevels() {
    const count = await this.levelConfigRepo.count();
    if (count > 0) return;

    await this.levelConfigRepo.save([
      { level: 1, name: 'Học sinh', minXp: 0 },
      { level: 2, name: 'Tập sự', minXp: 100 },
      { level: 3, name: 'Chiến sĩ', minXp: 250 },
      { level: 4, name: 'Cán bộ', minXp: 500 },
      { level: 5, name: 'Sử gia trẻ', minXp: 900 },
      { level: 6, name: 'Anh hùng', minXp: 1400 },
    ]);
  }

  async generateQuestions(
    lessonId: number,
    count: number = 5,
    additionalText?: string,
    urls?: string[],
  ) {
    const lesson = await this.lessonRepo.findOne({ where: { id: lessonId } });
    if (!lesson) throw new NotFoundException('Bài học không tìm thấy');

    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new BadRequestException('GEMINI_API_KEY chưa được cấu hình trong file .env');
    }

    const safeCount = Math.min(Math.max(Number(count) || 5, 1), 20);

    const stripHtml = (html: string) =>
      html
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/&[a-z#0-9]+;/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    // ── 1. Nội dung bài học (nguồn chính, tối đa 3000 ký tự) ──
    const lessonText = stripHtml(lesson.content || '').substring(0, 3000);
    const contextParts: string[] = [
      `=== Nội dung bài học: "${lesson.title}" (Năm ${lesson.year}, Giai đoạn ${lesson.period}) ===\n${lessonText}`,
    ];

    // ── 2. Tài liệu văn bản bổ sung (tối đa 2000 ký tự) ──
    if (additionalText?.trim()) {
      contextParts.push(
        `=== Tài liệu bổ sung (admin cung cấp) ===\n${additionalText.trim().substring(0, 2000)}`,
      );
    }

    // ── 3. Fetch nội dung từ các URL (tối đa 3 URL, 1000 ký tự mỗi URL) ──
    const safeUrls = (urls || []).filter((u) => u?.startsWith('http')).slice(0, 3);
    for (const url of safeUrls) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (compatible; HistoryBot/1.0)' },
        });
        clearTimeout(timeout);
        if (res.ok) {
          const html = await res.text();
          const text = stripHtml(html).substring(0, 1000);
          if (text.length > 80) {
            contextParts.push(`=== Tài liệu từ URL: ${url} ===\n${text}`);
          }
        }
      } catch {
        // Bỏ qua URL không truy cập được
      }
    }

    const fullContext = contextParts.join('\n\n');

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: `Bạn là chuyên gia tạo câu hỏi trắc nghiệm về lịch sử Việt Nam.
Nhiệm vụ: Tạo đúng ${safeCount} câu hỏi trắc nghiệm DỰA TRÊN các tài liệu được cung cấp.

Quy tắc bắt buộc:
- CHỈ tạo câu hỏi từ thông tin có trong tài liệu, không tự suy diễn
- Mỗi câu có ĐÚNG 4 đáp án, chỉ 1 đáp án đúng, 3 đáp án sai hợp lý (không quá lố bịch)
- Câu hỏi đa dạng: sự kiện, nhân vật, thời điểm, nguyên nhân, kết quả, ý nghĩa lịch sử
- Độ khó vừa phải, phù hợp học sinh THPT
- Giải thích rõ tại sao đáp án đúng, dẫn nguồn từ tài liệu nếu có thể
- Viết bằng tiếng Việt

Trả về JSON theo định dạng:
{
  "questions": [
    {
      "questionText": "Câu hỏi?",
      "explanation": "Giải thích ngắn gọn.",
      "answers": [
        {"answerText": "Đáp án A", "isCorrect": true},
        {"answerText": "Đáp án B", "isCorrect": false},
        {"answerText": "Đáp án C", "isCorrect": false},
        {"answerText": "Đáp án D", "isCorrect": false}
      ]
    }
  ]
}`,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const result = await model.generateContent(`Tài liệu tham khảo:\n\n${fullContext}`);

    let questions: any[] = [];
    try {
      const raw = result.response.text();
      const parsed = JSON.parse(raw);
      questions = Array.isArray(parsed.questions) ? parsed.questions : [];
    } catch {
      throw new BadRequestException('AI trả về dữ liệu không hợp lệ. Vui lòng thử lại.');
    }

    return questions.slice(0, safeCount).map((q: any, idx: number) => ({
      questionText: String(q.questionText || '').trim(),
      explanation: String(q.explanation || '').trim(),
      xpReward: 10,
      orderIndex: idx,
      answers: (Array.isArray(q.answers) ? q.answers : []).map((a: any) => ({
        answerText: String(a.answerText || '').trim(),
        isCorrect: Boolean(a.isCorrect),
      })),
    }));
  }

  // ── RAG chunk management ──────────────────────────────────────────────────

  async getChunkStats() {
    const total = await this.chunkRepo.count();
    const lessons = await this.lessonRepo.find({ select: ['id', 'title', 'year'] });
    const rows = await this.chunkRepo
      .createQueryBuilder('c')
      .select('c.lessonId', 'lessonId')
      .addSelect('COUNT(*)', 'count')
      .groupBy('c.lessonId')
      .getRawMany();
    const countMap = new Map(rows.map((r) => [Number(r.lessonId), Number(r.count)]));
    return {
      total,
      lessons: lessons.map((l) => ({ id: l.id, title: l.title, year: l.year, chunks: countMap.get(l.id) || 0 })),
    };
  }

  async rebuildChunks(lessonId?: number) {
    const lessons = lessonId
      ? await this.lessonRepo.find({ where: { id: lessonId } })
      : await this.lessonRepo.find();
    let totalChunks = 0;
    for (const lesson of lessons) {
      await this.chunkRepo.delete({ lessonId: lesson.id });
      const chunks = this.splitIntoChunks(lesson.content || '');
      for (let i = 0; i < chunks.length; i++) {
        await this.chunkRepo.save(
          this.chunkRepo.create({ lessonId: lesson.id, content: chunks[i].content, keywords: chunks[i].keywords, chunkIndex: i }),
        );
      }
      totalChunks += chunks.length;
    }
    return { lessons: lessons.length, totalChunks };
  }

  private splitIntoChunks(raw: string): { content: string; keywords: string }[] {
    if (!raw?.trim()) return [];
    const clean = (s: string) =>
      s.replace(/#{1,6}\s*/g, '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    let paragraphs = raw.split(/\n{2,}/).map(clean).filter((p) => p.length > 30 && p.split(/\s+/).length > 4);
    if (paragraphs.length === 0) {
      paragraphs = raw.split(/(?<=[.!?…])\s+/).map(clean).filter((s) => s.length > 20);
    }
    if (paragraphs.length === 0) return [{ content: clean(raw).substring(0, 400), keywords: this.extractKeywords(raw) }];

    const TARGET = 220;
    const chunks: string[] = [];
    let cur = '';
    let curWords = 0;
    for (const para of paragraphs) {
      const pw = para.split(/\s+/).length;
      if (curWords > 0 && curWords + pw > 300) {
        chunks.push(cur.trim());
        cur = para;
        curWords = pw;
      } else {
        cur = cur ? `${cur}\n\n${para}` : para;
        curWords += pw;
      }
    }
    if (cur.trim()) chunks.push(cur.trim());

    // Merge tiny tail into previous chunk
    if (chunks.length > 1 && chunks[chunks.length - 1].split(/\s+/).length < 50) {
      chunks[chunks.length - 2] += '\n\n' + chunks.pop()!;
    }

    // Ensure we hit TARGET words minimum per chunk; if overall content is short just keep all
    void TARGET;
    return chunks.slice(0, 6).map((c) => ({ content: c, keywords: this.extractKeywords(c) }));
  }

  private extractKeywords(text: string): string {
    const STOP = new Set([
      'những', 'được', 'trong', 'không', 'vẫn', 'đang', 'đến', 'từ', 'với', 'theo',
      'của', 'và', 'hay', 'hoặc', 'nhưng', 'mà', 'rằng', 'thì', 'này', 'đó', 'các',
      'một', 'cũng', 'đã', 'như', 'khi', 'bởi', 'sau', 'trước', 'qua', 'lại', 'cho',
      'vào', 'làm', 'có', 'là', 'hơn', 'nhất', 'rất', 'đều', 'còn', 'tới', 'nên',
      'giữa', 'người', 'nhiều', 'phải', 'việc', 'trên', 'dưới', 'về', 'tháng', 'ngày',
      'đây', 'kia', 'mới', 'thêm', 'giữa', 'quân', 'thực', 'liên', 'quan', 'lực',
    ]);
    const words = text
      .toLowerCase()
      .split(/[\s,\.:\;\!\?\(\)\"\'\\/\-\+\=\*\#\[\]]+/)
      .filter((w) => w.length > 3 && !STOP.has(w) && !/^\d+$/.test(w));
    const freq = new Map<string, number>();
    for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);
    return Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([w]) => w)
      .join(', ');
  }
}
