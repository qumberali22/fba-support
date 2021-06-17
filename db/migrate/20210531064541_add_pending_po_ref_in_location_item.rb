class AddPendingPoRefInLocationItem < ActiveRecord::Migration[5.0]
  def up
    add_reference :location_items, :pending_po, index: true
  end

  def down
    remove_reference :location_items, :pending_po, index: true
  end
end
