import { useCallback, useEffect, useState } from 'react';
import {
  changeLeadStatus,
  createLead,
  deleteLead,
  fetchLead,
  fetchLeads,
  fetchMetadata,
  updateLead,
} from '../api/client';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { LeadForm } from '../components/LeadForm';
import { LeadViewModal } from '../components/LeadViewModal';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { StatusBadge } from '../components/StatusBadge';
import { StatusModal } from '../components/StatusModal';
import type { Lead, LeadPayload, LeadsResponse, Metadata, SortBy, SortOrder } from '../types/lead';
import { formatDateTime } from '../utils/date';
import { getErrorMessage } from '../utils/errors';

const defaultResponse: LeadsResponse = {
  data: [],
  meta: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  },
};

export function Dashboard() {
  const [leadsResponse, setLeadsResponse] = useState<LeadsResponse>(defaultResponse);
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalLoading, setModalLoading] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('dateReceived');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [addOpen, setAddOpen] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [viewLead, setViewLead] = useState<Lead | null>(null);
  const [statusLead, setStatusLead] = useState<Lead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const loadMetadata = useCallback(async () => {
    const result = await fetchMetadata();
    setMetadata(result);
  }, []);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const result = await fetchLeads({ search, status, source, sortBy, sortOrder, page, limit });
      setLeadsResponse(result);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [limit, page, search, sortBy, sortOrder, source, status]);

  useEffect(() => {
    loadMetadata().catch((err) => setError(getErrorMessage(err)));
  }, [loadMetadata]);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  function resetFilters() {
    setSearch('');
    setStatus('');
    setSource('');
    setSortBy('dateReceived');
    setSortOrder('desc');
    setPage(1);
    setLimit(10);
  }

  async function refreshAll() {
    await Promise.all([loadLeads(), loadMetadata()]);
  }

  async function handleCreate(payload: Required<LeadPayload>) {
    setModalLoading(true);
    setError('');

    try {
      await createLead(payload);
      setAddOpen(false);
      setPage(1);
      await refreshAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setModalLoading(false);
    }
  }

  async function handleUpdate(payload: Required<LeadPayload>) {
    if (!editLead) return;

    setModalLoading(true);
    setError('');

    try {
      await updateLead(editLead.id, payload);
      setEditLead(null);
      await refreshAll();
      if (viewLead?.id === editLead.id) {
        const fresh = await fetchLead(editLead.id);
        setViewLead(fresh);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setModalLoading(false);
    }
  }

  async function handleChangeStatus(payload: { status: string; note?: string }) {
    if (!statusLead) return;

    setModalLoading(true);
    setError('');

    try {
      const updated = await changeLeadStatus(statusLead.id, payload);
      setStatusLead(null);
      await refreshAll();
      if (viewLead?.id === updated.id) {
        const fresh = await fetchLead(updated.id);
        setViewLead(fresh);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setModalLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    setModalLoading(true);
    setError('');

    try {
      await deleteLead(deleteTarget.id);
      setDeleteTarget(null);
      if (viewLead?.id === deleteTarget.id) {
        setViewLead(null);
      }
      await refreshAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setModalLoading(false);
    }
  }

  async function openViewModal(lead: Lead) {
    setViewLoading(true);
    setViewLead(null);

    try {
      const detail = await fetchLead(lead.id);
      setViewLead(detail);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setViewLoading(false);
    }
  }

  const totalLeads = leadsResponse.meta.total;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-slate-400">Lead Management</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Dashboard</h1>
          </div>
          <button className="btn-primary" onClick={() => setAddOpen(true)}>
            + Add Lead
          </button>
        </header>

        {error ? (
          <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        ) : null}

        <section className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="card p-4 lg:col-span-1">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Total</p>
            <p className="mt-2 text-3xl font-black text-slate-950">{totalLeads}</p>
          </div>
          {metadata?.counts.map((item) => (
            <div key={item.status} className="card p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{item.status}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-3xl font-black text-slate-950">{item.count}</p>
                <StatusBadge status={item.status} />
              </div>
            </div>
          ))}
        </section>

        <section className="card mb-6 p-4">
          <div className="grid gap-3 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <label className="label">Search</label>
              <input
                className="input"
                value={search}
                placeholder="Name, email, phone, vehicle..."
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="lg:col-span-2">
              <label className="label">Status</label>
              <select
                className="input"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                {metadata?.statuses.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="label">Source</label>
              <select
                className="input"
                value={source}
                onChange={(event) => {
                  setSource(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All sources</option>
                {metadata?.sources.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="label">Sort by</label>
              <select className="input" value={sortBy} onChange={(event) => setSortBy(event.target.value as SortBy)}>
                <option value="dateReceived">Date received</option>
                <option value="firstName">First name</option>
                <option value="lastName">Last name</option>
                <option value="email">Email</option>
                <option value="vehicleOfInterest">Vehicle</option>
                <option value="status">Status</option>
                <option value="source">Source</option>
              </select>
            </div>
            <div className="lg:col-span-1">
              <label className="label">Order</label>
              <select className="input" value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}>
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
            <div className="lg:col-span-1">
              <label className="label">Limit</label>
              <select
                className="input"
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button className="btn-secondary" onClick={resetFilters}>
              Reset filters
            </button>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-th">Lead</th>
                  <th className="table-th">Vehicle</th>
                  <th className="table-th">Source</th>
                  <th className="table-th">Status</th>
                  <th className="table-th">Received</th>
                  <th className="table-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {loading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <tr key={index}>
                      <td className="table-td" colSpan={6}>
                        <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                      </td>
                    </tr>
                  ))
                ) : leadsResponse.data.length ? (
                  leadsResponse.data.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/80">
                      <td className="table-td">
                        <button
                          className="text-left"
                          onClick={() => openViewModal(lead)}
                          title="View lead"
                        >
                          <p className="font-bold text-slate-950">{lead.firstName} {lead.lastName}</p>
                          <p className="text-xs text-slate-500">{lead.email}</p>
                          <p className="text-xs text-slate-400">{lead.phone || 'No phone'}</p>
                        </button>
                      </td>
                      <td className="table-td font-medium">{lead.vehicleOfInterest}</td>
                      <td className="table-td">{lead.source.name}</td>
                      <td className="table-td">
                        <StatusBadge status={lead.status.name} />
                      </td>
                      <td className="table-td whitespace-nowrap">{formatDateTime(lead.dateReceived)}</td>
                      <td className="table-td">
                        <div className="flex flex-wrap justify-end gap-2">
                          <button className="btn-ghost px-3 py-1.5" onClick={() => openViewModal(lead)}>
                            View
                          </button>
                          <button className="btn-ghost px-3 py-1.5" onClick={() => setEditLead(lead)}>
                            Edit
                          </button>
                          <button className="btn-ghost px-3 py-1.5" onClick={() => setStatusLead(lead)}>
                            Status
                          </button>
                          <button className="btn-ghost px-3 py-1.5 text-rose-600 hover:bg-rose-50" onClick={() => setDeleteTarget(lead)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-16 text-center">
                      <p className="text-lg font-bold text-slate-800">No leads found</p>
                      <p className="mt-1 text-sm text-slate-500">Try changing your filters or creating a new lead.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={leadsResponse.meta.page}
            totalPages={leadsResponse.meta.totalPages}
            total={leadsResponse.meta.total}
            limit={leadsResponse.meta.limit}
            onPageChange={setPage}
          />
        </section>
      </div>

      <Modal open={addOpen} title="Add Lead" description="Create a new lead entry." maxWidth="lg" onClose={() => setAddOpen(false)}>
        <LeadForm
          key={addOpen ? 'create-open' : 'create-closed'}
          mode="create"
          metadata={metadata}
          loading={modalLoading}
          onCancel={() => setAddOpen(false)}
          onSubmit={handleCreate}
        />
      </Modal>

      <Modal
        open={Boolean(editLead)}
        title="Edit Lead"
        description={editLead ? `${editLead.firstName} ${editLead.lastName}` : undefined}
        maxWidth="lg"
        onClose={() => setEditLead(null)}
      >
        <LeadForm
          key={editLead?.id ?? 'edit'}
          mode="edit"
          lead={editLead}
          metadata={metadata}
          loading={modalLoading}
          onCancel={() => setEditLead(null)}
          onSubmit={handleUpdate}
        />
      </Modal>

      <LeadViewModal
        lead={viewLead}
        loading={viewLoading}
        onClose={() => setViewLead(null)}
        onEdit={(lead) => {
          setEditLead(lead);
        }}
        onChangeStatus={(lead) => {
          setStatusLead(lead);
        }}
        onDelete={(lead) => {
          setDeleteTarget(lead);
        }}
      />

      <StatusModal
        lead={statusLead}
        metadata={metadata}
        loading={modalLoading}
        onClose={() => setStatusLead(null)}
        onSubmit={handleChangeStatus}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Lead"
        message={deleteTarget ? `Delete ${deleteTarget.firstName} ${deleteTarget.lastName}?` : ''}
        confirmLabel="Delete Lead"
        loading={modalLoading}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </main>
  );
}
