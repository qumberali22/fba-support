class CreateQbPlans < ActiveRecord::Migration[5.0]
  def change
    create_table :qb_plans do |t|
      t.string  :name
      t.float   :amount
      t.integer :interval

      t.timestamps
    end
  end
end
