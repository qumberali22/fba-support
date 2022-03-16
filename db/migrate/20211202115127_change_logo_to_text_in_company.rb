class ChangeLogoToTextInCompany < ActiveRecord::Migration[5.0]
  def change
    change_column :companies, :logo, :text
  end
end
