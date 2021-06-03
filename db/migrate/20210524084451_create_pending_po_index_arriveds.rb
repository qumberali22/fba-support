class CreatePendingPoIndexArriveds < ActiveRecord::Migration[5.0]
  def change
    create_table :pending_po_index_arriveds do |t|
      t.integer :vendor_address_id
      t.datetime :received_at
      t.string :tracking_number

      t.references :user, index: true
      t.references :pending_po_index, index: true
      t.timestamps
    end
  end
end
