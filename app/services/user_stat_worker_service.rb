class UserStatWorkerService
  def stats_for_users(user_id = nil)
    if user_id.nil?
      User.joins(:pending_pos).uniq.each do |user|
        if user.is_affiliate_manager?
          user_and_its_affiliate = user.affiliates
          pending_po_ids = Array.new
          user_and_its_affiliate.each do |pending_pos_for_users|
            pending_po_ids.concat(pending_pos_for_users.pending_pos.ids)
          end
          update_po_stat(user.id, pending_po_ids)
        elsif user.is_owner_warehouse
          company_address_id = user.is_owner_warehouse.id
          pending_po_index_ids = PendingPoIndex.where(company_address_id: company_address_id).pluck(:id)
          pending_po_ids = PendingPo.where(pending_po_index_id: pending_po_index_ids).pluck(:id)
          update_po_stat(user.id, pending_po_ids)
        else
          pending_pos_ids = user.pending_pos.ids
          update_po_stat(user.id, pending_po_ids)
        end
      end
    else
      user = User.find_by(id: user_id)
      if user.present? && user.pending_pos.present?
        if user.is_affiliate_manager?
          user_and_its_affiliate = user.affiliates
          pending_po_ids = Array.new
          user_and_its_affiliate.each do |pending_pos_for_users|
            pending_po_ids.concat(pending_pos_for_users.pending_pos.ids)
          end
          update_po_stat(user.id, pending_po_ids)
        elsif user.is_owner_warehouse
          company_address_id = user.is_owner_warehouse.id
          pending_po_index_ids = PendingPoIndex.where(company_address_id: company_address_id).pluck(:id)
          pending_po_ids = PendingPo.where(pending_po_index_id: pending_po_index_ids).pluck(:id)
          update_po_stat(user.id, pending_po_ids)
        else
          pending_pos_ids = user.pending_pos.ids
          update_po_stat(user.id, pending_po_ids)
        end
      end
    end
  end

  def update_po_stat(user_id, pending_pos_ids)
    result = PendingPo.stats(pending_pos_ids)
    po_stat = PoStat.find_or_initialize_by(user_id: user_id)
    po_stat.update(result)
  end
end