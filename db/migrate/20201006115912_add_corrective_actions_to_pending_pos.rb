class AddCorrectiveActionsToPendingPos < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_pos, :amazon_corrective_actions, :text
  end
end
