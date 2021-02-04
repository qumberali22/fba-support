class AddDefaultSourceTypeToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :default_qb_source_type, :string
  end

  def down
    remove_column :users, :default_qb_source_type
  end
end
