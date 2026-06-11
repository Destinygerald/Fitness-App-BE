
import { Injectable } from '@nestjs/common';

@Injectable()
export class AiService {
  generateWorkout(goal: string) {
    return {
      goal,
      plan: [
        'Day 1: Chest & Triceps',
        'Day 2: Back & Biceps',
        'Day 3: Legs',
      ],
    };
  }
}
