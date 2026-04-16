/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import { 
  Calendar as CalendarIcon, 
  Users, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Download,
  Info
} from 'lucide-react';
import { Toaster, toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';

import { Employee, CustomHoliday, ScheduleConfig, DaySchedule } from './types';
import { generateSchedule } from './lib/schedule-logic';
import { ScheduleCalendar } from './components/ScheduleCalendar';
import { ScheduleTable } from './components/ScheduleTable';
import { ScheduleStats } from './components/ScheduleStats';
import { EmployeeManager } from './components/EmployeeManager';
import { HolidayManager } from './components/HolidayManager';
import { cn } from '@/lib/utils';

const DEFAULT_TEAM: Employee[] = [
  { id: '1', name: 'Nguyễn Văn A', role: 'ROTATING', color: '#3b82f6' },
  { id: '2', name: 'Trần Thị B', role: 'ROTATING', color: '#10b981' },
  { id: '3', name: 'Lê Văn C', role: 'ROTATING', color: '#f59e0b' },
  { id: '4', name: 'Phạm Thị D', role: 'ROTATING', color: '#ef4444' },
  { id: '5', name: 'Hoàng Văn E', role: 'ROTATING', color: '#8b5cf6' },
  { id: '6', name: 'Vũ Thị F', role: 'ROTATING', color: '#ec4899' },
  { id: '7', name: 'Đặng Văn G', role: 'ROTATING', color: '#06b6d4' },
];

export default function App() {
  const [viewMode, setViewMode] = React.useState<'calendar' | 'table'>('table');
  const [config, setConfig] = React.useState<ScheduleConfig>(() => {
    try {
      const saved = localStorage.getItem('schedule_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.team) && parsed.team.length === 7) {
          return parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load schedule config", e);
    }
    return {
      team: DEFAULT_TEAM,
      customHolidays: [],
      rotationStartDate: format(new Date(), 'yyyy-MM-dd'),
    };
  });

  const [currentMonth, setCurrentMonth] = React.useState(new Date());
  const [schedule, setSchedule] = React.useState<DaySchedule[]>([]);

  React.useEffect(() => {
    try {
      const start = startOfMonth(subMonths(currentMonth, 1));
      const end = endOfMonth(addMonths(currentMonth, 1));
      const newSchedule = generateSchedule(start, end, config);
      if (Array.isArray(newSchedule)) {
        setSchedule(newSchedule);
      } else {
        setSchedule([]);
      }
      localStorage.setItem('schedule_config', JSON.stringify(config));
    } catch (e) {
      console.error("Error generating schedule", e);
      setSchedule([]);
      toast.error("Có lỗi khi tính toán lịch trực");
    }
  }, [config, currentMonth]);

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const exportToCSV = () => {
    try {
      const headers = ['Ngày', 'Nhân viên', 'Loại ca', 'Ghi chú'];
      const rows = schedule
        .filter(day => {
          const d = new Date(day.date);
          return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
        })
        .flatMap(day => 
          day.shifts.map(shift => [
            day.date,
            config.team.find(e => e.id === shift.employeeId)?.name || 'Unknown',
            shift.type,
            day.holidayName || ''
          ])
        );

      const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `lich_truc_${format(currentMonth, 'MM_yyyy')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Đã xuất lịch trực ra file CSV');
    } catch (e) {
      toast.error("Lỗi khi xuất file CSV");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Quản Lý Lịch Trực</h1>
              <p className="text-slate-500">Hệ thống sắp xếp lịch làm việc tự động cho team 7 người</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="w-4 h-4 mr-2" />
                Xuất CSV
              </Button>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Info className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">Quy tắc trực</h4>
                    <p className="text-sm text-muted-foreground">
                      - 2 người Giám sát, 5 người Luân phiên.<br/>
                      - Ngày thường: 1 Giám sát, 2 Luân phiên, 1 Bình thường.<br/>
                      - Cuối tuần/Lễ: 2 người trực 24h, nghỉ ngày hôm sau.<br/>
                      - Chu kỳ xoay vòng: 3 ngày.
                    </p>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </header>

          <Tabs defaultValue="calendar" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="calendar" className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                Lịch Trực
              </TabsTrigger>
              <TabsTrigger value="team" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                Nhân Viên
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Cấu Hình
              </TabsTrigger>
            </TabsList>

            <TabsContent value="calendar" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div className="space-y-1">
                    <CardTitle className="text-xl">
                      Tháng {format(currentMonth, 'MM / yyyy')}
                    </CardTitle>
                    <CardDescription>Xem và quản lý lịch trực hàng ngày</CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex bg-slate-100 p-1 rounded-md border">
                      <Button 
                        variant={viewMode === 'table' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        className="h-7 text-xs"
                        onClick={() => setViewMode('table')}
                      >
                        Dạng bảng
                      </Button>
                      <Button 
                        variant={viewMode === 'calendar' ? 'secondary' : 'ghost'} 
                        size="sm" 
                        className="h-7 text-xs"
                        onClick={() => setViewMode('calendar')}
                      >
                        Dạng lịch
                      </Button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date())}>
                        Hôm nay
                      </Button>
                      <Button variant="outline" size="icon" onClick={handleNextMonth}>
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {viewMode === 'calendar' ? (
                    <ScheduleCalendar 
                      currentMonth={currentMonth} 
                      schedule={schedule} 
                      team={config.team} 
                    />
                  ) : (
                    <ScheduleTable 
                      currentMonth={currentMonth} 
                      schedule={schedule} 
                      team={config.team} 
                    />
                  )}
                </CardContent>
              </Card>

              <ScheduleStats 
                schedule={schedule.filter(day => {
                  const d = new Date(day.date);
                  return d.getMonth() === currentMonth.getMonth() && d.getFullYear() === currentMonth.getFullYear();
                })}
                team={config.team}
                monthName={format(currentMonth, 'MM / yyyy')}
              />
            </TabsContent>

            <TabsContent value="team">
              <Card>
                <CardHeader>
                  <CardTitle>Danh sách nhân viên</CardTitle>
                  <CardDescription>Quản lý vai trò và thông tin nhân sự</CardDescription>
                </CardHeader>
                <CardContent>
                  <EmployeeManager 
                    employees={config.team} 
                    onUpdate={(team) => setConfig({ ...config, team })} 
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Cấu hình chung</CardTitle>
                  <CardDescription>Điều chỉnh các tham số hệ thống</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Ngày bắt đầu chu kỳ xoay vòng (3 ngày)</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-[240px] justify-start text-left font-normal",
                            !config.rotationStartDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {config.rotationStartDate ? format(new Date(config.rotationStartDate), "dd/MM/yyyy") : <span>Chọn ngày</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={new Date(config.rotationStartDate)}
                          onSelect={(date) => date && setConfig({ ...config, rotationStartDate: format(date, 'yyyy-MM-dd') })}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <p className="text-xs text-slate-500">Lịch trực sẽ tự động tính toán dựa trên ngày mốc này.</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Ngày lễ tùy chỉnh</CardTitle>
                  <CardDescription>Thêm các ngày nghỉ đặc biệt của riêng bạn</CardDescription>
                </CardHeader>
                <CardContent>
                  <HolidayManager 
                    holidays={config.customHolidays} 
                    onUpdate={(customHolidays) => setConfig({ ...config, customHolidays })} 
                  />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
        <Toaster position="top-right" />
      </div>
  );
}
