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
  if (team.length === 0) return [];

  let currentDate = startDate;
  const rotationStart = parseISO(config.rotationStartDate);

  while (currentDate <= endDate) {
    const dateStr = format(currentDate, 'yyyy-MM-dd');
    const { isSpecial, name: holidayName } = isSpecialDay(currentDate, config.customHolidays);
    
    const dayIndex = differenceInDays(currentDate, rotationStart);
    if (isNaN(dayIndex)) {
      currentDate = addDays(currentDate, 1);
      continue;
    }
    
    // Rotation cycle every 3 days
    const rotationCycle = Math.floor(dayIndex / 3);
    
    const shifts: Shift[] = [];

    // Check who was on 24h duty yesterday to give them the day off
    const yesterday = addDays(currentDate, -1);
    const { isSpecial: wasYesterdaySpecial } = isSpecialDay(yesterday, config.customHolidays);
    let offIds: string[] = [];
    
    if (wasYesterdaySpecial) {
      const yesterdayDayIndex = differenceInDays(yesterday, rotationStart);
      const yesterdayRotationCycle = Math.floor(yesterdayDayIndex / 3);
      // On special days, we pick 2 people for 24h duty
      const offIdx1 = (yesterdayRotationCycle * 2) % team.length;
      const offIdx2 = (yesterdayRotationCycle * 2 + 1) % team.length;
      offIds = [team[offIdx1].id, team[offIdx2].id];
    }

    if (isSpecial) {
      // Weekend/Holiday: 2 people 24h duty, 5 people normal work
      const dutyIdx1 = (rotationCycle * 2) % team.length;
      const dutyIdx2 = (rotationCycle * 2 + 1) % team.length;

      team.forEach((employee, idx) => {
        if (idx === dutyIdx1 || idx === dutyIdx2) {
          shifts.push({ employeeId: employee.id, type: 'DUTY_24H' });
        } else {
          shifts.push({ employeeId: employee.id, type: 'NORMAL_WORK' });
        }
      });
    } else {
      // Normal Day: 1 Supervisor, 2 Rotating, 1 Normal, others Off
      // Total 4 people working
      
      // We pick indices starting from rotationCycle to ensure everyone rotates through all roles
      // Supervisor is the first available person in the rotation sequence
      let poolIndices = [];
      for (let i = 0; i < team.length; i++) {
        poolIndices.push((rotationCycle + i) % team.length);
      }

      let assignedCount = 0;
      let supervisorAssigned = false;
      let rotatingAssigned = 0;
      let normalAssigned = 0;

      // First, mark those who MUST be off
      const currentDayOffIds = [...offIds];

      // Assign roles based on priority and availability
      poolIndices.forEach((teamIdx) => {
        const employee = team[teamIdx];
        
        if (currentDayOffIds.includes(employee.id)) {
          shifts.push({ employeeId: employee.id, type: 'OFF_AFTER_DUTY' });
          return;
        }

        if (!supervisorAssigned) {
          shifts.push({ employeeId: employee.id, type: 'SUPERVISOR_24_7' });
          supervisorAssigned = true;
          assignedCount++;
        } else if (rotatingAssigned < 2) {
          shifts.push({ employeeId: employee.id, type: 'ROTATING_DUTY' });
          rotatingAssigned++;
          assignedCount++;
        } else if (normalAssigned < 1) {
          shifts.push({ employeeId: employee.id, type: 'NORMAL_WORK' });
          normalAssigned++;
          assignedCount++;
        } else {
          shifts.push({ employeeId: employee.id, type: 'OFF' });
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
