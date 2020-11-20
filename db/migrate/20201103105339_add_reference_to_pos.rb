class AddReferenceToPos < ActiveRecord::Migration[5.0]
  def up
    add_reference :pos, :feed, index: true
  end

  def down
    remove_column :pos, :feed_id
  end
end
