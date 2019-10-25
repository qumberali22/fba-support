class AddTimeStempsToFileUpload < ActiveRecord::Migration[5.0]
  def up
    add_column :file_uploads, :matching_last_processed_at,      :datetime, default: -> { 'CURRENT_TIMESTAMP' }
    add_column :file_uploads, :lowest_price_last_processed_at,  :datetime, default: -> { 'CURRENT_TIMESTAMP' }
    add_column :file_uploads, :competitive_last_processed_at,   :datetime, default: -> { 'CURRENT_TIMESTAMP' }
    add_column :file_uploads, :estimate_fee_last_processed_at,  :datetime, default: -> { 'CURRENT_TIMESTAMP' }
    add_column :file_uploads, :scraping_last_processed_at,      :datetime, default: -> { 'CURRENT_TIMESTAMP' }
    add_column :file_uploads, :est_sale_last_processed_at,      :datetime, default: -> { 'CURRENT_TIMESTAMP' }
  end

  def down
    remove_column :file_uploads, :matching_last_processed_at
    remove_column :file_uploads, :lowest_price_last_processed_at
    remove_column :file_uploads, :competitive_last_processed_at
    remove_column :file_uploads, :estimate_fee_last_processed_at
    remove_column :file_uploads, :scraping_last_processed_at
    remove_column :file_uploads, :est_sale_last_processed_at
  end
end
