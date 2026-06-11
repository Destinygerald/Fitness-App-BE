import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('llm')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('workout')
  generate(@Body() body: { goal: string }) {
    return this.aiService.generateWorkout(body.goal);
  }
}
