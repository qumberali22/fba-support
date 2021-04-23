class ChangeColumnName < ActiveRecord::Migration[5.0]
  def up
    rename_column :users, :default_qb_card_id, :default_qb_source_id
  end

  def down
    rename_column :users, :default_qb_source_id, :default_qb_card_id
  end
end
