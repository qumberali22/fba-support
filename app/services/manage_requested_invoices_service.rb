class ManageRequestedInvoicesService
  include ::ChargesHelper
  def initialize
    @invoices = []
    [ShipmentInvoice, RemovalInvoice, StorageInvoice].each do |klass|
      @invoices << klass.requested
    end
  end

  def manage_payment_status
    @invoices.flatten.each do |invoice|
      begin
        url = get_qb_payments_url("/quickbooks/v4/payments/charges/#{invoice.qb_charge_id}")
        c_name = if invoice.instance_of('ShipmentInvoice')
                   invoice.user&.affiliate_manager&.master_shipment_enabled ? 'affiliates' : 'dd_llc'
                 else
                   'dd_llc'
                 end
        next if c_name == 'dd_llc'

        charge = send_request(url, 'get', {}, {}, c_name, invoice.user)
        next if charge[:result]['status'] == 'PENDING'

        if charge[:result]['status'] == 'FAILED'
          parse_all_payment_sources invoice, charge
        else
          invoice.set_paid_date charge[:result]['status'] == 'CAPTURED'
        end
      rescue StandardError => e
        puts e
      end
      sleep(1)
    end
  end

  private

  def parse_all_payment_sources(invoice, current_charge)
    invoice_successful = false
    # payment_sources = invoice.user.all_sources.select{|source| source.id != current_charge.source.id && source.object != 'bank_account'}
    qb_creds, c_name = if invoice.instance_of('ShipmentInvoice')
                         invoice.user&.affiliate_manager&.master_shipment_enabled ? [invoice.user.affiliate_qb, 'affiliates'] : [invoice.user.dd_llc, 'dd_llc']
                       else
                         [invoice.user.dd_llc, 'dd_llc']
                       end
    return if c_name == 'dd_llc'

    url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards")
    cards = send_request(url, 'get', {}, {}, c_name, invoice.user)
    cards[:result].each do |payment_source|
      sub_total = invoice.grand_total
      surcharge = (sub_total * 3.5 * 0.01)
      amount = (sub_total + surcharge).round(2)
      begin
        payloads = {
          amount: amount,
          currency: 'USD',
          context: { mobile: 'false', isEcommerce: 'true' },
          description: "#{invoice.model_name.human.titleize} Payment #{invoice.id} #{invoice.name}",
          cardOnFile: payment_source['id']
        }
        url = get_qb_payments_url('/quickbooks/v4/payments/charges')
        charge = send_request(url, 'post', payloads, {}, c_name, invoice.user)
        next unless charge[:result]['status'] == 'CAPTURED'

        qb_creds&.update_columns(source_type: 'card', source_id: payment_source['id'])
        invoice.set_paid_date true
        invoice.update(qb_charge_id: charge[:result]['id'], default_source_bank: false,
                       source_last_four: payment_source['number']&.split('x')&.last)
        invoice_successful = true
        break
      rescue StandardError => e
        puts e
      end
    end
    invoice.set_paid_date false unless invoice_successful
  end
end
