class CreateRsImages < ActiveRecord::Migration[5.0]
  def change
    create_table :rs_images do |t|
      t.string        :name
      t.text          :url
      t.belongs_to    :fba_removal_shipment, index: true
      t.timestamps
    end
  end
end
