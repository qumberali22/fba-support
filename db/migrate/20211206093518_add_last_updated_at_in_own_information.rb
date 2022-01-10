class AddLastUpdatedAtInOwnInformation < ActiveRecord::Migration[5.0]
  def change
    add_column :own_informations, :last_updated_at, :datetime
  end
end
