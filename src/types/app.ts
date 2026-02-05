// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface Employees {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    name?: string;
    role?: string;
    color?: string;
  };
}

export interface Shifts {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    employee_ref?: string;
    date?: string; // Format: YYYY-MM-DD oder ISO String
    type?: 'afternoon' | 'night' | 'morning' | 'free';
    start_time?: string;
    end_time?: string;
    notes?: string;
  };
}

export const APP_IDS = {
  EMPLOYEES: '69847b975f0c80afd10cda85',
  SHIFTS: '69847ba0be90d6b3b4892df8',
} as const;

// Helper Types for creating new records
export type CreateEmployees = Employees['fields'];
export type CreateShifts = Shifts['fields'];