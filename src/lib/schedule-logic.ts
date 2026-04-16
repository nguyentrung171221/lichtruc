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
    
    // We use a rotation cycle to pick people. 
    // Since 2 people are on 24h duty every day, we can use (dayIndex * 2) % team.length
    const dutyIdx1 = (dayIndex * 2) % team.length;
    const dutyIdx2 = (dayIndex * 2 + 1) % team.length;
    
    const dutyPerson1 = team[dutyIdx1];
    const dutyPerson2 = team[dutyIdx2];

    // Who was on 24h duty yesterday?
    const yesterday = addDays(currentDate, -1);
    const yesterdayDayIndex = differenceInDays(yesterday, rotationStart);
    let offIds: string[] = [];
    if (!isNaN(yesterdayDayIndex)) {
      const yDutyIdx1 = (yesterdayDayIndex * 2) % team.length;
      const yDutyIdx2 = (yesterdayDayIndex * 2 + 1) % team.length;
      offIds = [team[yDutyIdx1].id, team[yDutyIdx2].id];
    }

    const shifts: Shift[] = [];

    // 1. Assign 24h Duty
    shifts.push({ employeeId: dutyPerson1.id, type: 'DUTY_24H' });
    shifts.push({ employeeId: dutyPerson2.id, type: 'DUTY_24H' });

    // 2. Assign OFF for yesterday's duty people
    offIds.forEach(id => {
      // Only if they are not already assigned as duty today (shouldn't happen with 7 people and 2/day)
      if (!shifts.find(s => s.employeeId === id)) {
        shifts.push({ employeeId: id, type: 'OFF_AFTER_DUTY' });
      }
    });

    // 3. Assign Normal Work (only on weekdays)
    if (!isSpecial) {
      // Need 2 more people for normal work
      // Pick people who are not on duty and not off
      let normalAssigned = 0;
      // We pick them from the rotation sequence as well to be fair
      for (let i = 0; i < team.length; i++) {
        const idx = (dayIndex * 2 + 2 + i) % team.length;
        const person = team[idx];
        if (!shifts.find(s => s.employeeId === person.id) && normalAssigned < 2) {
          shifts.push({ employeeId: person.id, type: 'NORMAL_WORK' });
          normalAssigned++;
        }
      }
    }

    // 4. Everyone else is OFF
    team.forEach(person => {
      if (!shifts.find(s => s.employeeId === person.id)) {
        shifts.push({ employeeId: person.id, type: 'OFF' });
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
