class AddColumnAutomaticGeneratedToPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pos, :automatic_generated, :boolean, default: false
  end

  def down
    remove_column :pos, :automatic_generated, :boolean, default: false
  end
end
