class CreateOrderInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :order_invoices do |t|
      t.string  :order_id
      t.text    :file_url
      t.timestamps
    end
  end
end
