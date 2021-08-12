class AddReasonToDistoryHistories < ActiveRecord::Migration[5.0]
  def up
    add_column :distro_histories, :reason, :text
  end

  def down
    remove_column :distro_histories, :reason
  end
end
