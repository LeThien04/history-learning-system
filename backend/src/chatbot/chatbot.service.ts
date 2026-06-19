import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LessonChunk } from '../entities/lesson-chunk.entity';
import { Lesson } from '../entities/lesson.entity';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class ChatbotService {
  private client: Anthropic | null = null;
  private gemini: GoogleGenerativeAI | null = null;

  constructor(
    @InjectRepository(LessonChunk) private chunkRepo: Repository<LessonChunk>,
    @InjectRepository(Lesson) private lessonRepo: Repository<Lesson>,
    private configService: ConfigService,
  ) {
    const apiKey = this.configService.get('ANTHROPIC_API_KEY');
    if (apiKey && apiKey !== 'your_anthropic_api_key_here') {
      this.client = new Anthropic({ apiKey });
    }
    const geminiKey = this.configService.get('GEMINI_API_KEY');
    if (geminiKey) {
      this.gemini = new GoogleGenerativeAI(geminiKey);
    }
  }

  async ask(question: string) {
    const SYSTEM_PROMPT =
      'Bạn là trợ lý AI chuyên về lịch sử Việt Nam giai đoạn 1945-1975. Trả lời bằng tiếng Việt, chính xác và súc tích.';

    const keywords = question
      .toLowerCase()
      .split(/[\s,\.\(\)\"\'\!\?\:\;]+/)
      .filter((w) => w.length > 2);

    const allChunks = await this.chunkRepo.find({ relations: ['lesson'] });

    const scored = allChunks.map((chunk) => {
      const text = (chunk.content + ' ' + (chunk.keywords || '')).toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (text.includes(kw)) score++;
      }
      return { chunk, score };
    });

    const topChunks = scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((s) => s.chunk);

    // ── No matching chunks: answer from general AI knowledge ──────────────────
    if (topChunks.length === 0) {
      // Search lesson titles by keyword so we can still suggest related lessons
      const kws = keywords.filter((w) => w.length > 3).slice(0, 5);
      let relatedLessons: { id: number; title: string; slug: string }[] = [];
      if (kws.length > 0) {
        try {
          const found = await this.lessonRepo
            .createQueryBuilder('l')
            .select(['l.id', 'l.title', 'l.slug'])
            .where(
              kws.map((_, i) => `LOWER(l.title) LIKE :kw${i}`).join(' OR '),
              Object.fromEntries(kws.map((kw, i) => [`kw${i}`, `%${kw}%`])),
            )
            .limit(3)
            .getMany();
          relatedLessons = found.map((l) => ({ id: l.id, title: l.title, slug: l.slug }));
        } catch { /* ignore */ }
      }

      if (this.gemini) {
        const model = this.gemini.getGenerativeModel({
          model: 'gemini-2.0-flash',
          generationConfig: { maxOutputTokens: 700 },
        });
        const prompt = `${SYSTEM_PROMPT}\n\nCâu hỏi: ${question}`;
        const result = await model.generateContent(prompt);
        return { answer: result.response.text().trim(), sources: [], relatedLessons };
      }
      if (this.client) {
        const msg = await this.client.messages.create({
          model: 'claude-sonnet-4-6',
          max_tokens: 700,
          system: SYSTEM_PROMPT,
          messages: [{ role: 'user', content: question }],
        });
        const text = msg.content[0].type === 'text' ? msg.content[0].text : '';
        return { answer: text.trim(), sources: [], relatedLessons };
      }
      return {
        answer: 'Hiện tại chưa có đủ tài liệu để trả lời câu hỏi này. Hãy thử hỏi cụ thể hơn về một sự kiện lịch sử Việt Nam 1945-1975.',
        sources: [],
        relatedLessons,
      };
    }

    // ── Chunks found: answer grounded in lesson content ───────────────────────
    const context = topChunks
      .map((c, i) => `[Tài liệu ${i + 1} - ${c.lesson?.title || 'Lịch sử VN'}]\n${c.content}`)
      .join('\n\n');

    const sources = topChunks.map((c) => ({
      lessonId: c.lessonId,
      lessonTitle: c.lesson?.title || '',
      content: c.content.substring(0, 200) + '...',
      chunkIndex: c.chunkIndex,
    }));

    // Deduplicate related lessons from matched chunks (lesson relation already loaded)
    const seenIds = new Set<number>();
    const relatedLessons: { id: number; title: string; slug: string }[] = [];
    for (const chunk of topChunks) {
      if (chunk.lesson && !seenIds.has(chunk.lessonId)) {
        seenIds.add(chunk.lessonId);
        relatedLessons.push({ id: chunk.lesson.id, title: chunk.lesson.title, slug: chunk.lesson.slug });
      }
    }

    // Prefer Gemini (key always configured), fall back to Anthropic, then raw text
    if (this.gemini) {
      const model = this.gemini.getGenerativeModel({
        model: 'gemini-2.0-flash',
        generationConfig: { maxOutputTokens: 800 },
      });
      const prompt = `${SYSTEM_PROMPT} Hãy dựa vào tài liệu được cung cấp để trả lời, ưu tiên thông tin trong tài liệu.\n\nTài liệu tham khảo:\n${context}\n\nCâu hỏi: ${question}`;
      const result = await model.generateContent(prompt);
      return { answer: result.response.text().trim(), sources, relatedLessons };
    }

    if (!this.client) {
      return {
        answer: `Dựa trên tài liệu học tập:\n\n${topChunks[0].content}`,
        sources,
        relatedLessons,
      };
    }

    const message = await this.client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `${SYSTEM_PROMPT} Hãy trả lời câu hỏi dựa trên tài liệu được cung cấp. Chỉ sử dụng thông tin từ tài liệu.`,
      messages: [
        {
          role: 'user',
          content: `Tài liệu tham khảo:\n${context}\n\nCâu hỏi: ${question}`,
        },
      ],
    });

    const answer = message.content[0].type === 'text' ? message.content[0].text : '';
    return { answer, sources, relatedLessons };
  }

  async explainAnswer(questionText: string, correctAnswer: string, wrongAnswer: string) {
    const keywords = questionText
      .toLowerCase()
      .split(/[\s,\.]+/)
      .filter((w) => w.length > 2);

    const allChunks = await this.chunkRepo.find({ relations: ['lesson'] });
    const scored = allChunks.map((chunk) => {
      const text = (chunk.content + ' ' + (chunk.keywords || '')).toLowerCase();
      let score = 0;
      for (const kw of keywords) {
        if (text.includes(kw)) score++;
      }
      return { chunk, score };
    });
    const topChunks = scored
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((s) => s.chunk);

    const context = topChunks
      .map((c, i) => `[Tài liệu ${i + 1} - ${c.lesson?.title || 'Lịch sử VN'}]\n${c.content}`)
      .join('\n\n');

    const prompt = `Bạn là trợ lý học lịch sử Việt Nam giai đoạn 1945-1975. Hãy giải thích ngắn gọn (2-3 câu) tại sao đáp án đúng là "${correctAnswer}", không phải "${wrongAnswer}". Liên hệ bối cảnh lịch sử cụ thể. Chỉ trả lời phần giải thích, không nhắc lại câu hỏi.

${context ? `Tài liệu tham khảo:\n${context}\n\n` : ''}Câu hỏi: ${questionText}
Đáp án đúng: ${correctAnswer}
Người dùng chọn sai: ${wrongAnswer}`;

    if (this.gemini) {
      const model = this.gemini.getGenerativeModel({
        model: 'gemini-2.0-flash',
        generationConfig: { maxOutputTokens: 250 },
      });
      const result = await model.generateContent(prompt);
      return { explanation: result.response.text().trim() };
    }

    if (this.client) {
      const msg = await this.client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 250,
        system: 'Bạn là trợ lý học lịch sử Việt Nam. Giải thích ngắn gọn, súc tích bằng tiếng Việt.',
        messages: [{ role: 'user', content: prompt }],
      });
      const text = msg.content[0].type === 'text' ? msg.content[0].text : '';
      return { explanation: text.trim() };
    }

    const fallback = topChunks[0]
      ? `Đáp án đúng là "${correctAnswer}". ` + topChunks[0].content.substring(0, 200).replace(/<[^>]+>/g, '') + '...'
      : `Đáp án đúng là "${correctAnswer}". Hãy đọc lại bài học để hiểu rõ hơn về sự kiện này.`;
    return { explanation: fallback };
  }
}
