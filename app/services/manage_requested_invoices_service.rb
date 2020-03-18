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
          payment_sources = invoice.user.all_sources.select{|source| source.id != charge.source.id}
          payment_sources.each do |payment_source|
            user = invoice.user
            amount = invoice.total
            begin
              charge = Stripe::Charge.create(customer: user.stripe_id,
                                             amount: (amount * 100).to_i,
                                             currency: "usd",
                                             description: "Removal Invoice Payment #{invoice.id} #{invoice.name}",
                                             metadata: {
                                               type: invoice.class.name,
                                               id: invoice.id,
                                               total: amount,
                                               name: invoice.name
                                             })
            rescue => e
            end
          end
        else
          invoice.set_paid_date charge.status == "succeeded"
        end
      rescue
      end
    end
  end
end
