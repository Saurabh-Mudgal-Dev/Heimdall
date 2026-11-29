import { useCallback, useEffect, useState } from 'react';
import { Search, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { useAuth } from '../../hooks/useAuth';
import { deleteUser, getUsers, updateUser } from '../../services/userService';
import { getDepartments } from '../../services/departmentService';
import { ROLE_LABELS, ROLES } from '../../utils/constants';
import { Panel } from '../ui/Panel';
import { DataTable } from '../ui/DataTable';
import type { Column, FilterOption } from '../ui/DataTable';
import { StatusBadge } from '../ui/StatusBadge';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import type { Department, User } from '../../types';

const ROLE_FILTERS: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Admin', value: ROLES.SUPER_ADMIN },
  { label: 'Investigator', value: ROLES.INVESTIGATOR },
  { label: 'Prosecutor', value: ROLES.PROSECUTOR },
  { label: 'Analyst', value: ROLES.FORENSIC_ANALYST },
];

export const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [confirmTarget, setConfirmTarget] = useState<User | null>(null);
  const [mutating, setMutating] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, deptsRes] = await Promise.all([
        getUsers({
          limit: 50,
          ...(roleFilter !== 'all' ? { role: roleFilter } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        }),
        getDepartments({ status: 'active' }),
      ]);
      setUsers(usersRes.data.data || []);
      setDepartments(deptsRes.data.data || []);
    } catch {
      toast.error('Failed to load operators');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    const timer = window.setTimeout(fetchUsers, search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [fetchUsers, search]);

  const handleUpdate = async (id: string, patch: Record<string, unknown>, label: string) => {
    try {
      await updateUser(id, patch);
      toast.success(label);
      fetchUsers();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Update failed');
    }
  };

  const handleDeactivate = async () => {
    if (!confirmTarget) return;
    setMutating(true);
    try {
      await deleteUser(confirmTarget._id);
      toast.success(`${confirmTarget.name} deactivated`);
      setConfirmTarget(null);
      fetchUsers();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Deactivation failed');
    } finally {
      setMutating(false);
    }
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'OPERATOR',
      render: (row) => (
        <div>
          <p className="text-sm text-vault-text-primary">{row.name}</p>
          <p className="font-mono text-[10px] text-vault-text-dim">{row.badgeNumber || 'NO BADGE'}</p>
        </div>
      ),
    },
    { key: 'email', header: 'EMAIL', mono: true },
    {
      key: 'role',
      header: 'ROLE',
      render: (row) => (
        <select
          value={row.role}
          onChange={(e) => handleUpdate(row._id, { role: e.target.value }, 'Role updated')}
          className="bg-vault-bg-tertiary border border-vault-border rounded px-2 py-1 font-mono text-xs text-vault-green focus:outline-none cursor-pointer"
        >
          {Object.values(ROLES).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'department',
      header: 'DEPARTMENT',
      render: (row) => (
        <select
          value={row.department?._id || ''}
          onChange={(e) =>
            handleUpdate(
              row._id,
              { department: e.target.value || undefined },
              'Department assigned'
            )
          }
          className="bg-vault-bg-tertiary border border-vault-border rounded px-2 py-1 font-mono text-xs text-vault-text-primary focus:outline-none cursor-pointer"
        >
          <option value="">Unassigned</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.code}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'clearanceLevel',
      header: 'CLEARANCE',
      render: (row) => (
        <select
          value={row.clearanceLevel}
          onChange={(e) =>
            handleUpdate(
              row._id,
              { clearanceLevel: Number(e.target.value) },
              'Clearance updated'
            )
          }
          className="bg-vault-bg-tertiary border border-vault-border rounded px-2 py-1 font-mono text-xs text-vault-text-primary focus:outline-none cursor-pointer"
        >
          {[1, 2, 3, 4, 5].map((lvl) => (
            <option key={lvl} value={lvl}>
              LVL {lvl}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'isActive',
      header: 'STATUS',
      render: (row) => (
        <StatusBadge
          status={row.isActive ? 'verified' : 'flagged'}
          label={row.isActive ? 'ACTIVE' : 'DISABLED'}
        />
      ),
    },
    {
      key: '_actions',
      header: 'ACTION',
      sortable: false,
      render: (row) => {
        const isSelf = row._id === currentUser?._id;
        return row.isActive ? (
          <button
            type="button"
            disabled={isSelf}
            onClick={() => setConfirmTarget(row)}
            className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded border border-red-900/60 text-vault-danger hover:bg-red-950/30 disabled:opacity-40 cursor-pointer"
          >
            {isSelf ? 'SELF' : 'Deactivate'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleUpdate(row._id, { isActive: true }, `${row.name} reactivated`)}
            className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded border border-vault-green-dim text-vault-green hover:bg-vault-green/10 cursor-pointer"
          >
            Reactivate
          </button>
        );
      },
    },
  ];

  return (
    <>
      <Panel title="Operator Access & RBAC Control" icon={Users}>
        <div className="mb-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-vault-green absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, or badge..."
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded pl-9 pr-3 py-1.5 font-mono text-xs text-vault-text-primary placeholder:text-vault-text-dim focus:outline-none"
            />
          </div>
        </div>

        <DataTable
          columns={columns}
          data={users}
          rowKey={(row) => row._id}
          loading={loading}
          filters={ROLE_FILTERS}
          activeFilter={roleFilter}
          onFilterChange={setRoleFilter}
          emptyMessage="No operators found"
        />
      </Panel>

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title="Deactivate Operator"
        message={`Revoke system access for ${confirmTarget?.name}? Their active refresh token will be cleared immediately.`}
        confirmLabel="DEACTIVATE"
        loading={mutating}
        onConfirm={handleDeactivate}
        onCancel={() => setConfirmTarget(null)}
      />
    </>
  );
};
