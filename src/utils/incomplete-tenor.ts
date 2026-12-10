import type { Participant } from "@/services/participants.service";
import type { Payment } from "@/services/payments.service";

export type IncompleteTenorParticipant = {
  participantId: string;
  name: string;
  phone: string | null;
};

export type IncompleteTenorGroup = {
  paidTenor: number;
  count: number;
  participants: IncompleteTenorParticipant[];
};

export type OnProgressTenorParticipant = {
  participantId: string;
  name: string;
  phone: string | null;
  paidTenor: number | null;
  tenor: number | null;
};

export function isIncompleteTenorPayment(payment: Payment): boolean {
  return (
    payment.payment_type === "tenor" &&
    payment.paid_tenor != null &&
    payment.tenor != null &&
    payment.paid_tenor < payment.tenor
  );
}

function resolveParticipantName(payment: Payment): string {
  return payment.participant_name?.trim() || "Unnamed participant";
}

function resolveParticipantPhone(payment: Payment): string | null {
  const phone = payment.participant_phone?.trim();
  return phone ? phone : null;
}

/** Groups incomplete tenor payments by current paid_tenor (ascending). */
export function groupIncompleteTenorCounts(
  payments: Payment[],
): IncompleteTenorGroup[] {
  const groups = new Map<number, IncompleteTenorParticipant[]>();

  for (const payment of payments) {
    if (!isIncompleteTenorPayment(payment) || payment.paid_tenor == null) {
      continue;
    }
    const participants = groups.get(payment.paid_tenor) ?? [];
    participants.push({
      participantId: payment.participant_id ?? payment.id,
      name: resolveParticipantName(payment),
      phone: resolveParticipantPhone(payment),
    });
    groups.set(payment.paid_tenor, participants);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => a - b)
    .map(([paidTenor, participants]) => ({
      paidTenor,
      count: participants.length,
      participants: [...participants].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
      ),
    }));
}

/**
 * Participants with payment_status on_progress, enriched with tenor progress
 * from the matching program payment (prefers tenor payment rows).
 */
export function listOnProgressTenorParticipants(
  participants: Participant[],
  payments: Payment[],
): OnProgressTenorParticipant[] {
  const paymentByParticipantId = new Map<string, Payment>();

  for (const payment of payments) {
    if (!payment.participant_id) continue;

    const existing = paymentByParticipantId.get(payment.participant_id);
    if (!existing) {
      paymentByParticipantId.set(payment.participant_id, payment);
      continue;
    }

    // Prefer tenor payment when a participant has multiple rows.
    if (
      existing.payment_type !== "tenor" &&
      payment.payment_type === "tenor"
    ) {
      paymentByParticipantId.set(payment.participant_id, payment);
    }
  }

  return participants
    .filter((participant) => participant.payment_status === "on_progress")
    .map((participant) => {
      const payment = paymentByParticipantId.get(participant.id);
      return {
        participantId: participant.id,
        name: participant.name?.trim() || "Unnamed participant",
        phone: participant.phone?.trim() || null,
        paidTenor: payment?.paid_tenor ?? null,
        tenor: payment?.tenor ?? null,
      };
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
}
