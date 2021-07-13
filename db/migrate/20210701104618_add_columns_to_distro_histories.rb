class AddColumnsToDistroHistories < ActiveRecord::Migration[5.0]
  def up
    add_column :distro_histories, :source, :string
    add_column :distro_histories, :note, :text
  end

  def down
    remove_column :distro_histories, :source
    remove_column :distro_histories, :note
  end
end
