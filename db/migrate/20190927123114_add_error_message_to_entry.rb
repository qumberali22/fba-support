class AddErrorMessageToEntry < ActiveRecord::Migration[5.0]
  def change
    add_column :entries, :error_message, :string, default: "N/A"
  end
end
