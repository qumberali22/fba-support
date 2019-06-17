class ChangeColumn < ActiveRecord::Migration[5.0]
  def change
  	change_column :vendorasins, :notes, :text
  end
end
