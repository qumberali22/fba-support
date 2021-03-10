class AddEcsTaskIdInFile < ActiveRecord::Migration[5.0]
  def up
    add_column :file_uploads, :ecs_task_id, :string
  end

  def down
    remove_column :file_uploads, :ecs_task_id
  end
end
