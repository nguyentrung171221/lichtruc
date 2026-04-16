import React from 'react';
import { CustomHoliday } from '../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { CalendarIcon, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';

interface HolidayManagerProps {
  holidays: CustomHoliday[];
  onUpdate: (holidays: CustomHoliday[]) => void;
}

export function HolidayManager({ holidays, onUpdate }: HolidayManagerProps) {
  if (!Array.isArray(holidays)) return null;
  const [newName, setNewName] = React.useState('');
  const [newDate, setNewDate] = React.useState<Date | undefined>(new Date());

  const addHoliday = () => {
    if (!newName.trim() || !newDate) return;
    const holiday: CustomHoliday = {
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      date: format(newDate, 'yyyy-MM-dd'),
    };
    onUpdate([...holidays, holiday]);
    setNewName('');
  };

  const removeHoliday = (id: string) => {
    onUpdate(holidays.filter(h => h.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-end bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="flex-1 space-y-2">
          <Label>Tên ngày lễ</Label>
          <Input 
            value={newName} 
            onChange={(e) => setNewName(e.target.value)} 
            placeholder="Ví dụ: Nghỉ lễ công ty..."
          />
        </div>
        <div className="w-48 space-y-2">
          <Label>Ngày</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !newDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {newDate ? format(newDate, "dd/MM/yyyy") : <span>Chọn ngày</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={newDate}
                onSelect={setNewDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <Button onClick={addHoliday} className="shrink-0">
          Thêm lễ
        </Button>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên ngày lễ</TableHead>
              <TableHead>Ngày</TableHead>
              <TableHead className="w-24 text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {holidays.map((holiday) => (
              <TableRow key={holiday.id}>
                <TableCell className="font-medium">{holiday.name}</TableCell>
                <TableCell>{format(new Date(holiday.date), "dd/MM/yyyy")}</TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeHoliday(holiday.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {holidays.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8 text-slate-500">
                  Chưa có ngày lễ tùy chỉnh nào.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
