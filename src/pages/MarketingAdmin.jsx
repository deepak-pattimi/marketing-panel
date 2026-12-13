import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Edit,
  Phone,
  PlusCircle,
  Search,
  Shield,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { apiClient } from '../api/client';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useToast } from '../hooks/useToast';
import { showConfirmModal } from '../context/dialogBridge';
import { sanitizeMobileInput, isValidMobileNumber, MOBILE_VALIDATION_ERROR } from '../utils/phone';

const EMPTY_FORM = {
  id: '',
  name: '',
  phoneNumber: '',
  email: '',
  role: 'agent',
  managerId: '',
  status: 'active',
};

async function fetchMarketingMembers() {
  const membersRes = await apiClient('/marketing-panel/members');
  return Array.isArray(membersRes) ? membersRes : membersRes?.data || [];
}

export default function MarketingAdmin() {
  const toast = useToast();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'manager' | 'agent'
  const [search, setSearch] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(
    async ({ initial = false } = {}) => {
      try {
        const list = await fetchMarketingMembers();
        setMembers(list);
        setLoadError('');
      } catch (err) {
        const msg = err?.message || 'Failed to load marketing data';
        if (initial) {
          setLoadError(msg);
          toast.error(msg);
        }
      } finally {
        if (initial) setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    let cancelled = false;
    fetchMarketingMembers()
      .then((list) => {
        if (cancelled) return;
        setMembers(list);
        setLoadError('');
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err?.message || 'Failed to load marketing data';
        setLoadError(msg);
        toast.error(msg);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    const id = setInterval(() => {
      fetchMarketingMembers()
        .then((list) => {
          if (cancelled) return;
          setMembers(list);
          setLoadError('');
        })
        .catch(() => {});
    }, 5000);

    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [toast]);

  const managers = useMemo(() => members.filter((m) => m.role === 'manager'), [members]);
  const agents = useMemo(() => members.filter((m) => m.role === 'agent'), [members]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (activeTab === 'manager' && m.role !== 'manager') return false;
      if (activeTab === 'agent' && m.role !== 'agent') return false;
      if (!q) return true;
      return (
        String(m.name || '').toLowerCase().includes(q) ||
        String(m.phoneNumber || '').includes(q) ||
        String(m.email || '').toLowerCase().includes(q)
      );
    });
  }, [members, activeTab, search]);

  const openAddModal = (defaultRole = 'agent') => {
    setForm({ ...EMPTY_FORM, role: defaultRole });
    setIsModalOpen(true);
  };

  const openEditModal = (member) => {
    setForm({
      id: member._id,
      name: member.name || '',
      phoneNumber: member.phoneNumber || '',
      email: member.email || '',
      role: member.role || 'agent',
      managerId: member.managerId || '',
      status: member.status || 'active',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanPhone = sanitizeMobileInput(form.phoneNumber);
    if (cleanName.length < 2) {
      toast.error('Name must be at least 2 characters.');
      return;
    }
    if (!isValidMobileNumber(cleanPhone)) {
      toast.error(MOBILE_VALIDATION_ERROR);
      return;
    }

    if (form.role === 'agent' && !form.managerId) {
      toast.error('Please select a reporting manager for this agent.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: cleanName,
        phoneNumber: cleanPhone,
        email: form.email.trim(),
        role: form.role,
        managerId: form.role === 'agent' ? form.managerId || null : null,
        status: form.status,
      };
      if (form.id) {
        await apiClient(`/marketing-panel/members/${form.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        toast.success('Marketing member updated.');
      } else {
        await apiClient('/marketing-panel/members', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        toast.success(`${form.role === 'manager' ? 'Manager' : 'Agent'} added.`);
      }
      setIsModalOpen(false);
      await loadData({ initial: false });
    } catch (err) {
      toast.error(err?.message || 'Failed to save member');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (member) => {
    const confirmed = await showConfirmModal(
      `Remove ${member.name} (+91 ${member.phoneNumber}) from Marketing? They will no longer be able to sign in.`,
      {
        title: 'Delete Marketing Member?',
        confirmText: 'Delete',
        tone: 'danger',
      }
    );
    if (!confirmed) return;
    try {
      await apiClient(`/marketing-panel/members/${member._id}`, { method: 'DELETE' });
      toast.success('Member removed.');
      await loadData({ initial: false });
    } catch (err) {
      toast.error(err?.message || 'Failed to delete member');
    }
  };

  if (loading) {
    return <Loader text="Loading Marketing workspace..." />;
  }

  return (
    <div style={{ padding: '24px', maxWidth: 1280, margin: '0 auto' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', margin: 0 }}>Marketing Team</h1>
          <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: 14 }}>
            Isolated marketing roster (mobile OTP login) for Managers and Field Agents.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={() => openAddModal('manager')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 16px',
              borderRadius: 10,
              border: '1px solid #cbd5e1',
              background: '#ffffff',
              color: '#0f172a',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Shield size={16} /> Add Manager
          </button>
          <button
            type="button"
            onClick={() => openAddModal('agent')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 16px',
              borderRadius: 10,
              border: 'none',
              background: '#e11d48',
              color: '#ffffff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <PlusCircle size={16} /> Add Agent
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
        {[
          { key: 'all', label: `All People (${members.length})` },
          { key: 'manager', label: `Managers (${managers.length})` },
          { key: 'agent', label: `Agents (${agents.length})` },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                border: active ? '1px solid #0f172a' : '1px solid #e2e8f0',
                background: active ? '#0f172a' : '#ffffff',
                color: active ? '#ffffff' : '#475569',
                fontWeight: 700,
                fontSize: 13,
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 18 }}>
        <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: 14, top: 13 }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search marketing members by name or mobile number..."
          style={{
            width: '100%',
            padding: '11px 16px 11px 42px',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            fontSize: 14,
            boxSizing: 'border-box',
          }}
        />
      </div>

      {loadError && members.length === 0 ? (
        <EmptyState
          title="Could not load marketing roster"
          description={loadError}
          actionLabel="Retry"
          onAction={() => {
            setLoading(true);
            void loadData({ initial: true });
          }}
        />
      ) : filteredMembers.length === 0 ? (
        <EmptyState
          isFiltered={Boolean(search.trim())}
          title={search.trim() ? 'No matching marketing members' : 'No marketing people yet'}
          description={
            search.trim()
              ? 'Try clearing your search or switching tabs.'
              : 'Add a Manager or Field Agent by mobile number so they can sign in via OTP on the Marketing app.'
          }
          actionLabel={search.trim() ? 'Clear Search' : 'Add Agent'}
          onAction={() => (search.trim() ? setSearch('') : openAddModal('agent'))}
        />
      ) : (
        <div style={{ background: '#ffffff', borderRadius: 16, border: '1px solid #e2e8f0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc', fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>
                <th style={{ padding: '14px 16px' }}>Member</th>
                <th style={{ padding: '14px 16px' }}>Mobile Number</th>
                <th style={{ padding: '14px 16px' }}>Role</th>
                <th style={{ padding: '14px 16px' }}>Reporting Manager</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 16px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((m) => (
                <tr key={m._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{m.name}</div>
                    {m.email ? <div style={{ fontSize: 12, color: '#64748b' }}>{m.email}</div> : null}
                  </td>
                  <td style={{ padding: '14px 16px', fontWeight: 600, color: '#334155' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={14} color="#64748b" /> +91 {m.phoneNumber}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: m.role === 'super_admin' ? '#fef3c7' : m.role === 'manager' ? '#ede9fe' : '#dcfce7',
                        color: m.role === 'super_admin' ? '#b45309' : m.role === 'manager' ? '#6d28d9' : '#15803d',
                      }}
                    >
                      {m.role === 'super_admin' || m.role === 'manager' ? <Shield size={12} /> : <UserCheck size={12} />}
                      {m.role === 'super_admin' ? 'Super Admin' : m.role === 'manager' ? 'Manager' : 'Agent'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#475569' }}>
                    {m.managerName ? m.managerName : '—'}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span
                      style={{
                        padding: '3px 9px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        background: m.status === 'active' ? '#dcfce7' : '#fee2e2',
                        color: m.status === 'active' ? '#15803d' : '#b91c1c',
                      }}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => openEditModal(m)}
                        style={{ padding: 8, borderRadius: 8, border: 'none', background: '#eff6ff', color: '#2563eb', cursor: 'pointer' }}
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        style={{ padding: 8, borderRadius: 8, border: 'none', background: '#fef2f2', color: '#dc2626', cursor: 'pointer' }}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ background: '#ffffff', borderRadius: 16, padding: 24, width: '100%', maxWidth: 460 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Briefcase size={18} color="#e11d48" />
                {form.id ? 'Edit Marketing Member' : `Add Marketing ${form.role === 'manager' ? 'Manager' : 'Agent'}`}
              </h2>
              <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Enter full name"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Mobile Number (OTP Login) *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={form.phoneNumber}
                  onChange={(e) => setForm((f) => ({ ...f, phoneNumber: sanitizeMobileInput(e.target.value) }))}
                  placeholder="10-digit mobile number"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Role *</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff' }}
                  >
                    <option value="agent">Agent</option>
                    <option value="manager">Manager</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff' }}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {form.role === 'agent' && (
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Reporting Manager *</label>
                  <select
                    required
                    value={form.managerId}
                    onChange={(e) => setForm((f) => ({ ...f, managerId: e.target.value }))}
                    style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff' }}
                  >
                    <option value="">Select reporting manager...</option>
                    {managers.map((mgr) => (
                      <option key={mgr._id} value={mgr._id}>
                        {mgr.name} (+91 {mgr.phoneNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 4 }}>Email (Optional)</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="optional@qinrooms.com"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={{ padding: '10px 16px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  style={{ padding: '10px 18px', borderRadius: 10, border: 'none', background: '#0f172a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}
                >
                  {isSaving ? 'Saving...' : form.id ? 'Save Changes' : 'Create Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
