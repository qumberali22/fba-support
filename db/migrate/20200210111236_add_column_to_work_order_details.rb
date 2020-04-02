class AddColumnToWorkOrderDetails < ActiveRecord::Migration[5.0]
  def up
    add_column :work_order_details, :original_work_order_ref, :integer
    add_column :outbound_shipments, :work_order_detail_id, :integer
  end

  def down
    remove_column :work_order_details, :original_work_order_ref
    remove_column :outbound_shipments, :work_order_detail_id
  end
end
