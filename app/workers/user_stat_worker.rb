class UserStatWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(user_id = nil)
    if user_id.nil?
      User.joins(:pending_pos).uniq.each do |user|
          update_po_stat(user)
      end
    else
      user = User.find_by(id: user_id)
      if user.present? && user.pending_pos.present?
        update_po_stat(user)
      end
    end
  end

  def update_po_stat(user)
    pending_pos_ids = user.pending_pos.ids
    result = PendingPo.stats(pending_pos_ids)
    po_stat = PoStat.find_or_initialize_by(user_id: user_id)
    po_stat.update(result)
  end

end
