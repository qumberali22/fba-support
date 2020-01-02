class AddStorageInvoiceRefToLocationHistory < ActiveRecord::Migration[5.0]
  def up
    add_reference :location_histories, :storage_invoice, foreign_key: true
  end

  def down
    remove_reference :location_histories, :storage_invoice, foreign_key: true
  end
end
