import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ChatbotService } from './chatbot.service';

@Controller('chatbot')
@UseGuards(JwtAuthGuard)
export class ChatbotController {
  constructor(private chatbotService: ChatbotService) {}

  @Post('ask')
  ask(@Body() body: { question: string }) {
    return this.chatbotService.ask(body.question);
  }

  @Post('explain-answer')
  explainAnswer(@Body() body: { questionText: string; correctAnswer: string; wrongAnswer: string }) {
    return this.chatbotService.explainAnswer(body.questionText, body.correctAnswer, body.wrongAnswer);
  }
}
