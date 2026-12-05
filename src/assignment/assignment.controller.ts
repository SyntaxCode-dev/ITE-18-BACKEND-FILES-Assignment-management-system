
import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import { AssignmentService } from './assignment.service.js';
import { CreateAssignmentDto } from './dto/create-assignment.dto.js';
import { UpdateAssignmentDto } from './dto/update-assignment.dto.js';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

interface AuthenticatedRequest extends Request {
  user: {
    userId: number;
    email: string;
    role: string;
  };
}

@Controller('assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentController {
  constructor(
    private readonly assignmentService: AssignmentService,
  ) {}

  // Faculty: Create assignment
  @Post()
  @Roles('Faculty')
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateAssignmentDto,
  ) {
    return this.assignmentService.create(req.user.userId, dto);
  }

  //  Faculty: View all assignments
    @Get()
    @Roles('Faculty')
    findAll(@Req() req: AuthenticatedRequest) {
    return this.assignmentService.findAll(req.user.userId);
    }

    

  // Faculty: View one assignment
  
    @Get(':id')
    @Roles('Faculty')
    findOne(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    ) {
    return this.assignmentService.findOne(req.user.userId, id);
    }


  // Faculty: Update assignment
  @Patch(':id')
  @Roles('Faculty')
  update(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAssignmentDto,
  ) {
    return this.assignmentService.update(
      req.user.userId,
      id,
      dto,
    );
  }

  // Faculty: Delete assignment
  @Delete(':id')
  @Roles('Faculty')
  remove(
    @Req() req: AuthenticatedRequest,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.assignmentService.remove(req.user.userId, id);
  }
}
