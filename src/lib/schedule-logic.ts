import { addDays, format, differenceInDays, parseISO, isSameDay } from 'date-fns';
import { Employee, DaySchedule, ScheduleConfig, ShiftType, Shift } from '../types';
import { isSpecialDay } from './holiday-utils';

export function generateSchedule(
  startDate: Date,
  endDate: Date,
  config: ScheduleConfig
): DaySchedule[] {
  const schedule: DaySchedule[] = [];
  const supervisors = config.team.filter(e => e.role === 'SUPERVISOR');
  const rotating = config.team.filter(e => e.role === 'ROTATING');

  let currentDate = startDate;
  const rotationStart = parseISO(config.rotationStartDate);

  while (currentDate <= endDate) {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const { isSpecial, name: holidayName } = isSpecialDay(currentDate, config.customHolidays);
    const dayIndex = differenceInDays(currentDate, rotationStart);
    
    // Rotation logic: Every 3 days
    // We use dayIndex to determine who is on duty
    const rotationCycle = Math.floor(dayIndex / 3);
    
    const shifts: Shift[] = [];

    if (isSpecial) {
      // Weekend/Holiday Rule:
      // 2 people on 24h duty
      // These 2 get next day off
      // 5 people share work
      
      // For simplicity, we'll pick 2 people from the rotating pool for 24h duty
      // based on the rotation cycle
      const dutyIndex1 = rotationCycle % rotating.length;
      const dutyIndex2 = (rotationCycle + 1) % rotating.length;
      
      const dutyPerson1 = rotating[dutyIndex1];
      const dutyPerson2 = rotating[dutyIndex2];

      shifts.push({ employeeId: dutyPerson1.id, type: 'DUTY_24H' });
      shifts.push({ employeeId: dutyPerson2.id, type: 'DUTY_24H' });

      // The other 3 rotating + 2 supervisors share work
      // User said "5 người còn lại sẽ chia nhau làm việc mỗi ngày"
      // I'll assign them as NORMAL_WORK for now
      rotating.forEach((e, idx) => {
        if (idx !== dutyIndex1 && idx !== dutyIndex2) {
          shifts.push({ employeeId: e.id, type: 'NORMAL_WORK' });
        }
      });
      supervisors.forEach(e => {
        shifts.push({ employeeId: e.id, type: 'NORMAL_WORK' });
      });

    } else {
      // Normal Day Rule:
      // 1 Supervisor (24/7)
      // 2 Rotating (Luân phiên)
      // 1 Normal worker
      // Total 4 people
      
      // Check if anyone was on 24h duty yesterday
      const yesterday = addDays(currentDate, -1);
      const yesterdaySpecial = isSpecialDay(yesterday, config.customHolidays).isSpecial;
      let offIds: string[] = [];
      
      if (yesterdaySpecial) {
        const yesterdayRotationCycle = Math.floor(differenceInDays(yesterday, rotationStart) / 3);
        const offIndex1 = yesterdayRotationCycle % rotating.length;
        const offIndex2 = (yesterdayRotationCycle + 1) % rotating.length;
        offIds = [rotating[offIndex1].id, rotating[offIndex2].id];
      }

      // Supervisor (pick one)
      const supervisorIdx = rotationCycle % supervisors.length;
      shifts.push({ employeeId: supervisors[supervisorIdx].id, type: 'SUPERVISOR_24_7' });

      // Rotating people (pick 2 who are not off)
      let assignedRotating = 0;
      rotating.forEach((e, idx) => {
        if (offIds.includes(e.id)) {
          shifts.push({ employeeId: e.id, type: 'OFF_AFTER_DUTY' });
        } else if (assignedRotating < 2) {
          shifts.push({ employeeId: e.id, type: 'ROTATING_DUTY' });
          assignedRotating++;
        } else if (assignedRotating === 2) {
          shifts.push({ employeeId: e.id, type: 'NORMAL_WORK' });
          assignedRotating++;
        } else {
          shifts.push({ employeeId: e.id, type: 'OFF' });
        }
      });
    }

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
