class AddANewTableReportSyncHistory < ActiveRecord::Migration[5.0]
  def change
    create_table :report_sync_historys do |t|
      t.string :report_type
      t.datetime :last_synced_at
      t.references :user, foreign_key: true, index: true
      t.timestamps
    end
  end
end
