class AddDistroStripIdToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :distro_stripe_id, :string
  end

  def down
    remove_column :users, :distro_stripe_id
  end
end
