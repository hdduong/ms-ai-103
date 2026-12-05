export type ArchivedReport = {
  reportId: string;
};

export function upsertReportById<T extends ArchivedReport>(reports: readonly T[], report: T): T[] {
  return [report, ...reports.filter((item) => item.reportId !== report.reportId)];
}

export function deleteReportById<T extends ArchivedReport>(reports: readonly T[], reportId: string): T[] {
  return reports.filter((item) => item.reportId !== reportId);
}
