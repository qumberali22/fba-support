class AddForeignKeyOfUserToDashboard < ActiveRecord::Migration[5.0]
  def change
    add_reference :dashboards, :user, foreign_key: true
    add_column :dashboards, :dashboard_date, :date
  end
end
