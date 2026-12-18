import type { Teacher } from "@/types";
import { createMemberService } from "./member";

export const teacherService = createMemberService<Teacher>("teachers");
export const { list: getTeachers, create: createTeacher, update: updateTeacher, remove: deleteTeacher } = teacherService;
