import { Test, TestingModule } from '@nestjs/testing';
import { RubricPerformanceLevelController } from './rubric-performance-level.controller.js';

describe('RubricPerformanceLevelController', () => {
  let controller: RubricPerformanceLevelController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RubricPerformanceLevelController],
    }).compile();

    controller = module.get<RubricPerformanceLevelController>(RubricPerformanceLevelController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
