import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Shift, ShiftType } from "./ShiftCard";
import type { Employee } from "./EmployeeAvatar";

interface ShiftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shift?: Shift | null;
  employees: Employee[];
  selectedDate?: string;
  selectedEmployeeId?: string;
  onSave: (shift: Omit<Shift, "id"> & { id?: string }) => void;
}

const shiftTypes: { value: ShiftType; label: string; times: { start: string; end: string } }[] = [
  { value: "morning", label: "Frühschicht", times: { start: "06:00", end: "14:00" } },
  { value: "afternoon", label: "Spätschicht", times: { start: "14:00", end: "22:00" } },
  { value: "night", label: "Nachtschicht", times: { start: "22:00", end: "06:00" } },
  { value: "free", label: "Frei", times: { start: "00:00", end: "00:00" } },
];

export function ShiftDialog({
  open,
  onOpenChange,
  shift,
  employees,
  selectedDate,
  selectedEmployeeId,
  onSave,
}: ShiftDialogProps) {
  const [formData, setFormData] = useState({
    employee_id: "",
    date: "",
    type: "morning" as ShiftType,
    start_time: "06:00",
    end_time: "14:00",
    notes: "",
  });

  useEffect(() => {
    if (shift) {
      setFormData({
        employee_id: shift.employee_id,
        date: shift.date,
        type: shift.type,
        start_time: shift.start_time,
        end_time: shift.end_time,
        notes: shift.notes || "",
      });
    } else {
      setFormData({
        employee_id: selectedEmployeeId || employees[0]?.id || "",
        date: selectedDate || new Date().toISOString().split("T")[0],
        type: "morning",
        start_time: "06:00",
        end_time: "14:00",
        notes: "",
      });
    }
  }, [shift, selectedDate, selectedEmployeeId, employees, open]);

  const handleTypeChange = (type: ShiftType) => {
    const typeConfig = shiftTypes.find((t) => t.value === type);
    setFormData((prev) => ({
      ...prev,
      type,
      start_time: typeConfig?.times.start || prev.start_time,
      end_time: typeConfig?.times.end || prev.end_time,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...(shift?.id && { id: shift.id }),
      ...(shift?.record_id && { record_id: shift.record_id }),
      ...formData,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{shift ? "Schicht bearbeiten" : "Neue Schicht"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Mitarbeiter</Label>
            <Select
              value={formData.employee_id}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, employee_id: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Mitarbeiter auswählen" />
              </SelectTrigger>
              <SelectContent>
                {employees.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id}>
                    {emp.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Datum</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Schichttyp</Label>
            <Select value={formData.type} onValueChange={handleTypeChange}>
              <SelectTrigger>
                <SelectValue placeholder="Schichttyp auswählen" />
              </SelectTrigger>
              <SelectContent>
                {shiftTypes.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start">Startzeit</Label>
              <Input
                id="start"
                type="time"
                value={formData.start_time}
                onChange={(e) => setFormData((prev) => ({ ...prev, start_time: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end">Endzeit</Label>
              <Input
                id="end"
                type="time"
                value={formData.end_time}
                onChange={(e) => setFormData((prev) => ({ ...prev, end_time: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notizen</Label>
            <Input
              id="notes"
              placeholder="Optionale Notizen..."
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Abbrechen
            </Button>
            <Button type="submit">{shift ? "Speichern" : "Erstellen"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
