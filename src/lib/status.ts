const STATUS_KEY_MAP: Record<string, string> = {
  "In progress": "status.in_progress",
  "Present": "status.present",
  "Off": "status.off",
  "Absent": "status.absent",
};

export function statusKey(status: string): string {
  return STATUS_KEY_MAP[status] ?? status;
}
