
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { randomBytes } from 'node:crypto';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  // Faculty: Create a course with an automatically generated code
  async create(userId: number, dto: CreateCourseDto) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { userId },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found.');
    }

    let code: string;
    let existingCourse;

    do {
      code = `CRS-${randomBytes(4).toString('hex').toUpperCase()}`;

      existingCourse = await this.prisma.course.findUnique({
        where: { code },
      });
    } while (existingCourse);

    try {
      return await this.prisma.course.create({
        data: {
          facultyId: faculty.facultyId,
          code,
          title: dto.title,
          description: dto.description,
        },
      });
    } catch (error) {
      // Handle the unlikely case of a duplicate generated code
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Generated course code already exists. Please try again.',
        );
      }

      throw error;
    }
  }

  // Faculty: View their own courses
  async findAll(userId: number) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { userId },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found.');
    }

    return this.prisma.course.findMany({
      where: {
        facultyId: faculty.facultyId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Faculty: View one of their own courses
  async findOne(userId: number, courseId: number) {
    const faculty = await this.prisma.faculty.findUnique({
      where: { userId },
    });

    if (!faculty) {
      throw new NotFoundException('Faculty profile not found.');
    }

    const course = await this.prisma.course.findFirst({
      where: {
        courseId,
        facultyId: faculty.facultyId,
      },
    });

    if (!course) {
      throw new NotFoundException('Course not found.');
    }

    return course;
  }

  // Faculty: Update their own course
  async update(
    userId: number,
    courseId: number,
    dto: UpdateCourseDto,
  ) {
    if (Object.keys(dto).length === 0) {
      throw new BadRequestException(
        'At least one field must be provided.',
      );
    }

    const course = await this.findOne(userId, courseId);

    if (dto.code !== undefined) {
      throw new BadRequestException(
        'Course codes are generated automatically and cannot be changed.',
      );
    }

    return this.prisma.course.update({
      where: { courseId },
      data: dto,
    });
  }

  // Faculty: Delete their own course
  async remove(userId: number, courseId: number) {
    const course = await this.findOne(userId, courseId);
    
    const relatedRecords = await this.prisma.course.findUnique({
      where: { courseId },
      include: {
        _count: {
          select: {
            enrollments: true,
            courseOutcomes: true,
            assignments: true,
          },
        },
      },
    });
console.log('Related records:', relatedRecords?._count);
    if (
      relatedRecords &&
      (
        relatedRecords._count.enrollments > 0 ||
        relatedRecords._count.courseOutcomes > 0 ||
        relatedRecords._count.assignments > 0
      )
    ) {
      throw new BadRequestException(
        'Cannot delete a course that has enrollments, course outcomes, or assignments.',
      );
    }

    return this.prisma.course.delete({
      where: { courseId: course.courseId },
    });
  }

  

}
