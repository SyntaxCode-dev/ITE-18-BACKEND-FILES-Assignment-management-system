
import { IsInt, Min } from 'class-validator';

export class UpdateStudentDepartmentDto {
  @IsInt()
  @Min(1)
  departmentId: number;
}