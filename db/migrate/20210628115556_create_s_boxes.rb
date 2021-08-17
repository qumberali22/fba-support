class CreateSBoxes < ActiveRecord::Migration[5.0]
  def change
    create_table :s_boxes do |t|
      t.timestamps
    end
  end
end
