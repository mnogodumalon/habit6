import { cn } from "@/lib/utils";
import { X, Edit2 } from "lucide-react";

export type ShiftType = "morning" | "afternoon" | "night" | "free";

export interface Shift {
  record_id?: string;
  id: string;
  employee_id: string;
  date: string;
  type: ShiftType;
  start_time: string;
  end_time: string;
  notes?: string;
}

interface ShiftCardProps {
  shift: Shift;
  compact?: boolean;
  onEdit?: (shift: Shift) => void;
  onDelete?: (shift: Shift) => void;
}

const shiftTypeLabels: Record<ShiftType, string> = {
  morning: "Früh",
  afternoon: "Spät",
  night: "Nacht",
  free: "Frei",
};

const shiftTypeStyles: Record<ShiftType, string> = {
  morning: "bg-shift-morning text-shift-morning-foreground",
  afternoon: "bg-shift-afternoon text-shift-afternoon-foreground",
  night: "bg-shift-night text-shift-night-foreground",
  free: "bg-shift-free text-shift-free-foreground",
};

export function ShiftCard({ shift, compact = false, onEdit, onDelete }: ShiftCardProps) {
  return (
    <div
      className={cn(
        "group relative rounded-md transition-all duration-200 hover:scale-[1.02] hover:shadow-md",
        shiftTypeStyles[shift.type],
        compact ? "px-2 py-1 text-xs" : "px-3 py-2 text-sm"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="font-medium truncate">{shiftTypeLabels[shift.type]}</div>
          {!compact && (
            <div className="text-xs opacity-80">
              {shift.start_time} - {shift.end_time}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(shift);
              }}
              className="p-1 rounded hover:bg-foreground/10 transition-colors"
            >
              <Edit2 className="w-3 h-3" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(shift);
              }}
              className="p-1 rounded hover:bg-foreground/10 transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
