class ManageFailedPaymentsService
  include ::ChargesHelper
  def initialize()
    @pending_po_indices = PendingPoIndex.where(qb_source_type: 'bank').where.not(distro_qb_charge_id: nil)
  end

  def manage_payment_status
    @pending_po_indices.each do |pending_po_index|
      next if ((DateTime.now.to_i - pending_po_index.charged_at.to_time.to_i)/60/60/24) > 7
      distro_history = pending_po_index.distro_histories.where(action_type: "charge", source: 'bank').last
      next if distro_history.charge_by_qb.zero? || distro_history.charge_by_qb.nil?
      user = pending_po_index.vendor.user
      url = get_qb_payments_url("/quickbooks/v4/payments/echecks/#{pending_po_index.distro_qb_charge_id}")
      charge = send_request(url, 'get', {}, {}, "distro", user)
      if charge[:result]["status"] == 'DECLINED'
        pending_po_index.update(qb_source_type: nil, charged: nil, invoice_status: 3, distro_qb_charge_id: nil, charged_at: nil, charged_amount: nil, charged_by_card: nil, credit_used: nil)
        credit = distro_history.credit_before
        credit_amount = user.credit_amount
        user.update_columns(credit_amount: credit_amount + credit)
        pending_po_index.distro_histories.create(action_time: DateTime.now, action_type: "payment reversed", credit: credit_amount + credit, credit_used: credit, note: 'Payment method declined! User credit reversed', credit_before: credit_amount)
      end
    end
  end
end
