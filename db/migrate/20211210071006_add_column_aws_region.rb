class AddColumnAwsRegion < ActiveRecord::Migration[5.0]
  def up
    add_column :stores, :aws_region, :string
  end

  def down
    remove_column :stores, :aws_region
  end
end
