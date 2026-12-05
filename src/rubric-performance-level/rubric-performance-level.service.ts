
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';

import { CreatePerformanceLevelDto } from './dto/create-performance-level.dto.js';
import { UpdatePerformanceLevelDto } from './dto/update-performance-level.dto.js';

@Injectable()
export class RubricPerformanceLevelService {
  constructor(private readonly prisma: PrismaService) {}

  private async getFacultyId(userId: number): Promise<number> {
    const faculty = await this.prisma.faculty.findUnique({
      where: { userId },
      select: { facultyId: true },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found.');
    }

    return faculty.facultyId;
  }

  private async getStudentId(userId: number): Promise<number> {
    const student = await this.prisma.student.findUnique({
      where: { userId },
      select: { studentId: true },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    return student.studentId;
  }

  // Find rubric with its assignment and course
  private async findRubric(rubricId: number) {
    const rubric = await this.prisma.rubric.findUnique({
      where: { rubricId },
      include: {
        category: {
          include: {
            assignment: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    if (!rubric) {
      throw new NotFoundException('Rubric not found.');
    }

    return rubric;
  }

  // Verify the complete URL relationship
  private async checkRubricPath(
    assignmentId: number,
    categoryId: number,
    rubricId: number,
  ) {
    const rubric = await this.findRubric(rubricId);

    if (
      rubric.categoryId !== categoryId ||
      rubric.category.assignmentId !== assignmentId
    ) {
      throw new NotFoundException(
        'Rubric does not belong to this assignment and category.',
      );
    }

    return rubric;
  }

  // Verify Faculty ownership
  private async checkFacultyOwnership(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
  ) {
    const rubric = await this.checkRubricPath(
      assignmentId,
      categoryId,
      rubricId,
    );

    const facultyId = await this.getFacultyId(userId);

    if (rubric.category.assignment.course.facultyId !== facultyId) {
      throw new ForbiddenException(
        'You are not allowed to manage performance levels for this rubric.',
      );
    }

    return rubric;
  }

  // Verify Student enrollment
  private async checkStudentAccess(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
  ) {
    const rubric = await this.checkRubricPath(
      assignmentId,
      categoryId,
      rubricId,
    );

    const studentId = await this.getStudentId(userId);

    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId,
        courseId: rubric.category.assignment.courseId,
        status: 'Active',
      },
    });

    if (!enrollment) {
      throw new ForbiddenException(
        'You are not enrolled in this course.',
      );
    }

    return rubric;
  }

  // Find one performance level and verify its rubric
  private async findLevel(levelId: number) {
    const level =
      await this.prisma.rubricPerformanceLevel.findUnique({
        where: { performanceLevelId: levelId },
      });

    if (!level) {
      throw new NotFoundException('Performance level not found.');
    }

    return level;
  }

  private async checkLevelPath(
    rubricId: number,
    levelId: number,
  ) {
    const level = await this.findLevel(levelId);

    if (level.rubricId !== rubricId) {
      throw new NotFoundException(
        'Performance level does not belong to this rubric.',
      );
    }

    return level;
  }

  // Validate percentage range and prevent overlapping levels
  private async validateRange(
    rubricId: number,
    minimumPercentage: number,
    maximumPercentage: number,
    excludeLevelId?: number,
  ) {
    if (minimumPercentage > maximumPercentage) {
      throw new BadRequestException(
        'Minimum percentage cannot be greater than maximum percentage.',
      );
    }

    const existingLevels =
      await this.prisma.rubricPerformanceLevel.findMany({
        where: {
          rubricId,
          ...(excludeLevelId !== undefined && {
            performanceLevelId: { not: excludeLevelId },
          }),
        },
      });

    const overlappingLevel = existingLevels.find((level) => {
      const existingMin = Number(level.minimumPercentage);
      const existingMax = Number(level.maximumPercentage);

      return (
        minimumPercentage <= existingMax &&
        maximumPercentage >= existingMin
      );
    });

    if (overlappingLevel) {
      throw new BadRequestException(
        `Percentage range overlaps with the existing "${overlappingLevel.levelName}" level.`,
      );
    }
  }

  // CREATE ONE CUSTOM PERFORMANCE LEVEL
  async create(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
    dto: CreatePerformanceLevelDto,
  ) {
    await this.checkFacultyOwnership(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    await this.validateRange(
      rubricId,
      dto.minimumPercentage,
      dto.maximumPercentage,
    );

    return this.prisma.rubricPerformanceLevel.create({
      data: {
        rubricId,
        levelName: dto.levelName,
        minimumPercentage: dto.minimumPercentage,
        maximumPercentage: dto.maximumPercentage,
        description: dto.description,
      },
    });
  }

  // CREATE FOUR DEFAULT PERFORMANCE LEVELS
  async createDefaults(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
  ) {
    await this.checkFacultyOwnership(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    const existingCount =
      await this.prisma.rubricPerformanceLevel.count({
        where: { rubricId },
      });

    if (existingCount > 0) {
      throw new BadRequestException(
        'Performance levels already exist for this rubric. You can edit the existing levels instead.',
      );
    }

    const defaults = [
      {
        rubricId,
        levelName: 'Needs Improvement',
        minimumPercentage: 0,
        maximumPercentage: 59.99,
        description:
          'The student demonstrates limited understanding and needs significant improvement.',
      },
      {
        rubricId,
        levelName: 'Developing',
        minimumPercentage: 60,
        maximumPercentage: 79.99,
        description:
          'The student demonstrates basic understanding but still needs improvement.',
      },
      {
        rubricId,
        levelName: 'Proficient',
        minimumPercentage: 80,
        maximumPercentage: 89.99,
        description:
          'The student demonstrates good understanding and meets most expectations.',
      },
      {
        rubricId,
        levelName: 'Excellent',
        minimumPercentage: 90,
        maximumPercentage: 100,
        description:
          'The student demonstrates excellent understanding and meets all expectations.',
      },
    ];

    await this.prisma.rubricPerformanceLevel.createMany({
      data: defaults,
    });

    return this.prisma.rubricPerformanceLevel.findMany({
      where: { rubricId },
      orderBy: { minimumPercentage: 'asc' },
    });
  }

  // GET ALL LEVELS - FACULTY
  async findAllForFaculty(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
  ) {
    const rubric = await this.checkFacultyOwnership(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    const levels =
      await this.prisma.rubricPerformanceLevel.findMany({
        where: { rubricId },
        orderBy: { minimumPercentage: 'asc' },
      });

    return {
      assignment: {
        assignmentId: rubric.category.assignment.assignmentId,
        title: rubric.category.assignment.title,
      },
      category: {
        categoryId: rubric.category.categoryId,
        categoryName: rubric.category.categoryName,
      },
      rubric: {
        rubricId: rubric.rubricId,
        criterionName: rubric.criterionName,
        maxPoints: rubric.maxPoints,
      },
      performanceLevels: levels,
    };
  }

  // GET ALL LEVELS - STUDENT
  async findAllForStudent(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
  ) {
    const rubric = await this.checkStudentAccess(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    const levels =
      await this.prisma.rubricPerformanceLevel.findMany({
        where: { rubricId },
        orderBy: { minimumPercentage: 'asc' },
      });

    return {
      assignment: {
        assignmentId: rubric.category.assignment.assignmentId,
        title: rubric.category.assignment.title,
      },
      category: {
        categoryId: rubric.category.categoryId,
        categoryName: rubric.category.categoryName,
      },
      rubric: {
        rubricId: rubric.rubricId,
        criterionName: rubric.criterionName,
        maxPoints: rubric.maxPoints,
      },
      performanceLevels: levels,
    };
  }

  // GET ONE LEVEL - FACULTY
  async findOneForFaculty(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
    levelId: number,
  ) {
    await this.checkFacultyOwnership(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    return this.checkLevelPath(rubricId, levelId);
  }

  // GET ONE LEVEL - STUDENT
  async findOneForStudent(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
    levelId: number,
  ) {
    await this.checkStudentAccess(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    return this.checkLevelPath(rubricId, levelId);
  }

  // UPDATE LEVEL
  async update(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
    levelId: number,
    dto: UpdatePerformanceLevelDto,
  ) {
    await this.checkFacultyOwnership(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    const level = await this.checkLevelPath(rubricId, levelId);

    const minimumPercentage =
      dto.minimumPercentage ?? Number(level.minimumPercentage);

    const maximumPercentage =
      dto.maximumPercentage ?? Number(level.maximumPercentage);

    await this.validateRange(
      rubricId,
      minimumPercentage,
      maximumPercentage,
      levelId,
    );

    return this.prisma.rubricPerformanceLevel.update({
      where: { performanceLevelId: levelId },
      data: {
        ...(dto.levelName !== undefined && {
          levelName: dto.levelName,
        }),
        ...(dto.minimumPercentage !== undefined && {
          minimumPercentage: dto.minimumPercentage,
        }),
        ...(dto.maximumPercentage !== undefined && {
          maximumPercentage: dto.maximumPercentage,
        }),
        ...(dto.description !== undefined && {
          description: dto.description,
        }),
      },
    });
  }

  // DELETE LEVEL
  async remove(
    userId: number,
    assignmentId: number,
    categoryId: number,
    rubricId: number,
    levelId: number,
  ) {
    await this.checkFacultyOwnership(
      userId,
      assignmentId,
      categoryId,
      rubricId,
    );

    await this.checkLevelPath(rubricId, levelId);

    const scoreCount = await this.prisma.rubricScore.count({
      where: { performanceLevelId: levelId },
    });

    if (scoreCount > 0) {
      throw new BadRequestException(
        'Cannot delete this performance level because it has already been used in grading.',
      );
    }

    await this.prisma.rubricPerformanceLevel.delete({
      where: { performanceLevelId: levelId },
    });

    return {
      message: 'Performance level deleted successfully.',
    };
  }
}
