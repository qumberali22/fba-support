class AddEmailConfirmationToUser < ActiveRecord::Migration[5.0]
  def change
    change_table :users do |t|
      t.string   :phone_number
      t.string   :confirmation_token, unique: true
      t.datetime :confirmed_at
      t.datetime :confirmation_sent_at
      t.string   :unconfirmed_email
    end
  end
end
