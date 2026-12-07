import { useState, useEffect } from 'react';
import { MapPin, Search, Users } from 'lucide-react';
import { Avatar, Badge, Button, EmptyState, Input, PageHeader, Select, TBody, THead, Table, TableSkeleton, Td, Th } from '@/components/ui';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import useDocumentTitle from '@/hooks/useDocumentTitle';
import { ROLES, ROLE_LABELS } from '@/config/constants';
import { formatDate } from '@/utils/format';

const roleOptions = Object.values(ROLES).map((role) => ({ value: role, label: ROLE_LABELS[role] }));

export default function AdminUsersPage() {
  useDocumentTitle('Manage users');
  const { user: me, updateUser, fetchUsers } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchUsers();
        if (!cancelled) setUsers(data);
      } catch {
        if (!cancelled) setUsers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [fetchUsers]);

  const term = query.trim().toLowerCase();
  const visible = users
    .filter((person) => !role || person.role === role)
    .filter((person) => !term || `${person.name} ${person.email} ${person.phone}`.toLowerCase().includes(term))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  async function handleRoleChange(person, nextRole) {
    setBusyUserId(person.id);
    try {
      const updated = await updateUser(person.id, { role: nextRole });
      setUsers((current) =>
        current.map((u) => (u.id === person.id ? { ...u, ...updated } : u))
      );
      toast.success(`${person.name} is now ${ROLE_LABELS[nextRole]}.`);
    } catch {
      toast.error('Could not update role. Please try again.');
    } finally {
      setBusyUserId('');
    }
  }

  async function handleToggleStatus(person) {
    const suspend = person.isActive !== false;
    setBusyUserId(person.id);
    try {
      const updated = await updateUser(person.id, { status: suspend ? 'suspended' : 'active' });
      setUsers((current) =>
        current.map((u) => (u.id === person.id ? { ...u, ...updated } : u))
      );
      toast.success(suspend ? `${person.name} was suspended.` : `${person.name} was reactivated.`);
    } catch {
      toast.error('Could not update status. Please try again.');
    } finally {
      setBusyUserId('');
    }
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Users" description="Change roles and suspend accounts. You cannot change your own account here." />
        <TableSkeleton rows={5} columns={6} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Users" description="Change roles and suspend accounts. You cannot change your own account here." />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_14rem]">
        <div className="relative">
          <Input
            type="search"
            aria-label="Search users"
            placeholder="Search name, email or phone"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            inputClassName="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
        </div>
        <Select
          aria-label="Filter by role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          options={roleOptions}
          placeholder="All roles"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try a different search or role." />
      ) : (
        <Table>
          <THead>
            <Th>User</Th>
            <Th>Phone</Th>
            <Th>Role</Th>
            <Th>Location</Th>
            <Th>Status</Th>
            <Th>Joined</Th>
            <Th className="text-right">Actions</Th>
          </THead>
          <TBody>
            {visible.map((person) => {
              const isMe = person.id === me.id;
              const suspended = person.isActive === false;
              return (
                <tr key={person.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <Avatar name={person.name} size="sm" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900">
                          {person.name}
                          {isMe && <span className="ml-1.5 text-xs font-normal text-slate-500">(you)</span>}
                        </p>
                        <p className="text-xs text-slate-500">{person.email}</p>
                      </div>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap">{person.phone}</Td>
                  <Td>
                    <Select
                      aria-label={`Role for ${person.name}`}
                      value={person.role}
                      onChange={(event) => handleRoleChange(person, event.target.value)}
                      options={roleOptions}
                      disabled={isMe || busyUserId === person.id}
                      selectClassName="min-w-[10rem]"
                    />
                  </Td>
                  <Td className="whitespace-nowrap">
                    {person.location ? (
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {person.location.city || 'Saved'}
                      </span>
                    ) : (
                      <span className="text-slate-400">Not set</span>
                    )}
                  </Td>
                  <Td>
                    <Badge tone={suspended ? 'red' : 'green'}>{suspended ? 'Suspended' : 'Active'}</Badge>
                  </Td>
                  <Td className="whitespace-nowrap">{formatDate(person.createdAt)}</Td>
                  <Td className="text-right">
                    <Button
                      size="sm"
                      variant={suspended ? 'outline' : 'dangerOutline'}
                      disabled={isMe}
                      loading={busyUserId === person.id}
                      loadingText={suspended ? 'Reactivating…' : 'Suspending…'}
                      onClick={() => handleToggleStatus(person)}
                    >
                      {suspended ? 'Reactivate' : 'Suspend'}
                    </Button>
                  </Td>
                </tr>
              );
            })}
          </TBody>
        </Table>
      )}
    </>
  );
}
