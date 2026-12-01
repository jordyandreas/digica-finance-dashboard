"use client";

import { useMemo } from "react";
import { toast } from "sonner";
import {
  ATTENDANCE_STATUS_LABELS,
  supportsRecordingAttendance,
} from "@/constants/attendance-status";
import type { AttendanceGrid } from "@/services/attendance.service";
import type { Participant } from "@/services/participants.service";
import type { ProgramSession } from "@/services/program-sessions.service";
import type { Program } from "@/services/programs.service";
import { countSessionsByStatus } from "@/utils/attendance";
import { formatDate } from "@/utils/date";
import {
  buildAttendanceCsv,
  buildAttendanceNamesCsv,
  downloadCsv,
  sanitizeCsvFilename,
  type AttendanceCsvRow,
} from "@/utils/export-csv";
import { toTitleCase } from "@/utils/string";

interface UseAttendanceActionsOptions {
  program?: Program | null;
  participants: Participant[];
  sessions: ProgramSession[];
  attendance: AttendanceGrid;
}

export function useAttendanceActions({
  program,
  participants,
  sessions,
  attendance,
}: UseAttendanceActionsOptions) {
  const isWorkshop = program?.type === "workshop";

  const workshopAttendeeNames = useMemo(() => {
    return participants
      .filter((participant) =>
        sessions.some(
          (session) => attendance[participant.id]?.[session.id] === "present",
        ),
      )
      .map((participant) => toTitleCase(participant.name))
      .filter((name) => name.length > 0)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [participants, sessions, attendance]);

  const allParticipantNames = useMemo(() => {
    return participants
      .map((participant) => toTitleCase(participant.name))
      .filter((name) => name.length > 0)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }, [participants]);

  const exportNames = isWorkshop ? workshopAttendeeNames : allParticipantNames;

  const getBaseFilename = () =>
    sanitizeCsvFilename(program?.public_slug || program?.name || "attendees");

  const handleExportCsv = () => {
    if (exportNames.length === 0) {
      toast.error(
        isWorkshop ? "No attendees to export" : "No participants to export",
      );
      return;
    }

    downloadCsv(
      `${getBaseFilename()}-attendees.csv`,
      buildAttendanceNamesCsv(exportNames),
    );
  };

  const handleExportAttendanceCsv = () => {
    if (participants.length === 0) {
      toast.error("No participants to export");
      return;
    }

    const sessionHeaders = sessions.map((session) =>
      session.session_date
        ? `Session ${session.session_number} (${formatDate(session.session_date)})`
        : `Session ${session.session_number}`,
    );

    const rows: AttendanceCsvRow[] = participants
      .map((participant) => ({
        name: toTitleCase(participant.name),
        email: participant.email ?? "",
        phone: participant.phone ?? "",
        sessionStatuses: sessions.map((session) => {
          const status = attendance[participant.id]?.[session.id];
          return status ? ATTENDANCE_STATUS_LABELS[status] : "";
        }),
        presentCount: countSessionsByStatus(
          participant.id,
          sessions,
          attendance,
          "present",
        ),
        recordingCount: countSessionsByStatus(
          participant.id,
          sessions,
          attendance,
          "recording",
        ),
        leaveCount: countSessionsByStatus(
          participant.id,
          sessions,
          attendance,
          "leave",
        ),
        absentCount: countSessionsByStatus(
          participant.id,
          sessions,
          attendance,
          "absent",
        ),
      }))
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      );

    downloadCsv(
      `${getBaseFilename()}-attendance.csv`,
      buildAttendanceCsv(
        sessionHeaders,
        rows,
        supportsRecordingAttendance(program?.type),
      ),
    );
  };

  return {
    exportNames,
    handleExportCsv,
    handleExportAttendanceCsv,
  };
}
