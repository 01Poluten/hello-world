import type { Employee } from "@/types";
import { createMemberService } from "./member";

export const employeeService = createMemberService<Employee>("employees");
export const { list: getEmployees, create: createEmployee, update: updateEmployee, remove: deleteEmployee } = employeeService;
