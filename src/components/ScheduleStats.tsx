import React from 'react';
import { DaySchedule, Employee, ShiftType } from '../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ScheduleStatsProps {
  schedule: DaySchedule[];
  team: Employee[];
  monthName: string;
}

const SHIFT_WEIGHTS: Partial<Record<ShiftType, string>> = {
  SUPERVISOR_24_7: 'Giám sát 24/7',
  ROTATING_DUTY: 'Trực luân phiên',
  NORMAL_WORK: 'Làm việc bình thường',
  DUTY_24H: 'Trực 24h',
};

export function ScheduleStats({ schedule, team, monthName }: ScheduleStatsProps) {
  const stats = team.map(employee => {
    const counts = {
      DUTY_24H: 0,
      NORMAL_WORK: 0,
      TOTAL_WORK: 0
    };

    schedule.forEach(day => {
      const shift = day.shifts.find(s => s.employeeId === employee.id);
      if (shift) {
        if (shift.type === 'DUTY_24H') counts.DUTY_24H++;
        if (shift.type === 'NORMAL_WORK') counts.NORMAL_WORK++;
        
        if (['DUTY_24H', 'NORMAL_WORK'].includes(shift.type)) {
          counts.TOTAL_WORK++;
        }
      }
    });

    return {
      name: employee.name,
      ...counts
    };
  });

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="text-lg">Thống kê công việc - {monthName}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nhân viên</TableHead>
              <TableHead className="text-center">Trực 24h</TableHead>
              <TableHead className="text-center">Làm việc bình thường</TableHead>
              <TableHead className="text-center font-bold">Tổng ngày đi làm</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stats.map((stat) => (
              <TableRow key={stat.name}>
                <TableCell className="font-medium">{stat.name}</TableCell>
                <TableCell className="text-center">{stat.DUTY_24H}</TableCell>
                <TableCell className="text-center">{stat.NORMAL_WORK}</TableCell>
                <TableCell className="text-center font-bold text-blue-600">{stat.TOTAL_WORK}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
