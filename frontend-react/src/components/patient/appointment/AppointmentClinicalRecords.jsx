import { FileText, Pill, Printer, Activity, ExternalLink, Clock } from 'lucide-react';

export function AppointmentClinicalRecords({
  appointment,
  onPrintMedicines,
  onPrintTests,
  formatTestStatus,
  getTestStatusBadgeClass,
}) {
  const hasNotes = Boolean(appointment.notes);
  const hasMedicinesOrAdvice = Boolean(
    appointment.prescription &&
      (appointment.prescription.medicines?.length > 0 || appointment.prescription.generalAdvice)
  );
  const hasTests = Boolean(appointment.medicalTests?.length > 0);
  const hasAnyClinical =
    hasNotes ||
    Boolean(appointment.prescription?.medicines?.length > 0) ||
    hasTests;

  return (
    <>
      {/* Doctor's Clinical Notes */}
      {hasNotes && (
        <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
              <h2 className="text-base font-semibold text-neutral-text-primary">Clinical notes</h2>
            </div>
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-neutral-bg text-neutral-text-secondary border border-neutral-border">
              Physician record · Read-only
            </span>
          </div>
          <div className="p-4 rounded-xl bg-neutral-bg border border-neutral-border text-sm text-neutral-text-primary whitespace-pre-wrap leading-6">
            {appointment.notes}
          </div>
        </div>
      )}

      {/* Prescribed Medicines */}
      {hasMedicinesOrAdvice && (
        <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
              <h2 className="text-base font-semibold text-neutral-text-primary">
                Prescribed medicines
              </h2>
            </div>

            <button
              type="button"
              onClick={onPrintMedicines}
              className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors duration-150 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Print medicine list</span>
            </button>
          </div>

          {appointment.prescription.medicines?.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-neutral-border">
              <table className="w-full text-xs text-left">
                <thead className="bg-neutral-bg border-b border-neutral-border text-neutral-text-secondary">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Medicine</th>
                    <th className="py-2.5 px-3 font-medium">Dosage</th>
                    <th className="py-2.5 px-3 font-medium">Frequency</th>
                    <th className="py-2.5 px-3 font-medium">Duration</th>
                    <th className="py-2.5 px-3 font-medium">Instructions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-border">
                  {appointment.prescription.medicines.map((m, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-neutral-bg/60 transition-colors duration-150"
                    >
                      <td className="py-3 px-3 font-semibold text-neutral-text-primary">{m.name}</td>
                      <td className="py-3 px-3 text-neutral-text-secondary tabular-nums">
                        {m.dosage || '-'}
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-neutral-bg text-neutral-text-primary border border-neutral-border tabular-nums">
                          {m.frequency || '-'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-neutral-text-secondary tabular-nums">
                        {m.duration || '-'}
                      </td>
                      <td className="py-3 px-3 text-neutral-text-secondary">
                        {m.instructions || 'As advised'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {appointment.prescription.generalAdvice && (
            <div className="p-4 rounded-xl bg-neutral-bg border border-neutral-border border-l-4 border-l-brand-primary text-xs space-y-1">
              <span className="font-medium text-brand-primary block">Clinical advice</span>
              <p className="text-neutral-text-secondary leading-5">
                {appointment.prescription.generalAdvice}
              </p>
            </div>
          )}

          {appointment.prescription.followUpDate && (
            <div className="text-xs text-neutral-text-secondary">
              <span className="font-medium text-neutral-text-primary">
                Recommended follow-up date:{' '}
              </span>
              <span className="tabular-nums">{appointment.prescription.followUpDate}</span>
            </div>
          )}
        </div>
      )}

      {/* Advised Diagnostic & Lab Tests */}
      {hasTests && (
        <div className="bg-white rounded-2xl border border-neutral-border p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
              <h2 className="text-base font-semibold text-neutral-text-primary">
                Advised diagnostic &amp; lab tests
              </h2>
            </div>

            <button
              type="button"
              onClick={onPrintTests}
              className="h-8 px-3 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors duration-150 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Print lab tests</span>
            </button>
          </div>

          <div className="space-y-3">
            {appointment.medicalTests.map((test, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-neutral-border bg-neutral-bg/60 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
                      <Activity className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <span className="font-semibold text-sm text-neutral-text-primary">
                      {test.testName}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${getTestStatusBadgeClass(
                        test.status
                      )}`}
                    >
                      {formatTestStatus(test.status)}
                    </span>
                  </div>

                  {test.resultFileUrl ? (
                    <a
                      href={test.resultFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-brand-primary-light text-brand-primary hover:bg-teal-100 border border-brand-primary/20 text-xs font-medium transition-colors duration-150 self-start sm:self-auto"
                    >
                      <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>View lab report</span>
                      <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                    </a>
                  ) : (
                    <span className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg font-medium self-start sm:self-auto">
                      Report pending clinic upload
                    </span>
                  )}
                </div>

                {test.instructions && (
                  <p className="text-xs text-neutral-text-secondary">
                    <span className="font-medium text-neutral-text-primary">Instructions: </span>
                    {test.instructions}
                  </p>
                )}

                {test.resultNotes && (
                  <div className="p-3 rounded-lg bg-white border border-neutral-border text-xs text-neutral-text-primary space-y-1">
                    <span className="font-medium text-neutral-text-secondary block">
                      Result notes
                    </span>
                    <p className="whitespace-pre-wrap leading-5">{test.resultNotes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty Notice if Doctor hasn't recorded clinical items yet */}
      {!hasAnyClinical && appointment.status !== 'cancelled' && (
        <div className="p-5 rounded-2xl bg-white border border-neutral-border text-xs text-neutral-text-secondary flex items-center gap-3">
          <Clock className="w-4 h-4 text-[#748282] shrink-0" strokeWidth={1.5} />
          <span>
            Consultation notes, prescribed medicines, and lab tests will appear here once recorded by
            the doctor.
          </span>
        </div>
      )}
    </>
  );
}

export default AppointmentClinicalRecords;
