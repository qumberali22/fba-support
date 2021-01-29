class ManageRequestedInvoicesService
  include ::ChargesHelper
  def initialize()
    @invoices = []
    [ShipmentInvoice, RemovalInvoice, StorageInvoice].each do |klass|
      @invoices << klass.requested
    end
  end

  def manage_payment_status
    @invoices.flatten.each do |invoice|
      begin
        url = get_qb_payments_url("/quickbooks/v4/payments/charges/#{invoice.user.qb_customer_id}")
        charge = send_request(url, 'get')
        next if charge[:result]["status"] == "PENDING"
        if charge[:result]["status"] == "FAILED"
          parse_all_payment_sources invoice, charge
        else
          invoice.set_paid_date charge[:result]["status"] == "CAPTURED"
        end
      rescue => e

      end
      sleep(1)
    end
  end

  private

  def parse_all_payment_sources invoice, current_charge
    invoice_successful = false
    # payment_sources = invoice.user.all_sources.select{|source| source.id != current_charge.source.id && source.object != "bank_account"}
    url = get_qb_payments_url("/quickbooks/v4/customers/#{invoice.user.qb_customer_id}/cards")
    cards = send_request(url, 'get')
    cards[:result].each do |payment_source|
      user = invoice.user
      sub_total = invoice.grand_total
      surcharge = (sub_total * 3.5 * 0.01)
      amount = (sub_total + surcharge).round(2)
      begin
        payloads = {
          amount: amount,
          currency: "USD",
          context: {
            mobile: "false",
            isEcommerce: "true"
          },
          description: "#{invoice.model_name.human.titleize} Payment #{invoice.id} #{invoice.name}",
          cardOnFile: payment_source["id"]
        }
        url = get_qb_payments_url("/quickbooks/v4/payments/charges")
        charge = send_request(url, 'post', payloads)
        if charge[:result]["status"] == "CAPTURED"
          invoice.user.update_columns(default_qb_source_type: "card", default_qb_source_id: payment_source[:result]["id"])
          invoice.set_paid_date true
          invoice.update(qb_charge_id: charge.id, default_source_bank: false, source_last_four: payment_source[:result]["number"]&.split("x").last)
          invoice_successful = true
          break
        else
          next
        end
      rescue => e
        next
      end
    end
    invoice.set_paid_date false if !(invoice_successful)
  end
end
