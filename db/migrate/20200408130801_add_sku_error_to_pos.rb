class AddSkuErrorToPos < ActiveRecord::Migration[5.0]
  def change
    add_column :pos, :sku_status, :string
  end
end
