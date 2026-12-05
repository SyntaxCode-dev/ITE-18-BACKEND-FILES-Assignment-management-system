import { Test, TestingModule } from '@nestjs/testing';
import { CourseOutcomeController } from './course-outcome.controller.js';

describe('CourseOutcomeController', () => {
  let controller: CourseOutcomeController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CourseOutcomeController],
    }).compile();

    controller = module.get<CourseOutcomeController>(CourseOutcomeController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
