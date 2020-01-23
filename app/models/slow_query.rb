# == Schema Information
#
# Table name: slow_log
#
#  start_time     :datetime         default(NULL), not null
#  user_host      :text(16777215)   not null
#  query_time     :time             not null
#  lock_time      :time             not null
#  rows_sent      :integer          not null
#  rows_examined  :integer          not null
#  db             :string(512)      not null
#  last_insert_id :integer          not null
#  insert_id      :integer          not null
#  server_id      :integer          unsigned, not null
#  sql_text       :text(16777215)   not null
#  thread_id      :bigint           unsigned, not null
#  rows_affected  :integer          not null
#

class SlowQuery < ApplicationRecord

  establish_connection 'logs'.to_sym
  self.table_name = 'slow_log'

end
