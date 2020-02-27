class CloseInvoicesService

  def start(invoice_model, month, year)
    invoices  = invoice_model.constantize.where(status: 'Open', month: month, year: year)
    invoices.each do |invoice|
      total = invoice.total
      (invoice.destroy; return) unless total > 0
      invoice.update(status: 'Closed', approval_date: Time.current)
      UserMailer.invoice_closed(invoice.user, invoice, invoice_model).deliver_now
    end
  end

end