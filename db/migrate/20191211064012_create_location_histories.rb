class CreateLocationHistories < ActiveRecord::Migration[5.0]
  def change
    create_table :location_histories do |t|
      t.belongs_to  :user, index: true
      t.belongs_to  :location, index: true
      t.datetime    :start_time
      t.datetime    :end_time
      t.timestamps
    end
  end
end
