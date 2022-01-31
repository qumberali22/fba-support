class AddDistributionColumnsToCompany < ActiveRecord::Migration[5.0]
  def change
    add_column :companies, :distribution_logo, :string
    add_column :companies, :distribution_name, :string
  end
end
