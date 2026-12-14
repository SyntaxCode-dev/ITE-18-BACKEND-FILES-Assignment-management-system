import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';

import { CourseOutcomeService } from './course-outcome.service.js';

import { CreateCourseOutcomeDto } from './dto/create-course-outcome.dto.js';
import { UpdateCourseOutcomeDto } from './dto/update-course-outcome.dto.js';

@ApiTags('Course Outcomes')
@ApiBearerAuth('JWT-auth')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class CourseOutcomeController {
  constructor(
    private readonly courseOutcomeService: CourseOutcomeService,
  ) {}


  // FACULTY: CREATE COURSE OUTCOME

  @Post('course-outcomes')
  @Roles('Faculty')
  @ApiOperation({
    summary: 'Create a Course Outcome - Faculty Only',
    description:
      'Allows an authenticated Faculty member to create a Course Outcome for a course they own. The course must exist, and the Course Outcome code must be unique within that course.',
  })
  @ApiBody({
    type: CreateCourseOutcomeDto,
    description: 'Details required to create a Course Outcome.',
    examples: {
      example1: {
        summary: 'Create a Course Outcome',
        value: {
          courseId: 1,
          coCode: 'CO1',
          description:
            'Demonstrate understanding of fundamental programming concepts.',
          requiredAttainmentPercentage: 80,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Course Outcome created successfully.',
    schema: {
      example: {
        courseOutcomeId: 1,
        courseId: 1,
        coCode: 'CO1',
        description:
          'Demonstrate understanding of fundamental programming concepts.',
        requiredAttainmentPercentage: '80.00',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data or validation failed.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing, invalid, or expired JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only Faculty can create Course Outcomes, and the Faculty must own the course.',
  })
  @ApiResponse({
    status: 404,
    description: 'Faculty profile or course not found.',
  })
  @ApiResponse({
    status: 409,
    description: 'Course Outcome code already exists in the course.',
  })
  create(
    @Req() req: any,
    @Body() dto: CreateCourseOutcomeDto,
  ) {
    return this.courseOutcomeService.create(
      req.user.userId,
      dto,
    );
  }

  // ==========================================
  // FACULTY AND STUDENT: VIEW ALL COURSE OUTCOMES
  // ==========================================

  @Get('courses/:courseId/course-outcomes')
  @Roles('Faculty', 'Student')
  @ApiOperation({
    summary: 'Get All Course Outcomes - Faculty and Student',
    description:
      'Retrieves all Course Outcomes belonging to a specific course. Faculty members can view outcomes of their own courses. Students can view outcomes only if they are actively enrolled in the course. Results are arranged by Course Outcome code in ascending order.',
  })
  @ApiParam({
    name: 'courseId',
    type: Number,
    description: 'Unique ID of the course.',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Course details and Course Outcomes retrieved successfully.',
    schema: {
      example: {
        course: {
          courseId: 1,
          facultyId: 1,
          code: 'IT101',
          title: 'Introduction to Programming',
          description: 'Fundamentals of programming.',
          faculty: {
            facultyId: 1,
            name: 'Juan Dela Cruz',
          },
        },
        courseOutcomes: [
          {
            courseOutcomeId: 1,
            courseId: 1,
            coCode: 'CO1',
            description:
              'Demonstrate understanding of fundamental programming concepts.',
            requiredAttainmentPercentage: '80.00',
          },
          {
            courseOutcomeId: 2,
            courseId: 1,
            coCode: 'CO2',
            description:
              'Apply problem-solving techniques in programming.',
            requiredAttainmentPercentage: '75.00',
          },
        ],
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing, invalid, or expired JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Student is not actively enrolled or Faculty does not own the course.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course, Faculty profile, or Student profile not found.',
  })
  findAll(
    @Req() req: any,
    @Param('courseId', ParseIntPipe) courseId: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.courseOutcomeService.findAllForFaculty(
        req.user.userId,
        courseId,
      );
    }

    return this.courseOutcomeService.findAllForStudent(
      req.user.userId,
      courseId,
    );
  }

  // ==========================================
  // FACULTY AND STUDENT: VIEW ONE COURSE OUTCOME
  // ==========================================

  @Get('course-outcomes/:id')
  @Roles('Faculty', 'Student')
  @ApiOperation({
    summary: 'View a Single Course Outcome - Faculty and Student',
    description:
      'Retrieves the details of a specific Course Outcome, including its associated course and Faculty information. Faculty can access outcomes of their own courses, while Students must be actively enrolled in the associated course.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique ID of the Course Outcome.',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Course Outcome retrieved successfully.',
    schema: {
      example: {
        courseOutcomeId: 1,
        courseId: 1,
        coCode: 'CO1',
        description:
          'Demonstrate understanding of fundamental programming concepts.',
        requiredAttainmentPercentage: '80.00',
        course: {
          courseId: 1,
          code: 'IT101',
          title: 'Introduction to Programming',
          facultyId: 1,
          faculty: {
            facultyId: 1,
            name: 'Juan Dela Cruz',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing, invalid, or expired JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. User does not have permission to access this Course Outcome.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course Outcome or user profile not found.',
  })
  findOne(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    if (req.user.role === 'Faculty') {
      return this.courseOutcomeService.findOneForFaculty(
        req.user.userId,
        id,
      );
    }

    return this.courseOutcomeService.findOneForStudent(
      req.user.userId,
      id,
    );
  }

  // ==========================================
  // FACULTY: UPDATE COURSE OUTCOME
  // ==========================================

  @Patch('course-outcomes/:id')
  @Roles('Faculty')
  @ApiOperation({
    summary: 'Update a Course Outcome - Faculty Only',
    description:
      'Allows an authenticated Faculty member to update an existing Course Outcome belonging to their own course. Only the fields provided in the request body will be updated.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique ID of the Course Outcome to update.',
    example: 1,
  })
  @ApiBody({
    type: UpdateCourseOutcomeDto,
    description: 'Fields to update in the Course Outcome.',
    examples: {
      example1: {
        summary: 'Update Course Outcome',
        value: {
          description:
            'Apply programming concepts to develop simple applications.',
          requiredAttainmentPercentage: 85,
        },
      },
      example2: {
        summary: 'Update Course Outcome Code',
        value: {
          coCode: 'CO2',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Course Outcome updated successfully.',
    schema: {
      example: {
        courseOutcomeId: 1,
        courseId: 1,
        coCode: 'CO1',
        description:
          'Apply programming concepts to develop simple applications.',
        requiredAttainmentPercentage: '85.00',
        course: {
          courseId: 1,
          code: 'IT101',
          title: 'Introduction to Programming',
          facultyId: 1,
          faculty: {
            facultyId: 1,
            name: 'Juan Dela Cruz',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data or validation failed.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing, invalid, or expired JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only the Faculty who owns the course can update its Course Outcomes.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course Outcome or Faculty profile not found.',
  })
  @ApiResponse({
    status: 409,
    description: 'The updated Course Outcome code already exists in the course.',
  })
  update(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCourseOutcomeDto,
  ) {
    return this.courseOutcomeService.update(
      req.user.userId,
      id,
      dto,
    );
  }

  // ==========================================
  // FACULTY: DELETE COURSE OUTCOME
  // ==========================================

  @Delete('course-outcomes/:id')
  @Roles('Faculty')
  @ApiOperation({
    summary: 'Delete a Course Outcome - Faculty Only',
    description:
      'Allows an authenticated Faculty member to delete a Course Outcome belonging to their own course. Deletion is not allowed if the Course Outcome is currently being used by one or more rubrics.',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Unique ID of the Course Outcome to delete.',
    example: 1,
  })
  @ApiResponse({
    status: 200,
    description: 'Course Outcome deleted successfully.',
    schema: {
      example: {
        courseOutcomeId: 1,
        courseId: 1,
        coCode: 'CO1',
        description:
          'Demonstrate understanding of fundamental programming concepts.',
        requiredAttainmentPercentage: '80.00',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Cannot delete Course Outcome because it is being used by rubrics.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Missing, invalid, or expired JWT token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Only the Faculty who owns the course can delete its Course Outcomes.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course Outcome or Faculty profile not found.',
  })
  remove(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.courseOutcomeService.remove(
      req.user.userId,
      id,
    );
  }
}