import { cn } from "@/lib/utils";

export interface Employee {
  record_id?: string;
  id: string;
  name: string;
  role: string;
  color: string;
}

interface EmployeeAvatarProps {
  employee: Employee;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
}

const sizeClasses = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-12 h-12 text-base",
};

export function EmployeeAvatar({ employee, size = "md", showName = false }: EmployeeAvatarProps) {
  const initials = employee.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "rounded-full flex items-center justify-center font-semibold text-card shadow-sm",
          sizeClasses[size]
        )}
        style={{ backgroundColor: employee.color }}
      >
        {initials}
      </div>
      {showName && (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{employee.name}</span>
          <span className="text-xs text-muted-foreground">{employee.role}</span>
        </div>
      )}
    </div>
  );
}
