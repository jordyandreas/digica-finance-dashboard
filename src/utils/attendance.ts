import type { AttendanceStatus } from "@/constants/attendance-status";
import type { AttendanceGrid } from "@/services/attendance.service";
import type { ProgramSession } from "@/services/program-sessions.service";

export function countSessionsByStatus(
  participantId: string,
  sessions: ProgramSession[],
  attendance: AttendanceGrid,
  status: AttendanceStatus,
): number {
  const participantAttendance = attendance[participantId] ?? {};

  return sessions.reduce(
    (count, session) =>
      participantAttendance[session.id] === status ? count + 1 : count,
    0,
  );
}
