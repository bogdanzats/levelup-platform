import { getAdminUsersAction } from "@/app/actions/admin"
import UserTable from "@/components/admin/UserTable"

export default async function AdminUsersPage() {
  const users = await getAdminUsersAction()

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Users</h1>
        <p className="text-muted-foreground text-sm mt-1">{users.length} total users</p>
      </div>
      <UserTable initialUsers={users} />
    </div>
  )
}
