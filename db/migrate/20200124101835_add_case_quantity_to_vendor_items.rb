class AddCaseQuantityToVendorItems < ActiveRecord::Migration[5.0]
  def change
    puts "START TIME #{Time.now}"
    add_column :vendoritems, :case_quantity, :integer
    puts "END TIME #{Time.now}"
    # add_index :vendoritems, :case_quantity #COMMENTED INDEX FOR NOW
  end
end
