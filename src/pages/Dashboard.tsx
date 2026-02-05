import { useState, useMemo, useEffect } from "react";
import { format, startOfWeek, addDays, isSameDay } from "date-fns";
import { de } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus, Users, Calendar, Trash2, Edit2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ShiftCard, type Shift, type ShiftType } from "@/components/ShiftCard";
import { EmployeeAvatar, type Employee } from "@/components/EmployeeAvatar";
import { ShiftDialog } from "@/components/ShiftDialog";
import { EmployeeDialog } from "@/components/EmployeeDialog";
import { LivingAppsService } from "@/services/livingAppsService";
import type { Employees as ApiEmployee, Shifts as ApiShift } from "@/types/app";

// Helper to convert API response to our types
function apiEmployeeToEmployee(apiEmp: ApiEmployee): Employee {
  return {
    record_id: apiEmp.record_id,
    id: apiEmp.record_id,
    name: apiEmp.fields.name || "",
    role: apiEmp.fields.role || "",
    color: apiEmp.fields.color || "#6366f1",
  };
}

function apiShiftToShift(apiShift: ApiShift): Shift {
  return {
    record_id: apiShift.record_id,
    id: apiShift.record_id,
    employee_id: apiShift.fields.employee_ref || "",
    date: apiShift.fields.date || "",
    type: (apiShift.fields.type || "morning") as ShiftType,
    start_time: apiShift.fields.start_time || "06:00",
    end_time: apiShift.fields.end_time || "14:00",
    notes: apiShift.fields.notes,
  };
}

export default function Dashboard() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [shiftDialogOpen, setShiftDialogOpen] = useState(false);
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<Shift | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>("");

  // Delete confirmation
  const [deleteShiftConfirm, setDeleteShiftConfirm] = useState<Shift | null>(null);
  const [deleteEmployeeConfirm, setDeleteEmployeeConfirm] = useState<Employee | null>(null);

  // Load data from API
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [employeesData, shiftsData] = await Promise.all([
          LivingAppsService.getEmployees(),
          LivingAppsService.getShifts(),
        ]);
        setEmployees(employeesData.map(apiEmployeeToEmployee));
        setShifts(shiftsData.map(apiShiftToShift));
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getShiftsForEmployeeAndDate = (employeeId: string, date: Date) => {
    const dateStr = format(date, "yyyy-MM-dd");
    return shifts.filter((s) => s.employee_id === employeeId && s.date === dateStr);
  };

  const stats = useMemo(() => {
    const weekShifts = shifts.filter((s) => {
      const shiftDate = new Date(s.date);
      return weekDays.some((d) => isSameDay(d, shiftDate));
    });
    return {
      totalShifts: weekShifts.length,
      morningShifts: weekShifts.filter((s) => s.type === "morning").length,
      afternoonShifts: weekShifts.filter((s) => s.type === "afternoon").length,
      nightShifts: weekShifts.filter((s) => s.type === "night").length,
    };
  }, [shifts, weekDays]);

  const handleAddShift = (date: Date, employeeId: string) => {
    setEditingShift(null);
    setSelectedDate(format(date, "yyyy-MM-dd"));
    setSelectedEmployeeId(employeeId);
    setShiftDialogOpen(true);
  };

  const handleEditShift = (shift: Shift) => {
    setEditingShift(shift);
    setShiftDialogOpen(true);
  };

  const handleSaveShift = async (shiftData: Omit<Shift, "id"> & { id?: string; record_id?: string }) => {
    try {
      if (shiftData.record_id) {
        // Update existing
        await LivingAppsService.updateShift(shiftData.record_id, {
          employee_ref: shiftData.employee_id,
          date: shiftData.date,
          type: shiftData.type,
          start_time: shiftData.start_time,
          end_time: shiftData.end_time,
          notes: shiftData.notes,
        });
        // Reload shifts
        const shiftsData = await LivingAppsService.getShifts();
        setShifts(shiftsData.map(apiShiftToShift));
      } else {
        // Create new
        await LivingAppsService.createShift({
          employee_ref: shiftData.employee_id,
          date: shiftData.date,
          type: shiftData.type,
          start_time: shiftData.start_time,
          end_time: shiftData.end_time,
          notes: shiftData.notes,
        });
        // Reload shifts
        const shiftsData = await LivingAppsService.getShifts();
        setShifts(shiftsData.map(apiShiftToShift));
      }
    } catch (error) {
      console.error("Failed to save shift:", error);
    }
  };

  const handleDeleteShift = async (shift: Shift) => {
    try {
      if (shift.record_id) {
        await LivingAppsService.deleteShift(shift.record_id);
      }
      setShifts((prev) => prev.filter((s) => s.id !== shift.id));
    } catch (error) {
      console.error("Failed to delete shift:", error);
    }
    setDeleteShiftConfirm(null);
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setEmployeeDialogOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setEmployeeDialogOpen(true);
  };

  const handleSaveEmployee = async (employeeData: Omit<Employee, "id"> & { id?: string; record_id?: string }) => {
    try {
      if (employeeData.record_id) {
        // Update existing
        await LivingAppsService.updateEmployee(employeeData.record_id, {
          name: employeeData.name,
          role: employeeData.role,
          color: employeeData.color,
        });
        // Reload employees
        const employeesData = await LivingAppsService.getEmployees();
        setEmployees(employeesData.map(apiEmployeeToEmployee));
      } else {
        // Create new
        await LivingAppsService.createEmployee({
          name: employeeData.name,
          role: employeeData.role,
          color: employeeData.color,
        });
        // Reload employees
        const employeesData = await LivingAppsService.getEmployees();
        setEmployees(employeesData.map(apiEmployeeToEmployee));
      }
    } catch (error) {
      console.error("Failed to save employee:", error);
    }
  };

  const handleDeleteEmployee = async (employee: Employee) => {
    try {
      if (employee.record_id) {
        await LivingAppsService.deleteEmployee(employee.record_id);
      }
      setEmployees((prev) => prev.filter((e) => e.id !== employee.id));
      // Also remove all shifts for this employee
      const employeeShifts = shifts.filter((s) => s.employee_id === employee.id);
      for (const shift of employeeShifts) {
        if (shift.record_id) {
          await LivingAppsService.deleteShift(shift.record_id);
        }
      }
      setShifts((prev) => prev.filter((s) => s.employee_id !== employee.id));
    } catch (error) {
      console.error("Failed to delete employee:", error);
    }
    setDeleteEmployeeConfirm(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Lade Schichtplan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Schichtplaner</h1>
                <p className="text-sm text-muted-foreground">Einfache Schichtplanung für Ihr Team</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleAddEmployee}>
                <Users className="w-4 h-4 mr-2" />
                Mitarbeiter
              </Button>
              <Button onClick={() => { setEditingShift(null); setShiftDialogOpen(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Neue Schicht
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-foreground">{stats.totalShifts}</div>
              <p className="text-sm text-muted-foreground">Schichten diese Woche</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-shift-morning" />
                <span className="text-2xl font-bold text-foreground">{stats.morningShifts}</span>
              </div>
              <p className="text-sm text-muted-foreground">Frühschichten</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-shift-afternoon" />
                <span className="text-2xl font-bold text-foreground">{stats.afternoonShifts}</span>
              </div>
              <p className="text-sm text-muted-foreground">Spätschichten</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-shift-night" />
                <span className="text-2xl font-bold text-foreground">{stats.nightShifts}</span>
              </div>
              <p className="text-sm text-muted-foreground">Nachtschichten</p>
            </CardContent>
          </Card>
        </div>

        {/* Week Navigation */}
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">
                {format(weekStart, "MMMM yyyy", { locale: de })}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate(addDays(currentDate, -7))}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" onClick={() => setCurrentDate(new Date())}>
                  Heute
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentDate(addDays(currentDate, 7))}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Schedule Grid */}
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Day Headers */}
                <div className="grid grid-cols-8 gap-2 mb-2">
                  <div className="py-2 px-3 text-sm font-medium text-muted-foreground">
                    Mitarbeiter
                  </div>
                  {weekDays.map((day) => (
                    <div
                      key={day.toISOString()}
                      className={`py-2 px-3 text-center rounded-lg ${
                        isSameDay(day, new Date())
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <div className="text-xs font-medium">
                        {format(day, "EEE", { locale: de })}
                      </div>
                      <div className="text-lg font-bold">{format(day, "d")}</div>
                    </div>
                  ))}
                </div>

                {/* Employee Rows */}
                {employees.map((employee) => (
                  <div
                    key={employee.id}
                    className="grid grid-cols-8 gap-2 py-2 border-t border-border"
                  >
                    <div className="flex items-center gap-2 px-2">
                      <EmployeeAvatar employee={employee} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {employee.name}
                        </div>
                        <div className="text-xs text-muted-foreground">{employee.role}</div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEditEmployee(employee)}
                          className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setDeleteEmployeeConfirm(employee)}
                          className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    {weekDays.map((day) => {
                      const dayShifts = getShiftsForEmployeeAndDate(employee.id, day);
                      return (
                        <div
                          key={day.toISOString()}
                          className="min-h-[60px] p-1 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group"
                          onClick={() => handleAddShift(day, employee.id)}
                        >
                          {dayShifts.length > 0 ? (
                            <div className="space-y-1">
                              {dayShifts.map((shift) => (
                                <ShiftCard
                                  key={shift.id}
                                  shift={shift}
                                  compact
                                  onEdit={handleEditShift}
                                  onDelete={(s) => setDeleteShiftConfirm(s)}
                                />
                              ))}
                            </div>
                          ) : (
                            <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Plus className="w-4 h-4 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}

                {employees.length === 0 && (
                  <div className="py-12 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Keine Mitarbeiter vorhanden</p>
                    <Button variant="link" onClick={handleAddEmployee} className="mt-2">
                      Ersten Mitarbeiter hinzufügen
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 justify-center text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-shift-morning" />
            <span className="text-muted-foreground">Frühschicht (06:00 - 14:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-shift-afternoon" />
            <span className="text-muted-foreground">Spätschicht (14:00 - 22:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-shift-night" />
            <span className="text-muted-foreground">Nachtschicht (22:00 - 06:00)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-shift-free" />
            <span className="text-muted-foreground">Frei</span>
          </div>
        </div>
      </main>

      {/* Dialogs */}
      <ShiftDialog
        open={shiftDialogOpen}
        onOpenChange={setShiftDialogOpen}
        shift={editingShift}
        employees={employees}
        selectedDate={selectedDate}
        selectedEmployeeId={selectedEmployeeId}
        onSave={handleSaveShift}
      />

      <EmployeeDialog
        open={employeeDialogOpen}
        onOpenChange={setEmployeeDialogOpen}
        employee={editingEmployee}
        onSave={handleSaveEmployee}
      />

      {/* Delete Shift Confirmation */}
      <AlertDialog open={!!deleteShiftConfirm} onOpenChange={() => setDeleteShiftConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Schicht löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchten Sie diese Schicht wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteShiftConfirm && handleDeleteShift(deleteShiftConfirm)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Employee Confirmation */}
      <AlertDialog open={!!deleteEmployeeConfirm} onOpenChange={() => setDeleteEmployeeConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mitarbeiter löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Möchten Sie {deleteEmployeeConfirm?.name} wirklich löschen? Alle zugehörigen Schichten werden ebenfalls entfernt.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteEmployeeConfirm && handleDeleteEmployee(deleteEmployeeConfirm)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
