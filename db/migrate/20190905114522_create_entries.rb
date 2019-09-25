class CreateEntries < ActiveRecord::Migration[5.0]
  def change
    create_table :entries do |t|
      t.string    :id_type, default: "ASIN"
      t.string    :id_value
      t.string    :title
      t.string    :description
      t.integer   :vendorasin_id
      t.string    :status, default: "processing"
      t.timestamps
    end
  end
end
