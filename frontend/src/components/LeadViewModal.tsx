import type { Lead } from '../types/lead';
import { formatDateTime } from '../utils/date';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

type Props = {
  lead: Lead | null;
  loading?: boolean;
  onClose: () => void;
  onEdit: (lead: Lead) => void;
  onChangeStatus: (lead: Lead) => void;
  onDelete: (lead: Lead) => void;
};

function InfoItem({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-900">{value || '—'}</p>
    </div>
  );
}

export function LeadViewModal({ lead, loading = false, onClose, onEdit, onChangeStatus, onDelete }: Props) {
  return (
    <Modal
      open={Boolean(lead) || loading}
      title="Lead Details"
      description={lead ? `${lead.firstName} ${lead.lastName}` : 'Loading lead details'}
      maxWidth="lg"
      onClose={onClose}
      footer={
        lead ? (
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => onChangeStatus(lead)}>
              Change Status
            </button>
            <button type="button" className="btn-secondary" onClick={() => onEdit(lead)}>
              Edit
            </button>
            <button type="button" className="btn-danger" onClick={() => onDelete(lead)}>
              Delete
            </button>
          </div>
        ) : null
      }
    >
      {loading ? (
        <div className="space-y-3">
          <div className="h-20 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
        </div>
      ) : lead ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-900 p-5 text-white">
            <div>
              <p className="text-sm text-slate-300">Current status</p>
              <div className="mt-2">
                <StatusBadge status={lead.status.name} />
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-300">Date received</p>
              <p className="mt-1 font-semibold">{formatDateTime(lead.dateReceived)}</p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <InfoItem label="Full name" value={`${lead.firstName} ${lead.lastName}`} />
            <InfoItem label="Email" value={lead.email} />
            <InfoItem label="Phone" value={lead.phone} />
            <InfoItem label="Vehicle" value={lead.vehicleOfInterest} />
            <InfoItem label="Source" value={lead.source.name} />
            <InfoItem label="Last updated" value={formatDateTime(lead.updatedAt)} />
          </div>

          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Status History</h3>
            <div className="space-y-3">
              {lead.statusHistory?.length ? (
                lead.statusHistory.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.fromStatus ? <StatusBadge status={item.fromStatus.name} /> : null}
                        {item.fromStatus ? <span className="text-slate-400">→</span> : null}
                        <StatusBadge status={item.toStatus.name} />
                      </div>
                      <span className="text-xs font-medium text-slate-500">{formatDateTime(item.changedAt)}</span>
                    </div>
                    {item.note ? <p className="mt-2 text-sm text-slate-600">{item.note}</p> : null}
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                  No status history yet.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
