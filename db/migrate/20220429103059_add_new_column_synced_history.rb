class AddNewColumnSyncedHistory < ActiveRecord::Migration[5.0]
  def change
    add_column :report_sync_histories, :seller_id, :string
    add_column :report_sync_histories, :marketplace_id, :string
  end
end
