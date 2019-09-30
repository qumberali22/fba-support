class IndexesManagementOnVendoritems < ActiveRecord::Migration[5.0]
  def up
    if Rails.env.development?
      puts "********************************************************************"
      puts "********************************************************************"
      puts "********* IF ANY ERROR OCCUES, REMOVE DUPLICATE RECORDS  ***********"
      puts "***************** RUNNING FOR DEVELOPMENT ONLY  ********************"
      puts "********************************************************************"
      puts "********************************************************************"
      if ActiveRecord::Base.connection.index_exists? :vendoritems, [:vendorsku, :vendor_id]
        remove_index "vendoritems", name: "index_vendoritems_on_vendorsku_and_vendor_id"
      end
      add_index :vendoritems, [:vendorasin_id, :vendor_id], unique: true
    end
  end

  def down
    if Rails.env.development?
      puts "********************************************************************"
      puts "********************************************************************"
      puts "********* IF ANY ERROR OCCUES, REMOVE DUPLICATE RECORDS  ***********"
      puts "***************** RUNNING FOR DEVELOPMENT ONLY  ********************"
      puts "********************************************************************"
      puts "********************************************************************"
      if ActiveRecord::Base.connection.index_exists? :vendoritems, [:vendorasin_id, :vendor_id]
        remove_index "vendoritems", name: "index_vendoritems_on_vendorasin_id_and_vendor_id"
      end
      add_index :vendoritems, [:vendorsku, :vendor_id], unique: true
    end
  end
end
