import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';
import { DaySchedule, Employee, ShiftType } from '../types';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface ScheduleCalendarProps {
  currentMonth: Date;
  schedule: DaySchedule[];
  team: Employee[];
}

const SHIFT_LABELS: Record<ShiftType, string> = {
  SUPERVISOR_24_7: 'Giám sát 24/7',
  ROTATING_DUTY: 'Trực luân phiên',
  NORMAL_WORK: 'Làm việc bình thường',
  DUTY_24H: 'Trực 24h',
  OFF_AFTER_DUTY: 'Nghỉ sau trực',
  OFF: 'Nghỉ',
};

const SHIFT_COLORS: Record<ShiftType, string> = {
  SUPERVISOR_24_7: 'bg-blue-500',
  ROTATING_DUTY: 'bg-orange-500',
  NORMAL_WORK: 'bg-green-500',
  DUTY_24H: 'bg-red-500',
  OFF_AFTER_DUTY: 'bg-gray-400',
  OFF: 'bg-slate-200 text-slate-500',
};

export function ScheduleCalendar({ currentMonth, schedule, team }: ScheduleCalendarProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
      {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day) => (
        <div key={day} className="bg-slate-50 p-2 text-center text-sm font-semibold text-slate-600">
          {day}
        </div>
      ))}
      {days.map((day, idx) => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const daySchedule = schedule.find((s) => s.date === dateStr);
        const isCurrentMonth = isSameMonth(day, monthStart);

        return (
          <div
            key={dateStr}
            className={cn(
              "min-h-[120px] bg-white p-2 flex flex-col gap-1 transition-colors hover:bg-slate-50",
              !isCurrentMonth && "bg-slate-50/50 text-slate-400",
              isToday(day) && "ring-2 ring-blue-500 ring-inset"
            )}
          >
            <div className="flex justify-between items-start mb-1">
              <span className={cn("text-sm font-medium", isToday(day) && "text-blue-600")}>
                {format(day, 'd')}
              </span>
              {daySchedule?.isHoliday && (
                <Badge variant="destructive" className="text-[10px] px-1 py-0 h-4">
                  {daySchedule.holidayName || 'Lễ'}
                </Badge>
              )}
            </div>
            
            <div className="flex flex-col gap-1 overflow-y-auto max-h-[100px] scrollbar-hide">
              {daySchedule?.shifts.map((shift) => {
                const employee = team.find((e) => e.id === shift.employeeId);
                if (!employee) return null;
                if (shift.type === 'OFF') return null;

                return (
                  <div
                    key={employee.id}
                    className={cn(
                      "text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 text-white truncate",
                      SHIFT_COLORS[shift.type]
                    )}
                    title={`${employee.name}: ${SHIFT_LABELS[shift.type]}`}
                  >
                    <span className="font-bold w-3 shrink-0">{employee.name.charAt(0)}</span>
                    <span className="truncate">{employee.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
