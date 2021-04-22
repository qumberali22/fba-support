class AddCredsForToQuickbooks < ActiveRecord::Migration[5.0]
  def up
    add_column :quickbooks, :creds_for, :string, default: 'default'
  end

  def down
    remove_column :quickbooks, :creds_for
  end
end
