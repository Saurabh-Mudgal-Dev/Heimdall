import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import toast from 'react-hot-toast';
import type { AxiosError } from 'axios';
import { Modal } from '../ui/Modal';
import { createCase, updateCase } from '../../services/caseService';
import { getDepartments } from '../../services/departmentService';
import { getUsers } from '../../services/userService';
import { useAuth } from '../../hooks/useAuth';
import { CASE_CATEGORIES, CASE_PRIORITIES, ROLES } from '../../utils/constants';
import type { Case, Department, User } from '../../types';

interface CaseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialCase?: Case | null;
}

export const CaseForm = ({ isOpen, onClose, onSuccess, initialCase }: CaseFormProps) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(CASE_CATEGORIES[0]);
  const [priority, setPriority] = useState<string>('medium');
  const [department, setDepartment] = useState('');
  const [assignedInvestigators, setAssignedInvestigators] = useState<string[]>([]);
  const [assignedProsecutor, setAssignedProsecutor] = useState('');
  const [notes, setNotes] = useState('');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [investigators, setInvestigators] = useState<User[]>([]);
  const [prosecutors, setProsecutors] = useState<User[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    getDepartments({ status: 'active' })
      .then((res) => {
        const list = res.data.data || [];
        setDepartments(list);
        if (!initialCase && !department && list.length > 0) {
          setDepartment(user?.department?._id || list[0]._id);
        }
      })
      .catch(() => setDepartments([]));

    if (user?.role === ROLES.SUPER_ADMIN) {
      getUsers({ limit: 100, isActive: true })
        .then((res) => {
          const all = res.data.data || [];
          setInvestigators(all.filter((u) => u.role === ROLES.INVESTIGATOR));
          setProsecutors(all.filter((u) => u.role === ROLES.PROSECUTOR));
        })
        .catch(() => {
          setInvestigators([]);
          setProsecutors([]);
        });
    }
  }, [isOpen, user?.role, user?.department?._id, initialCase, department]);

  useEffect(() => {
    if (initialCase) {
      setTitle(initialCase.title);
      setDescription(initialCase.description);
      setCategory(initialCase.category);
      setPriority(initialCase.priority);
      setDepartment(initialCase.department?._id || '');
      setAssignedInvestigators(initialCase.assignedInvestigators?.map((u) => u._id) || []);
      setAssignedProsecutor(initialCase.assignedProsecutor?._id || '');
      setNotes(initialCase.notes || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory(CASE_CATEGORIES[0]);
      setPriority('medium');
      setDepartment(user?.department?._id || '');
      setAssignedInvestigators(user?._id ? [user._id] : []);
      setAssignedProsecutor('');
      setNotes('');
    }
  }, [initialCase, isOpen, user]);

  const toggleInvestigator = (id: string) => {
    setAssignedInvestigators((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !department) {
      toast.error('Title, description, and department are required');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        department,
        ...(assignedInvestigators.length ? { assignedInvestigators } : {}),
        ...(assignedProsecutor ? { assignedProsecutor } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      };

      if (initialCase) {
        await updateCase(initialCase._id, payload);
        toast.success(`Case ${initialCase.caseNumber} updated`);
      } else {
        await createCase(payload);
        toast.success('New case opened');
      }
      onSuccess();
      onClose();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      toast.error(axiosErr.response?.data?.message || 'Failed to save case');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialCase ? `Edit ${initialCase.caseNumber}` : 'Open New Case'}
      className="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Case Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Operation Nightwatch — Corporate Ransomware"
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Summary of incident, scope, and initial findings..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {CASE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              {CASE_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
            >
              <option value="">Select division...</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  [{d.code}] {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {user?.role === ROLES.SUPER_ADMIN && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                Assign Investigators
              </label>
              <div className="max-h-28 overflow-y-auto bg-vault-bg-tertiary border border-vault-border rounded p-2 space-y-1">
                {investigators.map((inv) => (
                  <label
                    key={inv._id}
                    className="flex items-center gap-2 font-mono text-xs text-vault-text-primary cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={assignedInvestigators.includes(inv._id)}
                      onChange={() => toggleInvestigator(inv._id)}
                      className="accent-vault-green"
                    />
                    <span>{inv.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
                Assign Prosecutor
              </label>
              <select
                value={assignedProsecutor}
                onChange={(e) => setAssignedProsecutor(e.target.value)}
                className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 font-mono text-xs text-vault-text-primary focus:outline-none"
              >
                <option value="">Unassigned</option>
                {prosecutors.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div>
          <label className="block font-mono text-[11px] uppercase tracking-wider text-vault-text-secondary mb-1.5">
            Case Notes <span className="text-vault-text-dim">(Optional)</span>
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Operational notes..."
            className="vault-input w-full bg-vault-bg-tertiary border border-vault-border rounded px-3 py-2 text-xs text-vault-text-primary focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2 border-t border-vault-border">
          <button
            type="button"
            onClick={onClose}
            className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded border border-vault-border text-vault-text-secondary hover:text-vault-text-primary cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="font-mono text-xs uppercase tracking-widest px-4 py-2 rounded bg-vault-green/10 border border-vault-green text-vault-green hover:bg-vault-green/20 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'SAVING...' : initialCase ? 'UPDATE CASE' : 'CREATE CASE'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
