class AddQbChargeIdToTables < ActiveRecord::Migration[5.0]
  def up
    add_column :storage_invoices, :qb_charge_id, :string
    add_column :removal_invoices, :qb_charge_id, :string
    add_column :shipment_invoices, :qb_charge_id, :string
    add_column :pending_po_indices, :distro_qb_charge_id, :string
  end

  def down
    remove_column :storage_invoices, :qb_charge_id
    remove_column :removal_invoices, :qb_charge_id
    remove_column :shipment_invoices, :qb_charge_id
    remove_column :pending_po_indices, :distro_qb_charge_id
  end
end
