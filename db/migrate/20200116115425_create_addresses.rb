class CreateAddresses < ActiveRecord::Migration[5.0]
  def change
    create_table :addresses do |t|
      t.string    :addressable_type
      t.integer   :addressable_id
      t.string    :title
      t.string    :address_line_1
      t.string    :address_line_2
      t.string    :city
      t.string    :zipcode
      t.string    :state_or_province
      t.string    :country
      t.boolean   :default_address, default: false

      t.index    :addressable_type
      t.index    :addressable_id
      t.index    :title
      t.index    :address_line_1
      t.index    :address_line_2
      t.index    :city
      t.index    :zipcode
      t.index    :default_address
      
      t.timestamps
    end
  end
end
