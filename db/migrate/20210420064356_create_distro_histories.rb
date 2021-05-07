class CreateDistroHistories < ActiveRecord::Migration[5.0]
  def change
    create_table :distro_histories do |t|
      t.datetime    :action_time
      t.string      :action_type
      t.belongs_to  :pending_po_index
      t.float       :credit, default: 0.0
      t.float       :credit_used, default: 0.0
      t.float       :amount, default: 0.0
      t.timestamps
    end
  end
end
