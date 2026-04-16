export type Role = 'SUPERVISOR' | 'ROTATING';

export type ShiftType = 
  | 'SUPERVISOR_24_7' 
  | 'ROTATING_DUTY' 
  | 'NORMAL_WORK' 
  | 'DUTY_24H' 
  | 'OFF_AFTER_DUTY' 
  | 'OFF';

export interface Employee {
  id: string;
  name: string;
  role: Role;
  color: string;
}

export interface Shift {
  employeeId: string;
  type: ShiftType;
}

export interface DaySchedule {
  date: string; // ISO format YYYY-MM-DD
  shifts: Shift[];
  isHoliday: boolean;
  holidayName?: string;
}

export interface CustomHoliday {
  id: string;
  date: string;
  name: string;
}

export interface ScheduleConfig {
  team: Employee[];
  customHolidays: CustomHoliday[];
  rotationStartDate: string;
}
