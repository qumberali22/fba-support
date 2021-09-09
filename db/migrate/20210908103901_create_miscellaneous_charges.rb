class CreateMiscellaneousCharges < ActiveRecord::Migration[5.0]
  def change
    create_table :miscellaneous_charges do |t|
      t.decimal :amount, precision: 11, scale: 2, default: 0
      t.datetime :charged_at
      t.string :channel, default: 'FBA'
      t.text :description
      t.belongs_to :user
      t.timestamps
    end
  end
end
