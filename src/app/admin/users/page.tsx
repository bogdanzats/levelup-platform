import { getAdminUsersAction } from "@/app/actions/admin"
import UserTable from "@/components/admin/UserTable"

export default async function AdminUsersPage() {
  const users = await getAdminUsersAction()

  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-xs text-orange-500">{"// users"}</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">Users</h1>
        <p className="mt-1 font-mono text-sm text-muted-foreground tabular-nums">{users.length} total</p>
      </div>
      <UserTable initialUsers={users} />
    </div>
  )
}
