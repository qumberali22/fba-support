class RemoveStorageInvoiceRefFromLocationHistory < ActiveRecord::Migration[5.0]
  def change
    remove_reference :location_histories, :storage_invoice, foreign_key: true
  end
end
