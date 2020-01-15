class AddLocationItemIdToPOs < ActiveRecord::Migration[5.0]
  def up
    add_reference :pending_pos, :location_item, index: true
    add_reference :pos, :location_item, index: true
  end

  def down
    remove_reference :pending_pos, :location_item, index: true
    remove_reference :pos, :location_item, index: true
  end
end
