import React from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend } from 'date-fns';
import { DaySchedule, Employee, ShiftType } from '../types';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

interface ScheduleTableProps {
  currentMonth: Date;
  schedule: DaySchedule[];
  team: Employee[];
}

const SHIFT_SYMBOLS: Record<ShiftType, string> = {
  SUPERVISOR_24_7: 'GS',
  ROTATING_DUTY: 'T',
  NORMAL_WORK: 'X',
  DUTY_24H: '24h',
  OFF_AFTER_DUTY: 'N',
  OFF: '-',
};

const SHIFT_BG: Record<ShiftType, string> = {
  SUPERVISOR_24_7: 'bg-blue-100 text-blue-700 border-blue-200',
  ROTATING_DUTY: 'bg-orange-100 text-orange-700 border-orange-200',
  NORMAL_WORK: 'bg-green-100 text-green-700 border-green-200',
  DUTY_24H: 'bg-red-100 text-red-700 border-red-200',
  OFF_AFTER_DUTY: 'bg-slate-100 text-slate-400 border-slate-200',
  OFF: 'bg-transparent text-slate-300 border-transparent',
};

export function ScheduleTable({ currentMonth, schedule, team }: ScheduleTableProps) {
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div className="rounded-md border overflow-x-auto bg-white">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50">
            <TableHead className="sticky left-0 bg-slate-50 z-20 w-[150px] border-r font-bold">
              Nhân viên
            </TableHead>
            {days.map((day) => (
              <TableHead 
                key={day.toISOString()} 
                className={cn(
                  "text-center p-2 min-w-[45px] border-r",
                  isWeekend(day) && "bg-orange-50 text-orange-600"
                )}
              >
                <div className="text-[10px] uppercase">{format(day, 'EEE')}</div>
                <div className="text-sm font-bold">{format(day, 'd')}</div>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {team.map((employee) => (
            <TableRow key={employee.id} className="hover:bg-slate-50/50">
              <TableCell className="sticky left-0 bg-white z-10 font-medium border-r shadow-[2px_0_5px_-2px_rgba(0,0,0,0.1)]">
                {employee.name}
              </TableCell>
              {days.map((day) => {
                const dateStr = format(day, 'yyyy-MM-dd');
                const daySchedule = schedule.find((s) => s.date === dateStr);
                const shift = daySchedule?.shifts.find((s) => s.employeeId === employee.id);
                
                return (
                  <TableCell 
                    key={day.toISOString()} 
                    className={cn(
                      "p-1 text-center border-r",
                      isWeekend(day) && "bg-orange-50/30"
                    )}
                  >
                    {shift && shift.type !== 'OFF' ? (
                      <div 
                        className={cn(
                          "inline-flex items-center justify-center w-8 h-8 rounded-md text-[10px] font-bold border transition-transform hover:scale-110",
                          SHIFT_BG[shift.type]
                        )}
                        title={employee.name}
                      >
                        {SHIFT_SYMBOLS[shift.type]}
                      </div>
                    ) : (
                      <span className="text-slate-200">-</span>
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      <div className="p-4 bg-slate-50 border-t flex flex-wrap gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-blue-500"></div>
          <span>GS: Giám sát 24/7</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-orange-500"></div>
          <span>T: Trực luân phiên</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-green-500"></div>
          <span>X: Làm việc bình thường</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-500"></div>
          <span>24h: Trực 24h (Lễ/T7/CN)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-gray-400"></div>
          <span>N: Nghỉ sau trực</span>
        </div>
      </div>
    </div>
  );
}
