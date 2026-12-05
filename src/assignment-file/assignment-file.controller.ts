
import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  ParseIntPipe,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';

import type { Request, Response } from 'express';

import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';

import { mkdirSync } from 'fs';
import { extname, join } from 'path';
import { randomUUID } from 'crypto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { AssignmentFileService } from './assignment-file.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

const uploadDirectory = join(
  process.cwd(),
  'uploads',
  'assignments',
);

const allowedExtensions = [
  '.pdf',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.xls',
  '.xlsx',
  '.txt',
  '.png',
  '.jpg',
  '.jpeg',
];

const allowedMimeTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'image/png',
  'image/jpeg',
];

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentFileController {
  constructor(
    private readonly assignmentFileService: AssignmentFileService,
  ) {}

  // FACULTY: Upload a file to their own assignment
  @Post('assignments/:assignmentId/files')
  @Roles('Faculty')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          mkdirSync(uploadDirectory, { recursive: true });
          callback(null, uploadDirectory);
        },
        filename: (_req, file, callback) => {
          const extension = extname(file.originalname).toLowerCase();
          callback(null, `${randomUUID()}${extension}`);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
      fileFilter: (_req, file, callback) => {
        const extension = extname(file.originalname).toLowerCase();

        if (
          !allowedExtensions.includes(extension) ||
          !allowedMimeTypes.includes(file.mimetype)
        ) {
          return callback(
            new BadRequestException(
              'Unsupported file type. Upload PDF, Word, PowerPoint, Excel, TXT, or image files only.',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  upload(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.assignmentFileService.upload(
      req.user.userId,
      assignmentId,
      file,
    );
  }

  // FACULTY AND STUDENT: View assignment files
  @Get('assignments/:assignmentId/files')
  @Roles('Faculty', 'Student')
  findAll(
    @Req() req: AuthenticatedRequest,
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.assignmentFileService.findAllForFaculty(
        req.user.userId,
        assignmentId,
      );
    }

    return this.assignmentFileService.findAllForStudent(
      req.user.userId,
      assignmentId,
    );
  }

  // FACULTY AND STUDENT: Download an assignment file
  @Get('assignment-files/:id/download')
  @Roles('Faculty', 'Student')
  async download(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Res() res: Response,
  ) {
    const file =
      req.user.role === 'Faculty'
        ? await this.assignmentFileService.downloadForFaculty(
            req.user.userId,
            id,
          )
        : await this.assignmentFileService.downloadForStudent(
            req.user.userId,
            id,
          );

    return res.download(file.filePath, file.fileName);
  }

  // FACULTY: Delete a file from their own assignment
  @Delete('assignment-files/:id')
  @Roles('Faculty')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.assignmentFileService.remove(
      req.user.userId,
      id,
    );
  }
}
