import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, Edit3, Plus, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import {
  createDepartment,
  deleteDepartment,
  getDepartments,
  updateDepartment,
} from '../../services/departmentService';
import { getUsers } from '../../services/userService';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { Modal } from '../ui/Modal';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import type { Department, User } from '../../types';

export const DepartmentManagement = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [head, setHead] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deactivateTarget, setDeactivateTarget] = useState<Department | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [deptsRes, usersRes] = await Promise.all([
        getDepartments(),
        getUsers({ limit: 100, isActive: true }),
      ]);
      setDepartments(deptsRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch {
      toast.error('Failed to load departments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setCode('');
    setDescription('');
    setHead('');
    setModalOpen(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setName(dept.name);
    setCode(dept.code);
    setDescription(dept.description || '');
    setHead(dept.head?._id || '');
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim()) {
      toast.error('Name and code are required');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        description: description.trim() || undefined,
        head: head || undefined,
      };
      if (editing) {
        await updateDepartment(editing._id, payload);
        toast.success(`Division ${payload.code} updated`);
      } else {
        await createDepartment(payload);
        toast.success(`Division ${payload.code} created`);
      }
      setModalOpen(false);
      fetchAll();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to save department');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    setDeactivating(true);
    try {
      await deleteDepartment(deactivateTarget._id);
      toast.success(`Division ${deactivateTarget.code} deactivated`);
      setDeactivateTarget(null);
      fetchAll();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to deactivate division');
    } finally {
      setDeactivating(false);
    }
  };

  const columns: Column<Department>[] = [
    {
      key: 'code',
      header: 'CODE',
      render: (row) => <span className="font-mono text-xs text-vault-green">[{row.code}]</span>,
    },
    { key: 'name', header: 'DIVISION NAME' },
    {
      key: 'head',
      header: 'DIVISION HEAD',
      render: (row) => (
        <span className="text-xs text-vault-text-secondary">{row.head?.name || 'Unassigned'}</span>
      ),
    },
    {
      key: 'memberCount',
      header: 'AGENTS',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-primary">{row.memberCount ?? 0}</span>
      ),
    },
    {
      key: 'caseCount',
      header: 'CASES',
      render: (row) => (
        <span className="font-mono text-xs text-vault-text-primary">{row.caseCount ?? 0}</span>
      ),
    },
    {
      key: 'status',
      header: 'STATUS',
      render: (row) => (
        <StatusBadge
          status={row.status === 'active' ? 'verified' : 'closed'}
          label={row.status}
        />
      ),
    },
    {
      key: '_actions',
      header: 'ACTIONS',
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(row)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-vault-border text-vault-text-secondary hover:border-vault-green hover:text-vault-green font-mono text-[10px] uppercase cursor-pointer"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          {row.status === 'active' && (
            <button
              type="button"
              onClick={() => setDeactivateTarget(row)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-red-900/60 text-vault-danger hover:bg-red-950/30 font-mono text-[10px] uppercase cursor-pointer"
            >
              <Power className="w-3 h-3" /> Disable
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <Panel
        title="Department Registry"
        icon={Building2}
        headerRight={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-vault-green bg-vault-green/10 font-mono text-[11px] uppercase tracking-wider text-vault-green hover:bg-vault-green/20 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> New Division
          </button>
        }
      >
        <DataTable
          columns={columns}
          data={departments}
          rowKey={(row) => row._id}
          loading={loading}
          emptyMessage="No departments configured"
        />
      </Panel>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Division ${editing.code}` : 'Create New Division'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                Division Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Cybercrime Division"
                className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CYBER"
                className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-green uppercase focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Division Head
            </label>
            <select
              value={head}
              onChange={(e) => setHead(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jurisdiction and forensic mandate..."
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-vault-border">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded border border-vault-border text-vault-text-secondary cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="font-mono text-xs uppercase px-3 py-1.5 rounded bg-vault-green/10 border border-vault-green text-vault-green cursor-pointer"
            >
              {submitting ? 'SAVING...' : editing ? 'UPDATE' : 'CREATE'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        title={`Disable Division ${deactivateTarget?.code}`}
        message="This will mark the division inactive. Existing cases and historical logs remain intact."
        confirmLabel="DISABLE"
        loading={deactivating}
        onConfirm={handleDeactivate}
        onCancel={() => setDeactivateTarget(null)}
      />
    </>
  );
};
