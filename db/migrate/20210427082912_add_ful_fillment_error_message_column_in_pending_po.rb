class AddFulFillmentErrorMessageColumnInPendingPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :fulfillment_error_message, :string
  end

  def down
    remove_column :pending_pos, :fulfillment_error_message
  end
end
