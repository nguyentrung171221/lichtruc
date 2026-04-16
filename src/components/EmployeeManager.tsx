import React from 'react';
import { Employee, Role } from '../types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, UserPlus } from 'lucide-react';

interface EmployeeManagerProps {
  employees: Employee[];
  onUpdate: (employees: Employee[]) => void;
}

export function EmployeeManager({ employees, onUpdate }: EmployeeManagerProps) {
  if (!Array.isArray(employees)) return null;
  const [newName, setNewName] = React.useState('');
  const [newRole, setNewRole] = React.useState<Role>('ROTATING');

  const addEmployee = () => {
    if (!newName.trim()) return;
    const newEmployee: Employee = {
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      role: newRole,
      color: `#${Math.floor(Math.random()*16777215).toString(16)}`,
    };
    onUpdate([...employees, newEmployee]);
    setNewName('');
  };

  const removeEmployee = (id: string) => {
    onUpdate(employees.filter(e => e.id !== id));
  };

  const updateRole = (id: string, role: Role) => {
    onUpdate(employees.map(e => e.id === id ? { ...e, role } : e));
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 items-end bg-slate-50 p-4 rounded-lg border border-slate-200">
        <div className="flex-1 space-y-2">
          <Label htmlFor="name">Tên nhân viên</Label>
          <Input 
            id="name" 
            value={newName} 
            onChange={(e) => setNewName(e.target.value)} 
            placeholder="Nhập tên..."
          />
        </div>
        <div className="w-48 space-y-2">
          <Label>Vai trò</Label>
          <Select value={newRole} onValueChange={(v: Role) => setNewRole(v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="SUPERVISOR">Giám sát (24/7)</SelectItem>
              <SelectItem value="ROTATING">Luân phiên</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={addEmployee} className="shrink-0">
          <UserPlus className="w-4 h-4 mr-2" />
          Thêm
        </Button>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead className="w-24 text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {employees.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell className="font-medium">{employee.name}</TableCell>
                <TableCell>
                  <Select 
                    value={employee.role} 
                    onValueChange={(v: Role) => updateRole(employee.id, v)}
                  >
                    <SelectTrigger className="w-40 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SUPERVISOR">Giám sát (24/7)</SelectItem>
                      <SelectItem value="ROTATING">Luân phiên</SelectItem>
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => removeEmployee(employee.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8 text-slate-500">
                  Chưa có nhân viên nào.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
