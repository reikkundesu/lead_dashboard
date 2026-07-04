import { FormEvent, useEffect, useState } from 'react';
import type { Lead, Metadata } from '../types/lead';
import { Modal } from './Modal';
import { StatusBadge } from './StatusBadge';

type Props = {
  lead: Lead | null;
  metadata: Metadata | null;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (payload: { status: string; note?: string }) => Promise<void> | void;
};

export function StatusModal({ lead, metadata, loading = false, onClose, onSubmit }: Props) {
  const [status, setStatus] = useState(lead?.status.name ?? 'New');
  const [note, setNote] = useState('');

  useEffect(() => {
    setStatus(lead?.status.name ?? 'New');
    setNote('');
  }, [lead]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await onSubmit({ status, note });
  }

  return (
    <Modal
      open={Boolean(lead)}
      title="Change Lead Status"
      description={lead ? `${lead.firstName} ${lead.lastName}` : undefined}
      maxWidth="sm"
      onClose={onClose}
    >
      {lead ? (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Current status</p>
            <StatusBadge status={lead.status.name} />
          </div>

          <div>
            <label className="label">New status</label>
            <select className="input" value={status} onChange={(event) => setStatus(event.target.value)}>
              {metadata?.statuses.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Note</label>
            <textarea
              className="input min-h-24 resize-none"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Optional note for the status history"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Status'}
            </button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
