class OptimiseDbColumns < ActiveRecord::Migration[5.0]

  def up
    change_column :entries, :service_status, :string, limit: 5
    add_index :entries, :service_status
  end

  def down
    change_column :entries, :service_status, :string, limit: 255
    remove_index :entries, :service_status
  end

end
