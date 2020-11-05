class AddFeedReferenceToVendor < ActiveRecord::Migration[5.0]

  def up
    add_reference :feeds, :vendor, index: true
  end

  def down
    remove_column :feeds, :vendor_id
  end
end
