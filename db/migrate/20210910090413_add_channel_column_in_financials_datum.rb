class AddChannelColumnInFinancialsDatum < ActiveRecord::Migration[5.0]
  def up
    add_column :financials_data, :fulfillment_channel, :string
  end

  def down
    remove_column :financials_data, :fulfillment_channel
  end
end
