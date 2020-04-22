class CreateImages < ActiveRecord::Migration[5.0]
  def change
    create_table :images do |t|
      t.string        :name
      t.text          :url
      t.belongs_to    :outbound_shipment, index: true
      t.timestamps
    end
  end
end
