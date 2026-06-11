import { Test, TestingModule } from '@nestjs/testing';
import { RoutineBuilderController } from './routine-builder.controller';

describe('RoutineBuilderController', () => {
  let controller: RoutineBuilderController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoutineBuilderController],
    }).compile();

    controller = module.get<RoutineBuilderController>(RoutineBuilderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
