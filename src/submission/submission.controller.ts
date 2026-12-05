
import {
  Controller,
  Get,
  Post,
  Param,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  ParseIntPipe,
  BadRequestException,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';

import type { Request, Response } from 'express';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { SubmissionService } from './submission.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

const submissionStorage = diskStorage({
  destination: (req, file, callback) => {
    const uploadPath = join(process.cwd(), 'uploads', 'submissions');

    mkdirSync(uploadPath, { recursive: true });

    callback(null, uploadPath);
  },

  filename: (req, file, callback) => {
    const extension = extname(file.originalname).toLowerCase();

    callback(null, `${randomUUID()}${extension}`);
  },
});

const submissionFileFilter = (
  req: Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) => {
  const allowedExtensions = [
    '.pdf',
    '.doc',
    '.docx',
    '.png',
    '.jpg',
    '.jpeg',
    '.zip',
  ];

  const extension = extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    return callback(
      new BadRequestException(
        'Only PDF, DOC, DOCX, PNG, JPG, JPEG, and ZIP files are allowed.',
      ),
      false,
    );
  }

  callback(null, true);
};

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubmissionController {
  constructor(
    private readonly submissionService: SubmissionService,
  ) {}

  // STUDENT: Submit or replace assignment file
  @Post('assignments/:assignmentId/submissions')
  @Roles('Student')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: submissionStorage,
      fileFilter: submissionFileFilter,
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  submit(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.submissionService.submit(
      req.user.userId,
      assignmentId,
      file,
    );
  }

  // STUDENT: View own submission
  @Get('assignments/:assignmentId/submissions/my')
  @Roles('Student')
  findMySubmission(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
  ) {
    return this.submissionService.findMySubmission(
      req.user.userId,
      assignmentId,
    );
  }

  // FACULTY: View all submissions for an assignment
  @Get('assignments/:assignmentId/submissions')
  @Roles('Faculty')
  findAllForFaculty(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
  ) {
    return this.submissionService.findAllForFaculty(
      req.user.userId,
      assignmentId,
    );
  }

  // FACULTY OR STUDENT: View one submission
  @Get('assignments/:assignmentId/submissions/:id')
  @Roles('Faculty', 'Student')
  findOne(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.submissionService.findOne(
      req.user.userId,
      req.user.role,
      assignmentId,
      id,
    );
  }

  // FACULTY OR STUDENT: Download submission file
  @Get('assignments/:assignmentId/submissions/:id/download')
  @Roles('Faculty', 'Student')
  async download(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const submission =
      await this.submissionService.getSubmissionForDownload(
        req.user.userId,
        req.user.role,
        assignmentId,
        id,
      );

    return res.download(
      submission.filePath,
      submission.fileName,
    );
  }
}
