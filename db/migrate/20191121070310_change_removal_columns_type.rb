class ChangeRemovalColumnsType < ActiveRecord::Migration[5.0]
  def up
    change_column :fba_fulfillment_removal_order_details, :requested_quantity, :integer
    change_column :fba_fulfillment_removal_order_details, :cancelled_quantity, :integer
    change_column :fba_fulfillment_removal_order_details, :disposed_quantity, :integer
    change_column :fba_fulfillment_removal_order_details, :shipped_quantity, :integer
    change_column :fba_fulfillment_removal_order_details, :in_process_quantity, :integer
    change_column :fba_fulfillment_removal_order_details, :removal_fee, :float
    change_column :fba_removal_shipments, :user_note, :text
  end

  def down
    change_column :fba_fulfillment_removal_order_details, :requested_quantity, :string
    change_column :fba_fulfillment_removal_order_details, :cancelled_quantity, :string
    change_column :fba_fulfillment_removal_order_details, :disposed_quantity, :string
    change_column :fba_fulfillment_removal_order_details, :shipped_quantity, :string
    change_column :fba_fulfillment_removal_order_details, :in_process_quantity, :string
    change_column :fba_fulfillment_removal_order_details, :removal_fee, :string
    change_column :fba_removal_shipments, :user_note, :string
  end
end
