import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { DataTable } from '../../components/ui/DataTable'
import { ErrorState, Loading, PageHeading } from '../../components/ui/Feedback'
import { ConfirmModal } from '../../components/ui/Modal'
import { COMPACT_INPUT_CLASSES, DANGER_BUTTON } from '../../components/ui/styles'
import { api, errorMessage } from '../../lib/api'
import { formatDate, money } from '../../lib/format'
import type { Role, UserListItem } from '../../types/api'
import { useAuth } from '../auth/useAuth'

const USERS = ['users']

export default function UsersAdmin() {
  const { user: me } = useAuth()
  const queryClient = useQueryClient()
  const [deleting, setDeleting] = useState<UserListItem | null>(null)
  const users = useQuery({
    queryKey: USERS,
    queryFn: async () => (await api.get<UserListItem[]>('/users')).data,
  })
  const refresh = () => queryClient.invalidateQueries({ queryKey: USERS })

  const changeRole = useMutation({
    mutationFn: ({ user, role }: { user: UserListItem; role: Role }) =>
      api.put(`/users/${user.id}/role`, { role }),
    // Roles travel inside the login token, so an open session keeps the old one.
    onSuccess: (_, { user, role }) =>
      toast.success(`${user.fullName} is now ${role === 'Admin' ? 'an admin' : 'a customer'}`, {
        description: 'It takes effect the next time they log in.',
      }),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: refresh,
  })

  const remove = useMutation({
    mutationFn: (user: UserListItem) => api.delete(`/users/${user.id}`),
    onSuccess: (_, user) => {
      toast.success(`Deleted ${user.fullName}`)
      setDeleting(null)
    },
    onSettled: refresh,
  })

  return (
    <div className="flex flex-col gap-8">
      <PageHeading eyebrow="ACCESS" title="Users" />
      {users.isPending ? (
        <Loading label="Loading users…" />
      ) : users.isError ? (
        <ErrorState error={users.error} onRetry={() => users.refetch()} />
      ) : (
        <DataTable caption="Users" columns={['User', 'Joined', 'Orders', 'Spent', 'Role', 'Actions']}>
          {users.data.map((user) => {
            const isMe = user.id === me?.id
            return (
              <tr key={user.id}>
                <td>
                  <span className="font-semibold">
                    {user.fullName}
                    {isMe && ' (you)'}
                  </span>
                  <span className="block text-[13px] text-muted">{user.email}</span>
                </td>
                <td className="whitespace-nowrap text-muted">{formatDate(user.createdAt)}</td>
                <td>{user.orderCount}</td>
                <td className="whitespace-nowrap">{money(user.totalSpent)}</td>
                <td>
                  <select
                    aria-label={`Role of ${user.fullName}`}
                    value={user.role}
                    disabled={isMe || changeRole.isPending}
                    onChange={(event) =>
                      changeRole.mutate({ user, role: event.target.value as Role })
                    }
                    className={`${COMPACT_INPUT_CLASSES} min-w-[120px] disabled:opacity-60`}
                  >
                    <option>Customer</option>
                    <option>Admin</option>
                  </select>
                </td>
                <td className="text-right">
                  {!isMe && (
                    <button
                      type="button"
                      className={DANGER_BUTTON}
                      aria-label={`Delete ${user.fullName}`}
                      onClick={() => {
                        remove.reset()
                        setDeleting(user)
                      }}
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </DataTable>
      )}

      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.fullName}?`}
          confirmLabel="Delete"
          pending={remove.isPending}
          error={remove.isError ? errorMessage(remove.error) : undefined}
          onConfirm={() => remove.mutate(deleting)}
          onClose={() => setDeleting(null)}
        >
          Their cart, wishlist and reviews go too. Anyone with past orders cannot be deleted.
        </ConfirmModal>
      )}
    </div>
  )
}
