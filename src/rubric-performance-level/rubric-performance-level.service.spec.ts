import { Test, TestingModule } from '@nestjs/testing';
import { RubricPerformanceLevelService } from './rubric-performance-level.service.js';

describe('RubricPerformanceLevelService', () => {
  let service: RubricPerformanceLevelService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RubricPerformanceLevelService],
    }).compile();

    service = module.get<RubricPerformanceLevelService>(RubricPerformanceLevelService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
