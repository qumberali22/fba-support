class CreateQbAccounts < ActiveRecord::Migration[5.0]
  def change
    create_table :qb_accounts do |t|
      t.string      :name
      t.string      :customer_id
      t.string      :source_id
      t.string      :source_type
      t.belongs_to  :user
      t.timestamps
    end
  end
end
