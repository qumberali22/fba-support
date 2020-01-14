class AddColumnRemovalActionToLocation < ActiveRecord::Migration[5.0]
  def change
    add_column :locations, :removal_action, :boolean, default: false
  end
end
