export const CERTIFICATE_STATUSES = [
  "pending_certificate",
  "issued",
] as const;

export type CertificateStatus = (typeof CERTIFICATE_STATUSES)[number];

export const CERTIFICATE_STATUS_ALL = "all" as const;

export const CERTIFICATE_STATUS_OPTIONS = [
  { label: "Pending certificate", value: "pending_certificate" },
  { label: "Issued", value: "issued" },
] as const;

export const CERTIFICATE_STATUS_FILTER_OPTIONS = [
  { label: "All statuses", value: CERTIFICATE_STATUS_ALL },
  ...CERTIFICATE_STATUS_OPTIONS,
] as const;

export const CERTIFICATE_COURSE_ALL = "all" as const;
