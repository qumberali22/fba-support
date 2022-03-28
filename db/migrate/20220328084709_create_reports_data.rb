class CreateReportsData < ActiveRecord::Migration[5.0]
   def change
    create_table :reports_data do |t|
      t.string :report_id
      t.integer :user_id
      t.string :asset_key
      t.timestamps
    end
    add_index :reports_data, :report_id
    add_index :reports_data, :user_id
    add_index :reports_data, :asset_key
  end
end
