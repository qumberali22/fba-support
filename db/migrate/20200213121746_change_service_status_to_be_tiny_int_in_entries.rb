class ChangeServiceStatusToBeTinyIntInEntries < ActiveRecord::Migration[5.0]
  def up
      change_column :entries, :service_status, :integer, limit: 1
  end

  def down
      change_column :entries, :service_status, :string
  end
end
