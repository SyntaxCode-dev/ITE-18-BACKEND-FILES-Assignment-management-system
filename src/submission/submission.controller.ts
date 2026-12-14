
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

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiConsumes,
  ApiBody,
  ApiProduces,
} from '@nestjs/swagger';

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

@ApiTags('Student Submissions')
@ApiBearerAuth('JWT-auth')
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
  @ApiOperation({
    summary: 'Submit or replace an assignment file- Student Only',
    description:
      'Allows a Student to upload or replace their assignment submission. Accepted extensions: PDF, DOC, DOCX, PNG, JPG, JPEG, and ZIP. Maximum file size: 10 MB.',
  })
  @ApiParam({
    name: 'assignmentId',
    type: Number,
    description: 'ID of the assignment',
    example: 1,
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Assignment file to upload (maximum 10 MB).',
        },
      },
      required: ['file'],
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Assignment submitted successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid file type, missing file, or invalid assignment ID.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. JWT token is missing or invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only Students can submit assignments.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assignment not found.',
  })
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
  @ApiOperation({
    summary: 'View my assignment submission- Student Only',
    description:
      'Allows a Student to view their own submission for a specific assignment.',
  })
  @ApiParam({
    name: 'assignmentId',
    type: Number,
    description: 'ID of the assignment',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Student submission retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. JWT token is missing or invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only Students can access this endpoint.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assignment or student submission not found.',
  })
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
  @ApiOperation({
    summary: 'View all submissions for an assignment- Faculty Only',
    description:
      'Allows Faculty to view all student submissions for an assignment they manage.',
  })
  @ApiParam({
    name: 'assignmentId',
    type: Number,
    description: 'ID of the assignment',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Assignment submissions retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. JWT token is missing or invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only the Faculty managing the course can access submissions.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assignment not found.',
  })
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
  @ApiOperation({
    summary: 'View one assignment submission- Faculty and Student Only',
    description:
      'Allows Faculty or a Student to view a specific submission, subject to service-level access checks.',
  })
  @ApiParam({
    name: 'assignmentId',
    type: Number,
    description: 'ID of the assignment',
    example: 1,
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'ID of the submission',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Submission retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. JWT token is missing or invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. User cannot access this submission.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assignment or submission not found.',
  })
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
  @ApiOperation({
    summary: 'Download a submission file (faculty, student)',
    description:
      'Allows Faculty or the submitting Student to download an assignment submission file, subject to service-level access checks.',
  })
  @ApiParam({
    name: 'assignmentId',
    type: Number,
    description: 'ID of the assignment',
    example: 1,
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'ID of the submission',
    example: 1,
  })
  @ApiProduces('application/octet-stream')
  @ApiResponse({
    status: 200,
    description: 'Submission file downloaded successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. JWT token is missing or invalid.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. User cannot download this submission.',
  })
  @ApiResponse({
    status: 404,
    description: 'Assignment, submission, or file not found.',
  })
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
