import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { DepartmentModule } from './department/department.module.js';
import { StudentModule } from './student/student.module.js';
import { FacultyModule } from './faculty/faculty.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    DepartmentModule,
    StudentModule,
    FacultyModule,
  ],
  controllers: [AppController],
})
export class AppModule {}