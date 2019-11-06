class CreateFbaFulfillmentRemovalOrderDetails < ActiveRecord::Migration[5.0]
  def change
    create_table :fba_fulfillment_removal_order_details do |t|
      t.datetime      :request_date
      t.string        :order_id
      t.string        :order_type
      t.string        :order_status
      t.datetime      :last_updated_date
      t.string        :sku
      t.string        :fnsku
      t.string        :disposition
      t.string        :requested_quantity
      t.string        :cancelled_quantity
      t.string        :disposed_quantity
      t.string        :shipped_quantity
      t.string        :in_process_quantity
      t.string        :removal_fee
      t.string        :currency
    end
  end
end
