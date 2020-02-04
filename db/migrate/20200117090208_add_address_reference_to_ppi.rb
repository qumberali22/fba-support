class AddAddressReferenceToPpi < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :company_address_id, :integer
    add_column :pending_po_indices, :vendor_address_id, :integer
  end
end
