class CreateDashboards < ActiveRecord::Migration[5.0]
  def change
    create_table :dashboards do |t|
      t.float :arriving_shipment, default: 0
      t.float :arriving_unit, default: 0
      t.float :recieved_shipment, default: 0
      t.float :recieved_unit, default: 0
      t.float :shipped_shipment, default: 0
      t.float :shipped_unit, default: 0
      t.float :in_progress_shipment, default: 0
      t.float :in_progress_unit, default: 0, limit: 50

      t.timestamps
    end
  end
end
