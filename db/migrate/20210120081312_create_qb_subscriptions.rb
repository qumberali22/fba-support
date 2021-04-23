class CreateQbSubscriptions < ActiveRecord::Migration[5.0]
  def change
    create_table :qb_subscriptions do |t|
      t.belongs_to  :plan
      t.datetime    :last_charged_at
      t.belongs_to  :user

      t.timestamps
    end
  end
end
