class CreateReportsData < ActiveRecord::Migration[5.0]
  def change
    create_table :reports_data do |t|
      t.string :report_id
      t.index :report_id
      t.integer :user_id
      t.index :user_id
      t.string :asset_key
      t.index :asset_key
      t.timestamps
    end
  end
end
