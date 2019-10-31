class AddPrepChargesToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :warehouse_charges, :float, default: 2
    add_column :users, :sold_as_set_charges, :float, default: 0.18
    add_column :users, :mix_2d_labels_charges, :float, default: 0.22
    add_column :users, :pallete_charges, :float, default: 15
    add_column :users, :pallete_label_charges, :float, default: 0.18

    add_column :shipment_invoices, :warehouse_charges, :float
  end
end
