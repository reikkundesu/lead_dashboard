import { FormEvent, useMemo, useState } from 'react';
import type { Lead, LeadPayload, Metadata } from '../types/lead';
import { fromDateTimeLocal, toDateTimeLocal } from '../utils/date';

type Props = {
  mode: 'create' | 'edit';
  lead?: Lead | null;
  metadata: Metadata | null;
  loading?: boolean;
  onCancel: () => void;
  onSubmit: (payload: Required<LeadPayload>) => Promise<void> | void;
};

export function LeadForm({ mode, lead, metadata, loading = false, onCancel, onSubmit }: Props) {
  const initialState = useMemo<Required<LeadPayload>>(
    () => ({
      firstName: lead?.firstName ?? '',
      lastName: lead?.lastName ?? '',
      email: lead?.email ?? '',
      phone: lead?.phone ?? '',
      vehicleOfInterest: lead?.vehicleOfInterest ?? '',
      source: lead?.source.name ?? metadata?.sources[0]?.name ?? '',
      status: lead?.status.name ?? metadata?.statuses[0]?.name ?? 'New',
      dateReceived: toDateTimeLocal(lead?.dateReceived),
    }),
    [lead, metadata],
  );

  const [form, setForm] = useState(initialState);

  function updateField(field: keyof Required<LeadPayload>, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    await onSubmit({
      ...form,
      dateReceived: fromDateTimeLocal(form.dateReceived),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">First name</label>
          <input
            className="input"
            value={form.firstName}
            onChange={(event) => updateField('firstName', event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Last name</label>
          <input
            className="input"
            value={form.lastName}
            onChange={(event) => updateField('lastName', event.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Phone</label>
          <input
            className="input"
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label">Vehicle of interest</label>
        <input
          className="input"
          value={form.vehicleOfInterest}
          onChange={(event) => updateField('vehicleOfInterest', event.target.value)}
          required
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label">Source</label>
          <select
            className="input"
            value={form.source}
            onChange={(event) => updateField('source', event.target.value)}
            required
          >
            {metadata?.sources.map((source) => (
              <option key={source.id} value={source.name}>
                {source.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Status</label>
          <select
            className="input"
            value={form.status}
            onChange={(event) => updateField('status', event.target.value)}
            disabled={mode === 'edit'}
            required
          >
            {metadata?.statuses.map((status) => (
              <option key={status.id} value={status.name}>
                {status.name}
              </option>
            ))}
          </select>
          {mode === 'edit' ? <p className="mt-1 text-xs text-slate-400">Use Change Status for status updates.</p> : null}
        </div>

        <div>
          <label className="label">Date received</label>
          <input
            className="input"
            type="datetime-local"
            value={form.dateReceived}
            onChange={(event) => updateField('dateReceived', event.target.value)}
            required
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : mode === 'create' ? 'Create Lead' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
