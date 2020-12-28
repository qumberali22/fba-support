class AddLmsStudentIdToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :lms_student_id, :integer
  end
end
