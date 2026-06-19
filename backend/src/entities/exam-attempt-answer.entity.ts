import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ExamAttempt } from './exam-attempt.entity';
import { ExamQuestion } from './exam-question.entity';
import { ExamAnswer } from './exam-answer.entity';

@Entity('exam_attempt_answers')
export class ExamAttemptAnswer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  attemptId: number;

  @ManyToOne(() => ExamAttempt, (attempt) => attempt.answers)
  @JoinColumn({ name: 'attemptId' })
  attempt: ExamAttempt;

  @Column()
  questionId: number;

  @ManyToOne(() => ExamQuestion)
  @JoinColumn({ name: 'questionId' })
  question: ExamQuestion;

  @Column()
  selectedAnswerId: number;

  @ManyToOne(() => ExamAnswer)
  @JoinColumn({ name: 'selectedAnswerId' })
  selectedAnswer: ExamAnswer;

  @Column()
  correctAnswerId: number;

  @ManyToOne(() => ExamAnswer)
  @JoinColumn({ name: 'correctAnswerId' })
  correctAnswer: ExamAnswer;

  @Column({ default: false })
  isCorrect: boolean;
}
