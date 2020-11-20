class CreateFeeds < ActiveRecord::Migration[5.0]
  def change
    create_table :feeds do |t|
      t.string  :name, null: false
      t.string  :amazon_id, default: "", null: false
      t.string  :mail_to, default: "", null: false
      t.string  :status, default: "processing"
      t.timestamps
    end
  end
end
