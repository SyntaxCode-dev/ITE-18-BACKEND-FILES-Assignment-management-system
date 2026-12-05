import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentFileService } from './assignment-file.service.js';

describe('AssignmentFileService', () => {
  let service: AssignmentFileService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AssignmentFileService],
    }).compile();

    service = module.get<AssignmentFileService>(AssignmentFileService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
