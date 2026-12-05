import { Test, TestingModule } from '@nestjs/testing';
import { AssignmentFileController } from './assignment-file.controller.js';

describe('AssignmentFileController', () => {
  let controller: AssignmentFileController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssignmentFileController],
    }).compile();

    controller = module.get<AssignmentFileController>(AssignmentFileController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
