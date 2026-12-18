import type { Student } from "@/types";
import { createMemberService } from "./member";

export const studentService = createMemberService<Student>("students");
export const { list: getStudents, create: createStudent, update: updateStudent, remove: deleteStudent } = studentService;
