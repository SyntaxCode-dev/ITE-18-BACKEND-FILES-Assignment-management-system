import { Test, TestingModule } from '@nestjs/testing';
import { RubricCategoryController } from './rubric-category.controller.js';

describe('RubricCategoryController', () => {
  let controller: RubricCategoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RubricCategoryController],
    }).compile();

    controller = module.get<RubricCategoryController>(RubricCategoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
