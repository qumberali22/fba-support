class ChangeEncoding < ActiveRecord::Migration[5.0]
  def change
    config = Rails.configuration.database_configuration
    db_name = config[Rails.env]["database"]
    collate = 'utf8mb4_unicode_ci'
    char_set = 'utf8mb4'

    execute("ALTER DATABASE #{db_name} CHARACTER SET #{char_set} COLLATE #{collate};")
    tables_for_collation_change = ["vendoritems", "vendorasins", "file_uploads", "entries"]
    ActiveRecord::Base.connection.tables.each do |table|
      next unless tables_for_collation_change.include?(table)
      puts table
      execute("ALTER TABLE #{table} CONVERT TO CHARACTER SET #{char_set} COLLATE #{collate};")
    end
  end
end
