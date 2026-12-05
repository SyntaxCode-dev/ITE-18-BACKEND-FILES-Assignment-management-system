
import {
  Injectable,
  NotFoundException,
  ConflictException,
  
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { EnrollCourseDto } from './dto/enroll-course.dto.js';

@Injectable()
export class EnrollmentService {
  constructor(private prisma: PrismaService) {}

  // Student: Enroll in a course using its code
  async enroll(userId: number, dto: EnrollCourseDto) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    const course = await this.prisma.course.findUnique({
      where: { code: dto.code },
    });

    if (!course) {
      throw new NotFoundException('Course not found.');
    }

    const existingEnrollment = await this.prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: student.studentId,
          courseId: course.courseId,
        },
      },
    });

    if (existingEnrollment?.status === 'Active') {
      throw new ConflictException(
        'You are already enrolled in this course.',
      );
    }

    if (existingEnrollment?.status === 'Dropped') {
      return this.prisma.enrollment.update({
        where: {
          enrollmentId: existingEnrollment.enrollmentId,
        },
        data: {
          status: 'Active',
        },
        include: {
          course: true,
        },
      });
    }

    return this.prisma.enrollment.create({
      data: {
        studentId: student.studentId,
        courseId: course.courseId,
        status: 'Active',
      },
      include: {
        course: true,
      },
    });
  }

  // Student: View their enrolled courses
  async findMyCourses(userId: number) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    return this.prisma.enrollment.findMany({
      where: {
        studentId: student.studentId,
        status: 'Active',
      },
      include: {
        course: true,
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }

  // Faculty: View students enrolled in their course
  async findCourseStudents(userId: number, courseId: number) {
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

    return this.prisma.enrollment.findMany({
      where: {
        courseId,
        status: 'Active',
      },
      include: {
        student: true,
      },
      orderBy: {
        enrolledAt: 'desc',
      },
    });
  }


  // Student: Drop an enrolled course
  async dropCourse(userId: number, courseId: number) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found.');
    }

    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: student.studentId,
          courseId,
        },
      },
    });

    if (!enrollment || enrollment.status !== 'Active') {
      throw new NotFoundException('Active enrollment not found.');
    }

    return this.prisma.enrollment.update({
      where: {
        enrollmentId: enrollment.enrollmentId,
      },
      data: {
        status: 'Dropped',
      },
    });
  }
}
