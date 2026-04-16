import { addDays, format, differenceInDays, parseISO, isSameDay } from 'date-fns';
import { Employee, DaySchedule, ScheduleConfig, ShiftType, Shift } from '../types';
import { isSpecialDay } from './holiday-utils';

export function generateSchedule(
  startDate: Date,
  endDate: Date,
  config: ScheduleConfig
): DaySchedule[] {
  const schedule: DaySchedule[] = [];
  const team = config.team;
  const N = team.length;
  if (N === 0) return [];

  let currentDate = startDate;
  const rotationStart = parseISO(config.rotationStartDate);

  while (currentDate <= endDate) {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const { isSpecial, name: holidayName } = isSpecialDay(currentDate, config.customHolidays);
    
    // Use differenceInDays to get a stable index relative to the start date
    const dayIndex = differenceInDays(currentDate, rotationStart);
    
    const shifts: Shift[] = [];

    // We use a deterministic pattern based on (personIndex - dayIndex) % N
    // This ensures every person follows the exact same sequence of roles, just shifted.
    
    // Define the role indices for a given day
    const d1 = 0;
    const d2 = Math.floor(N / 2);
    
    const off1 = (d1 - 1 + N) % N;
    const off2 = (d2 - 1 + N) % N;
    
    const normal1 = (d1 + 1) % N;
    const normal2 = (d2 + 1) % N;

    team.forEach((employee, personIdx) => {
      // Calculate the relative position in the rotation pattern
      let k = (personIdx - dayIndex) % N;
      if (k < 0) k += N;

      if (k === d1 || k === d2) {
        // 2 people always on 24h duty
        shifts.push({ employeeId: employee.id, type: 'DUTY_24H' });
      } else if (k === off1 || k === off2) {
        // These people were on duty yesterday, so they get the day off
        shifts.push({ employeeId: employee.id, type: 'OFF_AFTER_DUTY' });
      } else if (!isSpecial && (k === normal1 || k === normal2)) {
        // 2 people on normal work, but only on weekdays
        shifts.push({ employeeId: employee.id, type: 'NORMAL_WORK' });
      } else {
        // Everyone else is off
        shifts.push({ employeeId: employee.id, type: 'OFF' });
      }
    });

    schedule.push({
      date: dateStr,
      shifts,
      isHoliday: isSpecial,
      holidayName
    });

    currentDate = addDays(currentDate, 1);
  }

  return schedule;
}
