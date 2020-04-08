class ManageRequestedInvoicesService

  def initialize()
    @invoices = []
    [ShipmentInvoice, RemovalInvoice, StorageInvoice].each do |klass|
      @invoices << klass.requested
    end
  end

  def manage_payment_status
    @invoices.flatten.each do |invoice|
      begin
        charge = Stripe::Charge.retrieve(invoice.stripe_charge_id)
        next if charge.status == "pending"
        if charge.status == "failed"
          parse_all_payment_sources invoice, charge
        else
          invoice.set_paid_date charge.status == "succeeded"
        end
      rescue => e

      end
      sleep(1)
    end
  end

  private

  def parse_all_payment_sources invoice, current_charge
    invoice_successful = false
    payment_sources = invoice.user.all_sources.select{|source| source.id != current_charge.source.id && source.object != "bank_account"}
    payment_sources.each do |payment_source|
      user = invoice.user
      sub_total = invoice.grand_total
      surcharge = (sub_total * 3.5 * 0.01)
      amount = (sub_total + surcharge).round(2)
      begin
        charge = Stripe::Charge.create( customer: user.stripe_id,
                                        source: payment_source.id,
                                        amount: (amount * 100).to_i,
                                        currency: "usd",
                                        description: "#{invoice.model_name.human.titleize} Payment #{invoice.id} #{invoice.name}",
                                        metadata: {
                                          type: invoice.class.name,
                                          id: invoice.id,
                                          total: amount,
                                          name: invoice.name
                                        })
        if charge.status == "succeeded"
          Stripe::Customer.update(user.stripe_id, {default_source: charge.source.id} )
          invoice.set_paid_date true
          invoice.update(stripe_charge_id: charge.id,
                         default_source_bank: charge.source.object == "bank_account",
                         source_last_four: charge.source.last4)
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
