import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { QuizAttempt } from './quiz-attempt.entity';
import { Question } from './question.entity';
import { Answer } from './answer.entity';

@Entity('quiz_attempt_answers')
export class QuizAttemptAnswer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  attemptId: number;

  @ManyToOne(() => QuizAttempt, (attempt) => attempt.answers)
  @JoinColumn({ name: 'attemptId' })
  attempt: QuizAttempt;

  @Column()
  questionId: number;

  @ManyToOne(() => Question)
  @JoinColumn({ name: 'questionId' })
  question: Question;

  @Column()
  selectedAnswerId: number;

  @ManyToOne(() => Answer)
  @JoinColumn({ name: 'selectedAnswerId' })
  selectedAnswer: Answer;

  @Column()
  correctAnswerId: number;

  @ManyToOne(() => Answer)
  @JoinColumn({ name: 'correctAnswerId' })
  correctAnswer: Answer;

  @Column({ default: false })
  isCorrect: boolean;
}
