class ManageMergingRolesService

  def initialize
    @roles = Role.all
  end

  def merge_roles
    buyer_role             = Role.find_by(name: "Buyer")
    warehouse_role         = Role.find_by(name: "Warehouse")
    warehouse_manager_role = Role.find_by(name: "Manager")

    return {message: "ALL ROLES HAVE BEEN ASSIGNED", status: 200} if [buyer_role, warehouse_role, warehouse_manager_role].include?(nil)

    puts warehouse_manager_role.users.count
    puts warehouse_role.users.count

    warehouse_manager_role.update(name: Role::WAREHOUSE_MANAGER)

    warehouse_role.users.update_all(role_id: warehouse_manager_role.id)

    buyer_role.update(name: Role::PUBLIC_USER)
    User.where(role_id: nil).update_all(role_id: buyer_role.id)
    warehouse_role.delete
    return {
      warehouse_managers: warehouse_manager_role.users.count,
      public_users: buyer_role.count
    }
  end
end
