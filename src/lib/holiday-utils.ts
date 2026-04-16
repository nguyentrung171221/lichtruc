import { format, isWeekend } from 'date-fns';
import { CustomHoliday } from '../types';

export const VIETNAM_FIXED_HOLIDAYS = [
  { month: 0, day: 1, name: 'Tết Dương Lịch' },
  { month: 3, day: 30, name: 'Ngày Giải Phóng Miền Nam' },
  { month: 4, day: 1, name: 'Ngày Quốc Tế Lao Động' },
  { month: 8, day: 2, name: 'Ngày Quốc Khánh' },
];

export function isHoliday(date: Date, customHolidays: CustomHoliday[]): { isHoliday: boolean; name?: string } {
  const month = date.getMonth();
  const day = date.getDate();
  const dateStr = format(date, 'yyyy-MM-dd');

  // Check fixed holidays
  const fixed = VIETNAM_FIXED_HOLIDAYS.find(h => h.month === month && h.day === day);
  if (fixed) return { isHoliday: true, name: fixed.name };

  // Check custom holidays
  const custom = customHolidays.find(h => h.date === dateStr);
  if (custom) return { isHoliday: true, name: custom.name };

  return { isHoliday: false };
}

export function isSpecialDay(date: Date, customHolidays: CustomHoliday[]): { isSpecial: boolean; name?: string } {
  const holiday = isHoliday(date, customHolidays);
  if (holiday.isHoliday) return { isSpecial: true, name: holiday.name };
  if (isWeekend(date)) return { isSpecial: true, name: format(date, 'EEEE') === 'Saturday' ? 'Thứ 7' : 'Chủ Nhật' };
  return { isSpecial: false };
}
