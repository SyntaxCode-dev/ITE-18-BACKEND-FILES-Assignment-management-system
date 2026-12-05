import { Test, TestingModule } from '@nestjs/testing';
import { RubricCategoryService } from './rubric-category.service.js';

describe('RubricCategoryService', () => {
  let service: RubricCategoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RubricCategoryService],
    }).compile();

    service = module.get<RubricCategoryService>(RubricCategoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
