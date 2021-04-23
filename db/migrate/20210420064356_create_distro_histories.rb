class CreateDistroHistories < ActiveRecord::Migration[5.0]
  def change
    create_table :distro_histories do |t|
      t.datetime    :action_time
      t.string      :action_type
      t.belongs_to  :pending_po_index
      t.float       :credit
      t.float       :credit_used
      t.float       :charged_amount
      t.timestamps
    end
  end
end
